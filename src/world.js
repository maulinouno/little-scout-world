import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { SAFARI_ANIMALS } from './data.js';

// Deterministic seeded PRNG so forest clusters and terrain sparkles stay art-directed
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Loads each static Quaternius .glb once, normalizes child meshes to height=1.0
 * resting at minY=0 centered horizontally, and renders hundreds of lush trees,
 * bushes, grass tufts, stones, and fences in a handful of GPU instanced draw calls.
 */
class InstancedGLBManager {
  constructor(scene, loadGLTF) {
    this.scene = scene;
    this.loadGLTF = loadGLTF;
    this.batches = new Map();
  }

  add(url, { x, y = 0, z, rotY = 0, rotX = 0, rotZ = 0, height = 3.0 }) {
    if (!this.batches.has(url)) {
      this.batches.set(url, { items: [], scheduled: false });
    }
    const batch = this.batches.get(url);
    batch.items.push({ x, y, z, rotY, rotX, rotZ, height });
  }

  flushAll() {
    for (const [url, batch] of this.batches.entries()) {
      if (batch.scheduled || batch.items.length === 0) continue;
      batch.scheduled = true;
      this.loadGLTF(url, (gltf) => this._buildBatch(gltf, batch.items));
    }
  }

  _buildBatch(gltf, items) {
    const root = gltf.scene.clone(true);
    root.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const unitScale = 1.0 / Math.max(size.y, 0.001);

    const normMat = new THREE.Matrix4()
      .makeScale(unitScale, unitScale, unitScale)
      .multiply(new THREE.Matrix4().makeTranslation(-center.x, -box.min.y, -center.z));

    const parts = [];
    root.traverse((child) => {
      if (!child.isMesh || !child.geometry) return;
      const geo = child.geometry.clone();
      const bake = new THREE.Matrix4().multiplyMatrices(normMat, child.matrixWorld);
      geo.applyMatrix4(bake);
      geo.computeBoundingSphere();
      parts.push({ geometry: geo, material: child.material });
    });

    const dummy = new THREE.Object3D();
    for (const part of parts) {
      const im = new THREE.InstancedMesh(part.geometry, part.material, items.length);
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        dummy.position.set(it.x, it.y, it.z);
        dummy.rotation.set(it.rotX, it.rotY, it.rotZ, 'YXZ');
        dummy.scale.setScalar(it.height);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
      im.frustumCulled = false;
      this.scene.add(im);
    }
  }
}

export class ScoutIslandWorld {
  constructor(scene) {
    this.scene = scene;
    this.loader = new GLTFLoader();
    this.gltfCache = new Map();
    this.instancer = new InstancedGLBManager(this.scene, this.loadGLTF.bind(this));

    // Animation & Gameplay Collections
    this.mixers = [];
    this.interactables = [];
    this.numberStones = [];
    this.rainbowPads = [];
    this.bouncers = [];
    this.collectibles = [];
    this.chests = [];
    this.livingCreatures = [];
    this.colliders = [];
    this.clouds = [];
    this.boats = [];
    this.fishSwimmers = [];
    this.flyers = [];
    this.foamRings = [];
    this.distanceLabels = [];
    this.millBlades = null;
    this.oceanTex = null;

    // Shared soft radial shadow texture
    this.shadowTex = this.createSoftShadowTexture();

    // Pooled particle effects
    this.particles = [];
    this.particlePool = [];

    // Scout Kid State
    this.scoutGroup = new THREE.Group();
    this.scoutVisual = new THREE.Group();
    this.scoutGroup.add(this.scoutVisual);
    this.scoutMixer = null;
    this.scoutActions = {};
    this.currentScoutAnim = null;
    this.headMount = null;
    this.hats = {};
    this.activeHat = 'beret';

    // Companion Pet Biscuit
    this.pet = null;
    this.petCheerTimer = 0;

    // Highlight ring under nearest interactable
    this.targetRing = null;

    // Organic Archipelago Definition (Modulated Coastlines + Bridges)
    this.islands = [
      { name: 'Main Island', cx: 0, cz: 0, baseR: 53.5, p1: 0.4, p2: 1.7, p3: 2.3 },
      { name: 'Dino Discovery Island', cx: -65, cz: -45, baseR: 25.5, p1: 1.2, p2: 0.5, p3: 0.9 },
      { name: 'Treasure Island', cx: 65, cz: -45, baseR: 24.5, p1: 2.1, p2: 2.8, p3: 1.4 },
      { name: 'Coral Beach Cove', cx: 0, cz: 74, baseR: 22.5, p1: 0.8, p2: 1.1, p3: 2.6 }
    ];

    this.bridges = [
      // NW Main -> Dino Island
      { ax: -36.5, az: -25.0, bx: -50.5, bz: -34.8, halfWidth: 2.45 },
      // NE Main -> Treasure Island
      { ax: 36.5, az: -25.0, bx: 50.5, bz: -34.8, halfWidth: 2.45 },
      // South Main -> Coral Beach Cove
      { ax: 0, az: 46.0, bx: 0, bz: 58.5, halfWidth: 2.65 }
    ];

    // Curved Spline Road Network on Main Island (used both to paint paths & clear trees!)
    this.mainPaths = [
      // Camp Hub -> Safari Meadow & Pond
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2, 0, 2),
        new THREE.Vector3(-10, 0, -1),
        new THREE.Vector3(-18, 0, 5),
        new THREE.Vector3(-24, 0, 14)
      ]),
      // Safari Loop North (towards Alpaca & Husky)
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-14, 0, 0),
        new THREE.Vector3(-22, 0, -9),
        new THREE.Vector3(-31, 0, -2),
        new THREE.Vector3(-27, 0, 11)
      ]),
      // Camp Hub -> Math Farm & Orchard
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(2, 0, -1),
        new THREE.Vector3(11, 0, -6),
        new THREE.Vector3(19, 0, -11),
        new THREE.Vector3(28, 0, -16)
      ]),
      // Camp Hub -> ABC Village
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(3, 0, 2),
        new THREE.Vector3(13, 0, 8),
        new THREE.Vector3(25, 0, 13),
        new THREE.Vector3(32, 0, 14)
      ]),
      // Camp Hub -> Creativity Courtyard
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2, 0, 6),
        new THREE.Vector3(-9, 0, 18),
        new THREE.Vector3(-16, 0, 30)
      ]),
      // Camp Hub -> Shape Park
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(2, 0, 6),
        new THREE.Vector3(9, 0, 18),
        new THREE.Vector3(16, 0, 30)
      ]),
      // Camp Hub -> NW Dino Bridge
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3, 0, -3),
        new THREE.Vector3(-14, 0, -14),
        new THREE.Vector3(-26, 0, -21),
        new THREE.Vector3(-38.5, 0, -26.5)
      ]),
      // Camp Hub -> NE Treasure Bridge
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(3, 0, -3),
        new THREE.Vector3(15, 0, -15),
        new THREE.Vector3(27, 0, -21),
        new THREE.Vector3(38.5, 0, -26.5)
      ]),
      // Camp Hub -> South Coral Harbor Pier
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 8),
        new THREE.Vector3(-2.5, 0, 22),
        new THREE.Vector3(2.0, 0, 34),
        new THREE.Vector3(0, 0, 48)
      ])
    ];

    this.sampledMainPathPts = this.mainPaths.flatMap((curve) => curve.getSpacedPoints(26));

    this.scene.add(this.scoutGroup);
    this.initParticlePool();
  }

  build() {
    this.buildSkyDome();
    this.buildArchipelagoTerrain();
    this.buildBridgesAndStonePaths();
    this.buildTargetRing();
    this.buildScoutKidCharacter();
    this.buildCompanionPet();
    this.buildScoutCampHub();
    this.buildSafariZone();
    this.buildCountingOrchardZone();
    this.buildAlphabetMeadowZone();
    this.buildCreativityAndShapeZones();
    this.buildDinoIsland();
    this.buildTreasureIsland();
    this.buildCoralBeachCove();
    this.buildCollectiblesAndBouncers();
    this.buildLushNatureAndLife();
    this.instancer.flushAll();
  }

  // =========================================================================
  // ORGANIC COASTLINE MATH & WALKABILITY
  // =========================================================================
  getIslandRadius(isl, angle) {
    return (
      isl.baseR *
      (1 +
        0.055 * Math.sin(3 * angle + isl.p1) +
        0.04 * Math.cos(5 * angle + isl.p2) +
        0.025 * Math.sin(2 * angle + isl.p3))
    );
  }

  isPointNearMainPath(x, z, threshold = 3.8) {
    for (const p of this.sampledMainPathPts) {
      if (Math.hypot(x - p.x, z - p.z) < threshold) return true;
    }
    return false;
  }

  isWalkable(x, z) {
    for (const isl of this.islands) {
      const dx = x - isl.cx;
      const dz = z - isl.cz;
      const d = Math.hypot(dx, dz);
      const maxWalkR = this.getIslandRadius(isl, Math.atan2(dz, dx)) - 1.65;
      if (d <= maxWalkR) return true;
    }
    for (const br of this.bridges) {
      const vx = br.bx - br.ax;
      const vz = br.bz - br.az;
      const lenSq = vx * vx + vz * vz;
      let t = ((x - br.ax) * vx + (z - br.az) * vz) / lenSq;
      t = Math.max(0, Math.min(1, t));
      const px = br.ax + t * vx;
      const pz = br.az + t * vz;
      if (Math.hypot(x - px, z - pz) <= br.halfWidth) return true;
    }
    return false;
  }

  isBlockedByCollider(x, z, actorRadius = 0.55) {
    for (const c of this.colliders) {
      if (Math.hypot(x - c.x, z - c.z) < c.r + actorRadius) {
        return true;
      }
    }
    return false;
  }

  // =========================================================================
  // ASSET LOADING, GROUNDING & SOFT SHADOW TEXTURE
  // =========================================================================
  loadGLTF(url, onLoad) {
    if (this.gltfCache.has(url)) {
      onLoad(this.gltfCache.get(url));
      return;
    }
    this.loader.load(
      url,
      (gltf) => {
        this.gltfCache.set(url, gltf);
        onLoad(gltf);
      },
      undefined,
      (err) => console.warn('Could not load model:', url, err)
    );
  }

  placeStaticGLB(url, { x = 0, y = 0, z = 0, rotY = 0, targetHeight = 2.0, parent = this.scene, colliderRadius = 0, shadowRadius = 0 }) {
    if (colliderRadius > 0 && parent === this.scene) {
      this.colliders.push({ x, z, r: colliderRadius });
    }
    if (shadowRadius > 0 && parent === this.scene) {
      const sh = this.createBlobShadow(shadowRadius, 0.24);
      sh.position.set(x, y + 0.015, z);
      this.scene.add(sh);
    }
    this.loadGLTF(url, (gltf) => {
      const model = gltf.scene.clone(true);
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const scale = targetHeight / Math.max(size.y, 0.01);
      model.scale.setScalar(scale);
      model.updateMatrixWorld(true);
      const box2 = new THREE.Box3().setFromObject(model);
      model.position.set(x, y - box2.min.y, z);
      model.rotation.y = rotY;
      parent.add(model);
    });
  }

  createSoftShadowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.48)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.22)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  createBlobShadow(radius = 0.9, opacity = 0.75) {
    const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: this.shadowTex,
      transparent: true,
      opacity,
      depthWrite: false
    });
    const shadow = new THREE.Mesh(geo, mat);
    shadow.position.y = 0.022;
    return shadow;
  }

  createLabelTexture(text, bgColor = '#ffffff', textColor = '#1e293b', fontSize = 96) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(14, 14, 228, 228, 36);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 134);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  createBillboardSign(title, emoji, bgColor = 'rgba(255,255,255,0.92)', worldX = 0, worldZ = 0, alwaysVisible = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(8, 8, 464, 112, 56);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.stroke();

    ctx.font = '56px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 30, 66);

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.fillText(title, 108, 66);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: alwaysVisible ? 0.95 : 0.0 });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(2.35, 0.64, 1);
    if (!alwaysVisible) {
      this.distanceLabels.push({ sprite, x: worldX, z: worldZ });
    }
    return sprite;
  }

  // =========================================================================
  // STYLIZED SKY DOME + HAND-PAINTED OCEAN TEXTURE
  // =========================================================================
  buildSkyDome() {
    const skyGeo = new THREE.SphereGeometry(225, 28, 18);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(0x0ea5e9) },
        uMid: { value: new THREE.Color(0x7dd3fc) },
        uHorizon: { value: new THREE.Color(0xdbf2ff) },
        uSunDir: { value: new THREE.Vector3(42, 62, 36).normalize() }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
          col = mix(col, uTop, smoothstep(0.28, 0.85, h));
          float sunDot = max(dot(dir, uSunDir), 0.0);
          col += vec3(1.0, 0.96, 0.80) * pow(sunDot, 48.0) * 0.55;
          col += vec3(1.0, 0.98, 0.90) * smoothstep(0.996, 0.999, sunDot) * 0.8;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(sky);
  }

  createOceanTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, 512, 512);

    const rng = mulberry32(4242);
    // Soft painted turquoise swirls & sunlit ripples
    for (let i = 0; i < 60; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      const w = 40 + rng() * 80;
      const h = 10 + rng() * 16;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(56, 189, 248, 0.28)' : 'rgba(186, 230, 253, 0.16)';
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, rng() * 0.4 - 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(32, 32);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // =========================================================================
  // HAND-PAINTED TERRAIN CANVASES (CURVED PATHS, SHADED GRASS, SOIL BEDS)
  // =========================================================================
  paintMainIslandTexture(mapHalf) {
    const size = 2048;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const toPx = (wx, wz) => [
      ((wx / (2 * mapHalf) + 0.5) * size),
      ((wz / (2 * mapHalf) + 0.5) * size)
    ];
    const scalePx = size / (2 * mapHalf);

    // 1. Lush warm green grass base
    ctx.fillStyle = '#53bd53';
    ctx.fillRect(0, 0, size, size);

    const rng = mulberry32(9001);
    // 2. Soft painterly sunlit clearings & shaded forest mottling
    for (let i = 0; i < 140; i++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * 52;
      const [px, py] = toPx(Math.cos(a) * r, Math.sin(a) * r);
      const rad = (2.5 + rng() * 6.5) * scalePx;
      const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
      const warm = rng() < 0.55;
      g.addColorStop(0, warm ? 'rgba(116, 214, 96, 0.34)' : 'rgba(59, 162, 68, 0.30)');
      g.addColorStop(1, 'rgba(83, 189, 83, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Organic Biome Ground Accents (replacing neon pads!)
    const paintSoftPatch = (wx, wz, radiusM, innerCol, outerCol) => {
      const [px, py] = toPx(wx, wz);
      const rad = radiusM * scalePx;
      const g = ctx.createRadialGradient(px, py, rad * 0.15, px, py, rad);
      g.addColorStop(0, innerCol);
      g.addColorStop(0.68, outerCol);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    };

    // Scout Hub cozy hearth gravel
    paintSoftPatch(0, -1, 10.5, 'rgba(232, 206, 155, 0.92)', 'rgba(202, 166, 106, 0.55)');
    // Safari Pond sandy bank
    paintSoftPatch(-26.5, 20.5, 8.6, 'rgba(243, 216, 150, 0.95)', 'rgba(204, 174, 114, 0.45)');
    // Orchard warm meadow earth
    paintSoftPatch(24, -12, 12.5, 'rgba(195, 219, 118, 0.45)', 'rgba(134, 204, 102, 0.0)');
    // ABC Village cobble plaza wash
    paintSoftPatch(25, 13, 9.5, 'rgba(222, 211, 186, 0.78)', 'rgba(194, 180, 148, 0.3)');
    // Creativity & Shape subtle sunlit stone courtyards
    paintSoftPatch(-16, 30, 8.5, 'rgba(236, 218, 198, 0.68)', 'rgba(210, 190, 170, 0.0)');
    paintSoftPatch(16, 30, 8.5, 'rgba(226, 224, 204, 0.68)', 'rgba(200, 198, 178, 0.0)');

    // Tilled rich garden loam rows behind Math Farm!
    ctx.save();
    const [fx, fy] = toPx(29, -23.5);
    ctx.translate(fx, fy);
    ctx.rotate(0.2);
    ctx.fillStyle = '#7c5334';
    for (let r = -2; r <= 2; r++) {
      ctx.beginPath();
      ctx.roundRect(-6.5 * scalePx, r * 1.15 * scalePx, 13 * scalePx, 0.72 * scalePx, 8);
      ctx.fill();
    }
    ctx.restore();

    // 4. Painterly Curved Spline Dirt Roads (Multi-pass soft feathered edges!)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const strokeSpline = (curve, widthPx, color) => {
      const pts = curve.getSpacedPoints(48);
      ctx.strokeStyle = color;
      ctx.lineWidth = widthPx;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const [px, py] = toPx(p.x, p.z);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    };

    // Pass A: Soft mossy dark-green grass edge along footpaths
    this.mainPaths.forEach((c) => strokeSpline(c, 5.2 * scalePx, 'rgba(54, 138, 60, 0.36)'));
    // Pass B: Warm ochre dirt shoulder
    this.mainPaths.forEach((c) => strokeSpline(c, 4.1 * scalePx, '#cfa264'));
    // Pass C: Sunlit cream sandstone track center
    this.mainPaths.forEach((c) => strokeSpline(c, 2.75 * scalePx, '#ebd3a0'));
    // Pass D: Gentle lighter worn middle + scattered pebbles
    this.mainPaths.forEach((c) => strokeSpline(c, 1.25 * scalePx, 'rgba(247, 234, 198, 0.58)'));

    for (const pt of this.sampledMainPathPts) {
      for (let k = 0; k < 5; k++) {
        const ox = (rng() - 0.5) * 3.0;
        const oz = (rng() - 0.5) * 3.0;
        const [px, py] = toPx(pt.x + ox, pt.z + oz);
        ctx.fillStyle = k % 2 === 0 ? 'rgba(176, 134, 78, 0.55)' : 'rgba(255, 246, 224, 0.55)';
        ctx.beginPath();
        ctx.ellipse(px, py, (0.09 + rng() * 0.14) * scalePx, (0.07 + rng() * 0.1) * scalePx, rng() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Delicate grass blade wisps & wildflower dots across meadows
    for (let i = 0; i < 2200; i++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * 51;
      const wx = Math.cos(a) * r;
      const wz = Math.sin(a) * r;
      if (this.isPointNearMainPath(wx, wz, 1.9)) continue;
      const [px, py] = toPx(wx, wz);
      if (rng() < 0.12) {
        ctx.fillStyle = rng() < 0.5 ? '#fef08a' : '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = rng() < 0.5 ? 'rgba(42, 132, 48, 0.35)' : 'rgba(134, 226, 108, 0.35)';
        ctx.fillRect(px, py, 2, 6);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  paintSatelliteTexture(island, theme) {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const mapHalf = island.baseR * 1.25;
    const scalePx = size / (2 * mapHalf);
    const rng = mulberry32(Math.abs(island.cx * 31 + island.cz * 17) + 7);

    if (theme === 'beach') {
      ctx.fillStyle = '#fbe39d';
      ctx.fillRect(0, 0, size, size);
      // Warm rippled beach sand
      for (let i = 0; i < 120; i++) {
        const px = rng() * size;
        const py = rng() * size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(234, 179, 80, 0.25)' : 'rgba(254, 249, 215, 0.35)';
        ctx.beginPath();
        ctx.ellipse(px, py, 34 + rng() * 45, 7 + rng() * 8, 0.15, 0, Math.PI * 2);
        ctx.fill();
      }
      // Lush green tropical oasis meadow inside center
      const og = ctx.createRadialGradient(size / 2, size / 2, 3 * scalePx, size / 2, size / 2, 13.5 * scalePx);
      og.addColorStop(0, '#5ac456');
      og.addColorStop(0.75, '#72d160');
      og.addColorStop(1, 'rgba(251, 227, 157, 0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, 14 * scalePx, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = theme === 'dino' ? '#49b664' : '#58c354';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 85; i++) {
        const px = rng() * size;
        const py = rng() * size;
        const rad = (2 + rng() * 4.5) * scalePx;
        const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
        g.addColorStop(0, i % 2 === 0 ? 'rgba(116, 220, 114, 0.32)' : 'rgba(38, 134, 72, 0.26)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      // Winding dusty exploration trail loop inside island
      ctx.strokeStyle = '#dfbe83';
      ctx.lineWidth = 2.8 * scalePx;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(size / 2, size / 2, 9.5 * scalePx, 8.0 * scalePx, 0.4, 0.2, Math.PI * 1.75);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  buildOrganicIslandGeo(isl, radiusMult, depth, bevelSize, mapHalf) {
    const shape = new THREE.Shape();
    const segs = 72;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const r = this.getIslandRadius(isl, a) * radiusMult;
      const sx = Math.cos(a) * r;
      const sy = -Math.sin(a) * r; // becomes +Z after rotateX(-PI/2)
      if (i === 0) shape.moveTo(sx, sy);
      else shape.lineTo(sx, sy);
    }

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize,
      bevelSegments: 2,
      curveSegments: 1
    });
    geo.rotateX(-Math.PI / 2);

    if (mapHalf) {
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const lx = pos.getX(i);
        const lz = pos.getZ(i);
        const u = lx / (2 * mapHalf) + 0.5;
        const v = 1.0 - (lz / (2 * mapHalf) + 0.5);
        uv.setXY(i, u, v);
      }
      uv.needsUpdate = true;
    }

    geo.computeBoundingBox();
    return geo;
  }

  // =========================================================================
  // ARCHIPELAGO TERRAIN & COASTLINE BUILD
  // =========================================================================
  buildArchipelagoTerrain() {
    // 1. Living Ocean Plane
    this.oceanTex = this.createOceanTexture();
    const oceanGeo = new THREE.CircleGeometry(225, 48);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      map: this.oceanTex,
      color: 0x38bdf8,
      roughness: 0.35,
      metalness: 0.08
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = -0.36;
    this.scene.add(ocean);

    const sandMat = new THREE.MeshStandardMaterial({ color: 0xf7d88b, roughness: 0.92 });
    const lagoonMat = new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });

    this.islands.forEach((isl, idx) => {
      const mapHalf = isl.baseR * 1.25;
      const theme = idx === 1 ? 'dino' : idx === 2 ? 'treasure' : idx === 3 ? 'beach' : 'main';
      const topTex = idx === 0 ? this.paintMainIslandTexture(mapHalf) : this.paintSatelliteTexture(isl, theme);

      // Top Meadow / Beach Layer (top surface flush at y = 0.00!)
      const topGeo = this.buildOrganicIslandGeo(isl, 1.0, 0.24, 0.32, mapHalf);
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.88 });
      const topMesh = new THREE.Mesh(topGeo, topMat);
      topMesh.position.set(isl.cx, -topGeo.boundingBox.max.y, isl.cz);
      this.scene.add(topMesh);

      // Sandy Coastal Rim below top surface (top at -0.07)
      const sandGeo = this.buildOrganicIslandGeo(isl, 1.07, 0.34, 0.48, null);
      const sandMesh = new THREE.Mesh(sandGeo, sandMat);
      sandMesh.position.set(isl.cx, -sandGeo.boundingBox.max.y - 0.07, isl.cz);
      this.scene.add(sandMesh);

      // Turquoise Shallow Water Halo + White Foam Surf Ring
      const lagoonShape = new THREE.Shape();
      const foamPts = [];
      const segs = 72;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const r = this.getIslandRadius(isl, a) * 1.15;
        const sx = Math.cos(a) * r;
        const sy = -Math.sin(a) * r;
        if (i === 0) lagoonShape.moveTo(sx, sy);
        else lagoonShape.lineTo(sx, sy);
        foamPts.push(new THREE.Vector3(Math.cos(a) * r * 0.96, 0, Math.sin(a) * r * 0.96));
      }
      const lagoonGeo = new THREE.ShapeGeometry(lagoonShape);
      lagoonGeo.rotateX(-Math.PI / 2);
      const lagoon = new THREE.Mesh(lagoonGeo, lagoonMat);
      lagoon.position.set(isl.cx, -0.345, isl.cz);
      this.scene.add(lagoon);

      // Animated thin foam surf outline
      const foamCurve = new THREE.CatmullRomCurve3(foamPts.slice(0, -1), true);
      const foamGeo = new THREE.TubeGeometry(foamCurve, 72, 0.28, 4, true);
      const foamMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.65,
        depthWrite: false
      });
      const foamMesh = new THREE.Mesh(foamGeo, foamMat);
      foamMesh.position.set(isl.cx, -0.33, isl.cz);
      foamMesh.scale.y = 0.25;
      this.scene.add(foamMesh);
      this.foamRings.push({ mesh: foamMesh, phase: isl.cx * 0.1 + isl.cz * 0.07 });
    });
  }

  // =========================================================================
  // REAL MODULAR 3D BRIDGES, DOCKS, COBBLESTONE PAVERS & FENCES
  // =========================================================================
  buildBridgesAndStonePaths() {
    // 1. NW Dino Bridge & NE Treasure Bridge built from Bridge_Modular_Center.glb!
    // Step 2 exact metrics: span=[3.00, 2.09, 2.31], walks along X, deckY = 0.75
    this.bridges.forEach((br, idx) => {
      const dx = br.bx - br.ax;
      const dz = br.bz - br.az;
      const len = Math.hypot(dx, dz);
      const ang = Math.atan2(dx, dz); // local +Z along bridge forward vector

      if (idx < 2) {
        // Two wooden arched bridges using 3 tiled Bridge_Modular_Center.glb sections
        const segScale = 2.05; // spanX = 6.15m per seg, width = 4.74m
        const numSegs = 3;
        for (let s = 0; s < numSegs; s++) {
          const frac = (s + 0.5) / numSegs;
          const sx = br.ax + dx * frac;
          const sz = br.az + dz * frac;
          this.loadGLTF('/models/Bridge_Modular_Center.glb', (gltf) => {
            const m = gltf.scene.clone(true);
            m.scale.setScalar(segScale);
            m.position.set(sx, 0.02 - 0.87 * segScale, sz);
            m.rotation.y = ang - Math.PI / 2; // rotate local +X to bridge direction
            this.scene.add(m);
          });
        }
        // Subtle safety sub-deck strip so there is zero hairline crack between modular tiles
        const subDeck = new THREE.Mesh(
          new THREE.BoxGeometry(4.4, 0.06, len + 2.0),
          new THREE.MeshStandardMaterial({ color: 0x784421, roughness: 0.9 })
        );
        subDeck.position.set((br.ax + br.bx) / 2, -0.02, (br.az + br.bz) / 2);
        subDeck.rotation.y = ang;
        this.scene.add(subDeck);
      } else {
        // South Coral Harbor Pier built from Dock_Long.glb!
        // Step 2 exact metrics: span=[9.21, 7.80, 21.69], walks along Z, deckY ~ 1.48
        const dockScale = 0.62; // width = 5.71m, length = 13.45m, deck top flush around y=0.02
        const mx = (br.ax + br.bx) / 2;
        const mz = (br.az + br.bz) / 2;
        this.loadGLTF('/models/Dock_Long.glb', (gltf) => {
          const m = gltf.scene.clone(true);
          m.scale.setScalar(dockScale);
          m.position.set(mx, 0.02 - 1.56 * dockScale, mz);
          m.rotation.y = ang;
          this.scene.add(m);
        });
      }

      // Cozy Torches + Flush Cobble Aprons + Mossy Boulders at BOTH bridge entrances!
      const nx = -dz / len;
      const nz = dx / len;
      [
        [br.ax, br.az],
        [br.bx, br.bz]
      ].forEach(([ex, ez]) => {
        this.instancer.add('/models/Path_Square.glb', { x: ex, y: 0.002, z: ez, rotY: ang, height: 0.065 });
        this.placeStaticGLB('/models/WoodenTorch_Fire.glb', {
          x: ex + nx * 2.9,
          z: ez + nz * 2.9,
          targetHeight: 2.3
        });
        this.placeStaticGLB('/models/WoodenTorch_Fire.glb', {
          x: ex - nx * 2.9,
          z: ez - nz * 2.9,
          targetHeight: 2.3
        });
        this.instancer.add('/models/Rock_Moss_1.glb', { x: ex + nx * 3.8, z: ez + nz * 3.8, rotY: ang, height: 1.35 });
        this.instancer.add('/models/Rock_Moss_2.glb', { x: ex - nx * 3.8, z: ez - nz * 3.8, rotY: ang + 1.2, height: 1.25 });
      });
    });

    // 2. Decorative Flush 3D Stone Pavers (`Path_Square.glb` ~5cm flat!) away from spawn point (0,8)
    [
      [-5.5, -0.5, 1.35],
      [5.5, -2.2, -1.2],
      [25, 11.2, 1.5],
      [25, 14.8, 1.5],
      [-16, 26.5, 0.2],
      [16, 26.5, -0.2]
    ].forEach(([px, pz, ry]) => {
      this.instancer.add('/models/Path_Square.glb', { x: px, y: 0.001, z: pz, rotY: ry, height: 0.05 });
    });

    // Fences framing Math Orchard Fields & Village Gardens (`Fence.glb` runs along X -> rotY = ang + PI/2!)
    const addFenceRun = (ax, az, bx, bz, segLen = 2.4) => {
      const dx = bx - ax;
      const dz = bz - az;
      const dist = Math.hypot(dx, dz);
      const count = Math.max(1, Math.round(dist / segLen));
      const ang = Math.atan2(dx, dz);
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        this.instancer.add('/models/Fence.glb', {
          x: ax + dx * t,
          z: az + dz * t,
          rotY: ang + Math.PI / 2,
          height: 1.05
        });
      }
    };
    addFenceRun(19, -27.5, 36, -27.5);
    addFenceRun(36, -27.5, 37.5, -18.5);
    addFenceRun(-21.5, 35.5, -10.5, 35.5);
    addFenceRun(10.5, 35.5, 21.5, 35.5);
  }

  // =========================================================================
  // TARGET RING & POOLED PARTICLES
  // =========================================================================
  buildTargetRing() {
    const geo = new THREE.RingGeometry(0.95, 1.32, 28);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.targetRing = new THREE.Mesh(geo, mat);
    this.targetRing.position.y = 0.035;
    this.targetRing.visible = false;
    this.scene.add(this.targetRing);
  }

  initParticlePool() {
    const geo = new THREE.SphereGeometry(0.16, 8, 8);
    for (let i = 0; i < 36; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particlePool.push(mesh);
    }
  }

  spawnParticles(x, y, z, colorHex = 0xfacc15, count = 12) {
    for (let i = 0; i < count; i++) {
      const mesh = this.particlePool.pop();
      if (!mesh) break;
      mesh.material.color.setHex(colorHex);
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(1.0);
      mesh.visible = true;
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 2.2 + Math.random() * 2.8;
      this.particles.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: 3.5 + Math.random() * 3.5,
        vz: Math.sin(angle) * speed,
        life: 0.75 + Math.random() * 0.35,
        maxLife: 0.9
      });
    }
  }

  // =========================================================================
  // HERO CHARACTER: PRAMUKA SCOUT KID (Ground & Hat Verified — UNTOUCHED)
  // =========================================================================
  buildScoutKidCharacter() {
    const group = this.scoutVisual;
    group.add(this.createBlobShadow(0.95, 0.75));

    const accessoriesMount = new THREE.Group();
    const collarWhite = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.14, 10, 22),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    collarWhite.rotation.x = Math.PI / 2;
    collarWhite.position.y = 1.62;
    accessoriesMount.add(collarWhite);

    const collarRed = new THREE.Mesh(
      new THREE.TorusGeometry(0.57, 0.09, 10, 22),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
    );
    collarRed.rotation.x = Math.PI / 2;
    collarRed.position.y = 1.56;
    accessoriesMount.add(collarRed);

    const tieRed = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.65, 4),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
    );
    tieRed.rotation.z = Math.PI;
    tieRed.position.set(0, 1.32, 0.48);
    accessoriesMount.add(tieRed);
    group.add(accessoriesMount);

    // Build all 5 tailored hats helper mounted onto animated Head bone
    const buildScoutHats = (mount) => {
      // 1. Classic Scout Beret (covers skull R=0.84 & hair tufts cleanly, slanted cozy beret silhouette)
      const beret = new THREE.Group();
      const beretBand = new THREE.Mesh(
        new THREE.TorusGeometry(0.84, 0.09, 10, 26),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
      );
      beretBand.rotation.x = Math.PI / 2;
      beretBand.position.y = -0.02;
      beret.add(beretBand);

      const beretDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.98, 24, 16),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.58 })
      );
      beretDome.scale.set(1.06, 0.52, 1.06);
      beretDome.position.set(-0.04, 0.28, 0.0);
      beretDome.rotation.z = -0.1;
      beret.add(beretDome);

      const badge = new THREE.Mesh(
        new THREE.CircleGeometry(0.14, 12),
        new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.3, roughness: 0.3 })
      );
      badge.position.set(0.32, 0.14, 0.88);
      badge.rotation.y = 0.32;
      beret.add(badge);
      mount.add(beret);
      this.hats.beret = beret;

      // 2. Safari / Pramuka Ranger Hat
      const safari = new THREE.Group();
      const brim = new THREE.Mesh(
        new THREE.CylinderGeometry(1.42, 1.48, 0.08, 28),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.58 })
      );
      brim.position.y = -0.02;
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.88, 0.76, 22),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.58 })
      );
      crown.position.y = 0.36;
      const crownCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 18, 10),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.58 })
      );
      crownCap.scale.set(1, 0.24, 1);
      crownCap.position.y = 0.74;
      const strap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.89, 0.14, 22),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 })
      );
      strap.position.y = 0.08;
      safari.add(brim, crown, crownCap, strap);
      safari.visible = false;
      mount.add(safari);
      this.hats.safari = safari;

      // 3. Golden Star Crown
      const goldCrown = new THREE.Group();
      const crownRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.86, 0.82, 0.34, 22),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.45, roughness: 0.25 })
      );
      crownRing.position.y = 0.16;
      const royalVelvet = new THREE.Mesh(
        new THREE.SphereGeometry(0.80, 18, 12),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 })
      );
      royalVelvet.scale.set(1, 0.62, 1);
      royalVelvet.position.y = 0.28;
      goldCrown.add(crownRing, royalVelvet);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 0.42, 6),
          new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.45, roughness: 0.2 })
        );
        spike.position.set(Math.cos(a) * 0.74, 0.44, Math.sin(a) * 0.74);
        goldCrown.add(spike);
      }
      goldCrown.visible = false;
      mount.add(goldCrown);
      this.hats.crown = goldCrown;

      // 4. Space Scout Helmet
      const astro = new THREE.Group();
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(1.14, 24, 18),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.15, roughness: 0.2 })
      );
      dome.position.y = -0.46;
      const visor = new THREE.Mesh(
        new THREE.SphereGeometry(1.16, 18, 12, 0.15 * Math.PI, 0.7 * Math.PI, 0.55, 1.15),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.6, roughness: 0.15 })
      );
      visor.position.set(0, -0.46, 0.04);
      const neckRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.82, 0.11, 10, 22),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.3, roughness: 0.3 })
      );
      neckRing.rotation.x = Math.PI / 2;
      neckRing.position.y = -1.28;
      astro.add(dome, visor, neckRing);
      astro.visible = false;
      mount.add(astro);
      this.hats.astro = astro;

      // 5. Dino Explorer Cap
      const dinoHat = new THREE.Group();
      const capDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.92, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.6),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
      );
      capDome.scale.set(1.02, 0.88, 1.06);
      capDome.position.y = -0.02;
      dinoHat.add(capDome);
      const capBrim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.94, 0.96, 0.08, 18, 1, false, -0.85, 1.7),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 })
      );
      capBrim.position.set(0, -0.02, 0.24);
      dinoHat.add(capBrim);
      for (let i = 0; i < 3; i++) {
        const horn = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 0.38, 6),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
        );
        horn.position.set(0, 0.66 - i * 0.12, 0.26 - i * 0.38);
        horn.rotation.x = 0.22 - i * 0.36;
        dinoHat.add(horn);
      }
      dinoHat.visible = false;
      mount.add(dinoHat);
      this.hats.dino = dinoHat;
    };

    this.loadGLTF('/models/Character.glb', (gltf) => {
      const model = SkeletonUtils.clone(gltf.scene);
      model.traverse((child) => {
        if (child.name === 'Ears') child.visible = false;
        if (child.isMesh && child.material) {
          child.material = child.material.clone();
          if (child.material.name === 'Main') child.material.color.setHex(0xd97706);
          if (child.material.name === 'Main_Light') child.material.color.setHex(0xfdba74);
          if (child.material.name === 'Main2') child.material.color.setHex(0x451a03);
        }
      });

      model.position.y = 0.14;
      accessoriesMount.position.y = 0.14;
      group.add(model);

      this.scoutMixer = new THREE.AnimationMixer(model);
      this.mixers.push(this.scoutMixer);

      const bindClip = (key, pattern) => {
        const clip = gltf.animations.find((c) => pattern.test(c.name));
        if (clip) this.scoutActions[key] = this.scoutMixer.clipAction(clip);
      };
      bindClip('idle', /\|Idle$/i);
      bindClip('walk', /\|Walk$/i);
      bindClip('run', /\|Run$/i);
      bindClip('jump', /\|Jump$/i);
      bindClip('wave', /\|Wave$/i);
      bindClip('yes', /\|Yes$/i);

      if (this.scoutActions.idle) {
        this.scoutActions.idle.play();
        this.currentScoutAnim = 'idle';
      }

      // Attach tailored Scout Hats directly onto animated Head bone!
      const headBone = model.getObjectByName('Head');
      this.headMount = new THREE.Group();
      if (headBone) {
        const headBoneMount = new THREE.Group();
        headBoneMount.scale.setScalar(0.01); // cancel CharacterArmature 100x scale
        headBone.add(headBoneMount);
        this.headMount.position.set(0, 1.06, 0.04);
        this.headMount.rotation.x = -0.06;
        headBoneMount.add(this.headMount);
      } else {
        this.headMount.position.set(0, 2.79, 0.04);
        accessoriesMount.add(this.headMount);
      }
      buildScoutHats(this.headMount);
      this.setScoutHat(this.activeHat);

      // Attach vibrant, properly proportioned Scout Backpack onto animated Torso bone!
      const torsoBone = model.getObjectByName('Torso');
      const backpackMount = new THREE.Group();
      if (torsoBone) {
        backpackMount.scale.setScalar(0.01); // cancel CharacterArmature 100x scale
        torsoBone.add(backpackMount);
      } else {
        accessoriesMount.add(backpackMount);
      }

      this.loadGLTF('/models/Backpack.glb', (bpGltf) => {
        const bp = bpGltf.scene.clone(true);
        bp.traverse((c) => {
          if (c.isMesh && c.material) {
            c.material = c.material.clone();
            if (c.material.name === 'Green') c.material.color.setHex(0x166534);
            else if (c.material.name === 'LightGreen') c.material.color.setHex(0x22c55e);
            else if (c.material.name === 'Brown') c.material.color.setHex(0x92400e);
            else if (c.material.name === 'Gold') c.material.color.setHex(0xfacc15);
          }
        });
        bp.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(bp);
        const size = box.getSize(new THREE.Vector3());
        const s = 0.72 / Math.max(size.y, 0.01);
        bp.scale.set(s, s, s * 0.82);
        bp.updateMatrixWorld(true);

        const box2 = new THREE.Box3().setFromObject(bp);
        const center2 = box2.getCenter(new THREE.Vector3());
        const holder = new THREE.Group();
        bp.position.set(-center2.x, -box2.min.y, -center2.z);
        holder.add(bp);

        if (torsoBone) {
          holder.position.set(0, -0.32, -0.45);
          holder.rotation.set(-0.08, Math.PI, 0, 'YXZ');
        } else {
          holder.position.set(0, 0.72, -0.52);
          holder.rotation.y = Math.PI;
        }
        backpackMount.add(holder);
      });
    });

    group.scale.setScalar(0.28);
    this.scoutGroup.position.set(0, 0, 8);
    this.scoutGroup.rotation.y = Math.PI;
  }

  playScoutAnim(name) {
    if (this.currentScoutAnim === name || !this.scoutActions[name]) return;
    const prev = this.scoutActions[this.currentScoutAnim];
    const next = this.scoutActions[name];
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    if (prev) prev.crossFadeTo(next, 0.16, true);
    this.currentScoutAnim = name;
  }

  setScoutHat(hatId) {
    this.activeHat = hatId;
    Object.keys(this.hats).forEach((k) => {
      if (this.hats[k]) this.hats[k].visible = k === hatId;
    });
  }

  // =========================================================================
  // COMPANION PET: BISCUIT THE PUPPY
  // =========================================================================
  buildCompanionPet() {
    const petGroup = new THREE.Group();
    petGroup.position.set(-2.2, 0, 9.5);
    petGroup.add(this.createBlobShadow(0.55, 0.7));

    const bandana = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.045, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
    );
    bandana.rotation.x = Math.PI / 2;
    bandana.position.set(0, 0.46, 0.18);
    petGroup.add(bandana);

    this.scene.add(petGroup);

    const petObj = {
      group: petGroup,
      mixer: null,
      actions: {},
      currentAnim: null,
      jumpY: 0,
      jumpVel: 0
    };
    this.pet = petObj;

    this.loadGLTF('/models/ShibaInu.glb', (gltf) => {
      const model = SkeletonUtils.clone(gltf.scene);
      const mixer = new THREE.AnimationMixer(model);
      this.mixers.push(mixer);
      petObj.mixer = mixer;

      const idleClip = THREE.AnimationClip.findByName(gltf.animations, 'AnimalArmature|Idle');
      const walkClip =
        THREE.AnimationClip.findByName(gltf.animations, 'AnimalArmature|Walk') ||
        THREE.AnimationClip.findByName(gltf.animations, 'AnimalArmature|Gallop');
      const jumpClip = THREE.AnimationClip.findByName(gltf.animations, 'AnimalArmature|Jump');

      if (idleClip) petObj.actions.idle = mixer.clipAction(idleClip);
      if (walkClip) petObj.actions.walk = mixer.clipAction(walkClip);
      if (jumpClip) petObj.actions.jump = mixer.clipAction(jumpClip);

      if (petObj.actions.idle) {
        petObj.actions.idle.play();
        petObj.currentAnim = 'idle';
      }
      mixer.update(0.02);
      model.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const scale = 0.65 / Math.max(size.y, 0.01);
      model.scale.setScalar(scale);
      model.updateMatrixWorld(true);
      const box2 = new THREE.Box3().setFromObject(model);
      model.position.y = -box2.min.y;
      petGroup.add(model);
    });
  }

  triggerPetCheer() {
    if (!this.pet) return;
    this.pet.jumpVel = 5.8;
    this.petCheerTimer = 1.4;
  }

  // =========================================================================
  // ZONE 1: SCOUT CAMP HUB (0, 0) — Real Tent, Bonfire, Logs, Flag, Signpost
  // =========================================================================
  buildScoutCampHub() {
    this.placeStaticGLB('/models/House_1.glb', { x: -7.5, z: -10.5, rotY: 0.45, targetHeight: 5.4, colliderRadius: 2.3, shadowRadius: 2.6 });
    this.placeStaticGLB('/models/Gazebo.glb', { x: 8.5, z: -9.5, rotY: -0.4, targetHeight: 4.5, colliderRadius: 1.9, shadowRadius: 2.2 });
    this.placeStaticGLB('/models/Tent.glb', { x: -11.4, z: -4.8, rotY: 0.55, targetHeight: 2.65, colliderRadius: 1.7, shadowRadius: 1.9 });
    this.placeStaticGLB('/models/Bench_1.glb', { x: -3.4, z: -3.6, rotY: 0.15, targetHeight: 0.95 });
    this.placeStaticGLB('/models/WoodLog.glb', { x: 2.5, z: -3.6, rotY: 1.45, targetHeight: 0.65, colliderRadius: 0.5 });
    this.placeStaticGLB('/models/Bonfire_Lit.glb', { x: 0, z: -3.5, targetHeight: 1.45, colliderRadius: 1.0, shadowRadius: 1.1 });
    this.placeStaticGLB('/models/Flag.glb', { x: 4.4, z: -8.2, rotY: 0.2, targetHeight: 4.2 });
    this.placeStaticGLB('/models/Sign_LeftRight.glb', { x: 2.8, z: 3.6, rotY: -0.35, targetHeight: 2.35, colliderRadius: 0.35 });

    // Badge & Hat Wardrobe Board
    const boardGroup = new THREE.Group();
    boardGroup.position.set(6.5, 0, -2.5);
    const boardPostL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.0, 0.18), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    boardPostL.position.set(-1.05, 1.0, 0);
    const boardPostR = boardPostL.clone();
    boardPostR.position.x = 1.05;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 0.16), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
    panel.position.set(0, 1.68, 0);
    boardGroup.add(boardPostL, boardPostR, panel, this.createBlobShadow(1.3, 0.65));
    const signSprite = this.createBillboardSign('Hats & Badges', '🎒', 'rgba(254, 240, 138, 0.94)', 6.5, -2.5, true);
    signSprite.position.set(0, 2.95, 0);
    boardGroup.add(signSprite);
    this.scene.add(boardGroup);

    this.interactables.push({
      id: 'badge_board',
      zone: 'badges',
      title: 'Scout Hats & Badges',
      emoji: '🧢',
      x: 6.5,
      z: -2.5,
      radius: 4.0
    });

    // Spot 6: Kindness & Emotions Camp (at Scout Gazebo)
    const emoSign = this.createBillboardSign('Kindness Camp', '❤️', 'rgba(255, 228, 230, 0.94)', 8.5, -7.2, false);
    emoSign.position.set(8.5, 3.2, -7.2);
    this.scene.add(emoSign);
    this.interactables.push({
      id: 'kindness_gazebo',
      zone: 'emotions',
      title: 'Kindness & Emotions',
      emoji: '❤️',
      x: 8.5,
      z: -7.2,
      radius: 4.2
    });

    // Spot 7: Daily Habits & Safety (at Scout Tent)
    const habSign = this.createBillboardSign('Scout Habits', '🧭', 'rgba(204, 251, 241, 0.94)', -9.5, -4.2, false);
    habSign.position.set(-9.5, 3.1, -4.2);
    this.scene.add(habSign);
    this.interactables.push({
      id: 'habits_tent',
      zone: 'habits',
      title: 'Daily Habits & Safety',
      emoji: '🧭',
      x: -9.5,
      z: -4.2,
      radius: 4.2
    });
  }

  // =========================================================================
  // TALKING 3D CREATURES (Grounded cleanly to y = 0.00 + distance-faded tags)
  // =========================================================================
  spawnTalkingCreature(def) {
    const container = new THREE.Group();
    container.position.set(def.x, 0, def.z);
    container.rotation.y = Math.atan2(-def.x, -def.z);
    container.add(this.createBlobShadow(Math.max(0.8, (def.targetHeight || 1.2) * 0.72), 0.7));

    const label = this.createBillboardSign(def.name, def.emoji, 'rgba(255,255,255,0.92)', def.x, def.z, false);
    label.position.set(0, (def.targetHeight || 1.3) + 1.0, 0);
    container.add(label);
    this.scene.add(container);

    const creature = {
      id: def.id,
      def,
      group: container,
      labelSprite: label,
      model: null,
      mixer: null,
      actions: {},
      currentAnim: null,
      homeX: def.x,
      homeZ: def.z,
      targetX: def.x,
      targetZ: def.z,
      state: 'idle',
      stateTimer: 1.5 + Math.random() * 2.5,
      wanderRadius: def.id === 'duck' ? 1.4 : 2.8,
      baseSpeed: def.id === 'crab' ? 1.1 : 1.35,
      isStaticDuck: def.id === 'duck'
    };

    this.loadGLTF(def.glb, (gltf) => {
      const model = SkeletonUtils.clone(gltf.scene);

      let mixer = null;
      if (gltf.animations && gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(model);
        this.mixers.push(mixer);
        creature.mixer = mixer;

        const idleClip = def.animIdle ? THREE.AnimationClip.findByName(gltf.animations, def.animIdle) : gltf.animations[0];
        const walkClip = def.animWalk ? THREE.AnimationClip.findByName(gltf.animations, def.animWalk) : null;
        const eatClip = def.animEat ? THREE.AnimationClip.findByName(gltf.animations, def.animEat) : null;

        if (idleClip) creature.actions.idle = mixer.clipAction(idleClip);
        if (walkClip) creature.actions.walk = mixer.clipAction(walkClip);
        if (eatClip) creature.actions.eat = mixer.clipAction(eatClip);

        if (creature.actions.idle) {
          creature.actions.idle.play();
          creature.currentAnim = 'idle';
        }
        mixer.update(0.04);
        model.updateMatrixWorld(true);
      } else {
        model.updateMatrixWorld(true);
      }

      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const scale = def.targetHeight ? def.targetHeight / Math.max(size.y, 0.01) : def.scale;
      model.scale.setScalar(scale);
      model.updateMatrixWorld(true);

      const box2 = new THREE.Box3().setFromObject(model);
      model.position.y = -box2.min.y;
      container.add(model);
      creature.model = model;
    });

    this.livingCreatures.push(creature);
    this.interactables.push({
      id: `animal_${def.id}`,
      zone: 'safari',
      title: `Talk to ${def.name}`,
      emoji: def.emoji,
      data: def,
      creature,
      x: def.x,
      z: def.z,
      radius: 4.5
    });
  }

  // =========================================================================
  // ZONE 2: SAFARI WOODLAND & POND (Real Lilypads & Weeping Willows!)
  // =========================================================================
  buildSafariZone() {
    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(6.2, 32),
      new THREE.MeshStandardMaterial({ color: 0x22a6e0, roughness: 0.22, metalness: 0.08 })
    );
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(-26.5, 0.014, 20.5);
    this.scene.add(pond);

    // Real Quaternius Lilypad.glb + Shoreline Mossy Boulders + Overhanging Willow_1
    [[-28.8, 22.2, 0.8], [-25.3, 23.4, 2.2], [-29.4, 18.4, 4.1], [-24.6, 18.6, 1.1]].forEach(([lx, lz, ry]) => {
      this.instancer.add('/models/Lilypad.glb', { x: lx, y: 0.02, z: lz, rotY: ry, height: 0.22 });
    });
    this.instancer.add('/models/Willow_1.glb', { x: -33.2, z: 22.8, rotY: 0.7, height: 7.4 });
    this.colliders.push({ x: -33.2, z: 22.8, r: 0.75 });
    this.instancer.add('/models/Rock_Moss_4.glb', { x: -31.8, z: 18.2, rotY: 1.4, height: 1.3 });
    this.instancer.add('/models/Rock_Moss_2.glb', { x: -22.2, z: 25.0, rotY: 0.4, height: 1.1 });

    const mainIslandIds = new Set(['fox', 'shiba', 'deer', 'cow', 'horse', 'duck', 'alpaca', 'husky']);
    SAFARI_ANIMALS.filter((a) => mainIslandIds.has(a.id)).forEach((def) => this.spawnTalkingCreature(def));
  }

  // =========================================================================
  // ZONE 3: MATH FARM & COUNTING ORCHARD (Real Apple_4, Orange_4 & Crops!)
  // =========================================================================
  buildCountingOrchardZone() {
    this.loadGLTF('/models/Mill.glb', (gltf) => {
      const model = gltf.scene.clone(true);
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const scale = 8.5 / Math.max(box.getSize(new THREE.Vector3()).y, 0.01);
      model.scale.setScalar(scale);
      model.updateMatrixWorld(true);
      const box2 = new THREE.Box3().setFromObject(model);
      model.position.set(34, -box2.min.y, -21);
      model.rotation.y = -0.65;
      const blades = model.getObjectByName('Mill_Blades');
      if (blades && blades.parent) {
        const bladesPivot = new THREE.Group();
        bladesPivot.position.copy(blades.position);
        blades.parent.add(bladesPivot);
        blades.position.set(0, 0, 0);
        bladesPivot.add(blades);
        this.millBlades = bladesPivot;
      }
      this.scene.add(model);
    });
    this.colliders.push({ x: 34, z: -21, r: 2.2 });

    this.placeStaticGLB('/models/Stable.glb', { x: 20, z: -25, rotY: 0.25, targetHeight: 4.8, colliderRadius: 2.2, shadowRadius: 2.6 });
    this.placeStaticGLB('/models/Well.glb', { x: 26, z: -21, rotY: 0.2, targetHeight: 2.6, colliderRadius: 1.0, shadowRadius: 1.2 });
    this.placeStaticGLB('/models/Cart.glb', { x: 17, z: -15, rotY: 0.7, targetHeight: 1.8, colliderRadius: 0.9, shadowRadius: 1.1 });
    this.placeStaticGLB('/models/Hay.glb', { x: 22.5, z: -22, rotY: 0.4, targetHeight: 1.1 });
    this.placeStaticGLB('/models/Hay.glb', { x: 23.8, z: -21.5, rotY: 1.1, targetHeight: 1.0 });
    this.placeStaticGLB('/models/Barrel.glb', { x: 25.4, z: -18.8, rotY: 0.3, targetHeight: 1.1 });
    this.placeStaticGLB('/models/Crate.glb', { x: 26.8, z: -19.2, rotY: 0.8, targetHeight: 0.95 });

    // Handcrafted Orchard Apple/Orange/Fruit Trees (`Apple_4.glb`, `Orange_4.glb`, `Tree_Fruit.glb`)
    const orchardTrees = [
      { url: '/models/Apple_4.glb', x: 18.8, z: -7.5, h: 4.9, ry: 0.3 },
      { url: '/models/Orange_4.glb', x: 29.8, z: -8.2, h: 4.8, ry: 1.9 },
      { url: '/models/Apple_4.glb', x: 17.5, z: -19.5, h: 5.1, ry: 2.6 },
      { url: '/models/Tree_Fruit.glb', x: 29.5, z: -17.5, h: 5.0, ry: 0.9 },
      { url: '/models/Orange_4.glb', x: 35.5, z: -12.0, h: 4.7, ry: 4.0 }
    ];
    orchardTrees.forEach((t) => {
      this.instancer.add(t.url, { x: t.x, z: t.z, rotY: t.ry, height: t.h });
      this.colliders.push({ x: t.x, z: t.z, r: 0.75 });
    });

    // Tilled Garden Crop Rows (`Carrot_4`, `Tomato_4`, `Wheat_4`, `Pumpkin_4`, `Watermelon_4`, `Corn_4`, `Bush_Fruit`)
    [22.5, 25.0, 27.5, 30.0, 32.5, 35.0].forEach((cx, i) => {
      this.instancer.add('/models/Carrot_4.glb', { x: cx, z: -25.8, rotY: i * 0.4, height: 0.65 });
      this.instancer.add('/models/Tomato_4.glb', { x: cx, z: -24.4, rotY: i * 0.7, height: 1.1 });
      this.instancer.add('/models/Wheat_4.glb', { x: cx, z: -23.0, rotY: i * 0.5, height: 1.15 });
    });
    this.placeStaticGLB('/models/Pumpkin_4.glb', { x: 31.5, z: -14.2, targetHeight: 0.85 });
    this.placeStaticGLB('/models/Watermelon_4.glb', { x: 33.2, z: -12.8, targetHeight: 0.75 });
    this.placeStaticGLB('/models/Corn_4.glb', { x: 34.4, z: -16.0, targetHeight: 2.05 });
    this.placeStaticGLB('/models/Bush_Fruit.glb', { x: 20.5, z: -6.2, targetHeight: 1.25 });

    // Interactive Musical Number Stepping Stones 1..10
    const colors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#14b8a6', '#3b82f6', '#6366f1', '#a855f7', '#ec4899', '#e11d48'];
    for (let i = 0; i < 10; i++) {
      const n = i + 1;
      const col = i % 5;
      const row = Math.floor(i / 5);
      const sx = 17 + col * 3.0;
      const sz = -16.5 + row * 3.2;

      const stone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.92, 1.0, 0.14, 20),
        new THREE.MeshStandardMaterial({
          map: this.createLabelTexture(String(n), colors[i], '#ffffff', 110),
          roughness: 0.55
        })
      );
      stone.position.set(sx, 0.07, sz);
      this.scene.add(stone);
      this.numberStones.push({ num: n, mesh: stone, x: sx, z: sz, wasOn: false });
    }

    const kiosk = new THREE.Group();
    kiosk.position.set(24, 0, -10);
    this.placeStaticGLB('/models/MarketStand_2.glb', { x: 0, z: 0, rotY: -0.5, targetHeight: 2.8, parent: kiosk });
    kiosk.add(this.createBlobShadow(1.4, 0.65));
    const sign = this.createBillboardSign('Counting & Math', '🍎', 'rgba(220, 252, 231, 0.94)', 24, -10, true);
    sign.position.set(0, 3.2, 0);
    kiosk.add(sign);
    this.scene.add(kiosk);

    this.interactables.push({
      id: 'math_orchard',
      zone: 'math',
      title: 'Counting & Math Farm',
      emoji: '🔢',
      x: 24,
      z: -10,
      radius: 4.6
    });
  }

  // =========================================================================
  // ZONE 4: ABC STORYBOOK VILLAGE (Inn, House_2, House_3, Bell Tower, Benches)
  // =========================================================================
  buildAlphabetMeadowZone() {
    this.placeStaticGLB('/models/House_3.glb', { x: 35.5, z: 16.5, rotY: -1.1, targetHeight: 5.5, colliderRadius: 2.3, shadowRadius: 2.5 });
    this.placeStaticGLB('/models/Inn.glb', { x: 34.5, z: 4.5, rotY: -1.65, targetHeight: 6.2, colliderRadius: 2.4, shadowRadius: 2.8 });
    this.placeStaticGLB('/models/House_2.glb', { x: 24.5, z: 24.5, rotY: 2.9, targetHeight: 5.2, colliderRadius: 2.2, shadowRadius: 2.5 });
    this.placeStaticGLB('/models/Bell_Tower.glb', { x: 18.0, z: 4.0, rotY: 0.4, targetHeight: 7.4, colliderRadius: 1.8, shadowRadius: 2.1 });
    this.placeStaticGLB('/models/MarketStand_1.glb', { x: 30.5, z: 10.5, rotY: -1.2, targetHeight: 2.9, colliderRadius: 1.2, shadowRadius: 1.4 });
    this.placeStaticGLB('/models/Bench_2.glb', { x: 22.0, z: 10.0, rotY: 0.5, targetHeight: 0.9 });
    this.placeStaticGLB('/models/Barrel.glb', { x: 29.2, z: 12.2, targetHeight: 1.05 });

    const blockData = [
      { letter: 'A', color: '#3b82f6', x: 18.5, z: 14 },
      { letter: 'B', color: '#ec4899', x: 21, z: 19 },
      { letter: 'C', color: '#f97316', x: 26, z: 19.5 },
      { letter: 'D', color: '#22c55e', x: 31, z: 16.5 },
      { letter: 'F', color: '#8b5cf6', x: 28.5, z: 6.8 },
      { letter: 'S', color: '#eab308', x: 21.5, z: 7.2 }
    ];

    blockData.forEach((b) => {
      const tex = this.createLabelTexture(b.letter, b.color, '#ffffff', 128);
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.75, 1.75),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
      );
      mesh.position.set(b.x, 0.9, b.z);
      mesh.rotation.y = Math.atan2(25 - b.x, 12 - b.z);
      this.scene.add(mesh);

      this.interactables.push({
        id: `abc_${b.letter}`,
        zone: 'abc',
        title: `ABC Words (${b.letter})`,
        emoji: '🔤',
        data: { letter: b.letter },
        x: b.x,
        z: b.z,
        radius: 3.4
      });
    });

    const abcKiosk = new THREE.Group();
    abcKiosk.position.set(25, 0, 13);
    this.placeStaticGLB('/models/MarketStand_2.glb', { x: 0, z: 0, rotY: 0.2, targetHeight: 2.75, parent: abcKiosk });
    abcKiosk.add(this.createBlobShadow(1.4, 0.65));
    const sign = this.createBillboardSign('ABC Word Village', '🔤', 'rgba(219, 234, 254, 0.94)', 25, 13, true);
    sign.position.set(0, 3.2, 0);
    abcKiosk.add(sign);
    this.scene.add(abcKiosk);

    this.interactables.push({
      id: 'abc_center',
      zone: 'abc',
      title: 'ABC Word Market',
      emoji: '🔤',
      data: { letter: null },
      x: 25,
      z: 13,
      radius: 4.4
    });

    // Spot 8: Opposites & Everyday Words (at ABC Village Inn)
    const oppSign = this.createBillboardSign('Opposites & Words', '🔍', 'rgba(224, 231, 255, 0.94)', 31.2, 4.5, false);
    oppSign.position.set(31.2, 3.4, 4.5);
    this.scene.add(oppSign);
    this.interactables.push({
      id: 'opposites_inn',
      zone: 'opposites',
      title: 'Opposites & Words',
      emoji: '🔍',
      x: 31.2,
      z: 4.5,
      radius: 4.4
    });
  }

  // =========================================================================
  // ZONES 5 & 6: CREATIVITY LAB + SHAPE PARK (Handcrafted Sculptures & Pads)
  // =========================================================================
  buildCreativityAndShapeZones() {
    // 1. CREATIVITY & COLOR LAB (-16, 30)
    const artGroup = new THREE.Group();
    artGroup.position.set(-16, 0, 30);
    this.placeStaticGLB('/models/MarketStand_1.glb', { x: 0, z: 0, rotY: 0.1, targetHeight: 2.8, parent: artGroup });
    this.placeStaticGLB('/models/Bench_1.glb', { x: -3.2, z: -2.0, rotY: 0.6, targetHeight: 0.9, parent: artGroup });
    artGroup.add(this.createBlobShadow(1.6, 0.65));

    const artSign = this.createBillboardSign('Creativity Lab', '🎨', 'rgba(252, 231, 243, 0.94)', -16, 30, true);
    artSign.position.set(0, 3.3, 0);
    artGroup.add(artSign);
    this.scene.add(artGroup);

    this.interactables.push({
      id: 'creativity_lab',
      zone: 'creativity',
      title: 'Creativity & Color Lab',
      emoji: '🎨',
      x: -16,
      z: 30,
      radius: 4.5
    });

    // Spot 9: Sounds & Rhythm Stage (beside Musical Rainbow Pads)
    const sndSign = this.createBillboardSign('Sounds & Rhythm', '🎵', 'rgba(250, 232, 255, 0.94)', -14.5, 36.2, false);
    sndSign.position.set(-14.5, 2.7, 36.2);
    this.scene.add(sndSign);
    this.interactables.push({
      id: 'sounds_stage',
      zone: 'sounds',
      title: 'Sounds & Rhythm Lab',
      emoji: '🎵',
      x: -14.5,
      z: 36.2,
      radius: 4.4
    });

    const paintColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0xa855f7];
    const padNotes = ['Do', 'Re', 'Mi', 'Fa', 'So', 'La'];
    paintColors.forEach((col, i) => {
      const angle = -0.6 + i * 0.24;
      const px = -16 + Math.sin(angle) * 6.5;
      const pz = 30 + Math.cos(angle) * 6.5;
      const hexStr = '#' + col.toString(16).padStart(6, '0');
      const padMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.88, 0.96, 0.14, 18),
        new THREE.MeshStandardMaterial({
          map: this.createLabelTexture(padNotes[i], hexStr, '#ffffff', 84),
          roughness: 0.4
        })
      );
      padMesh.position.set(px, 0.07, pz);
      this.scene.add(padMesh);
      this.rainbowPads.push({ index: i, mesh: padMesh, color: col, x: px, z: pz, wasOn: false });
    });

    // 2. SHAPE & GEOMETRY PARK (16, 30) — Using Real Star.glb, Heart.glb & Cube_Question.glb!
    const shapeGroup = new THREE.Group();
    shapeGroup.position.set(16, 0, 30);
    shapeGroup.add(this.createBlobShadow(1.6, 0.65));
    this.placeStaticGLB('/models/Star.glb', { x: 0, y: 0.65, z: 0, rotY: 0, targetHeight: 1.65, parent: shapeGroup });
    this.placeStaticGLB('/models/Heart.glb', { x: -2.6, y: 0.4, z: -1.4, rotY: 0.4, targetHeight: 1.25, parent: shapeGroup });
    this.placeStaticGLB('/models/Cube_Question.glb', { x: 2.6, y: 0.25, z: -1.4, rotY: -0.4, targetHeight: 1.25, parent: shapeGroup });
    this.placeStaticGLB('/models/Bench_2.glb', { x: 0, z: 2.8, rotY: Math.PI, targetHeight: 0.9, parent: shapeGroup });

    const shapeSign = this.createBillboardSign('Shape Park', '⭐', 'rgba(237, 233, 254, 0.94)', 16, 30, true);
    shapeSign.position.set(0, 3.3, 0);
    shapeGroup.add(shapeSign);
    this.scene.add(shapeGroup);

    this.interactables.push({
      id: 'shape_park',
      zone: 'shape',
      title: 'Shape Geometry Park',
      emoji: '⭐',
      x: 16,
      z: 30,
      radius: 4.5
    });
  }

  // =========================================================================
  // SATELLITE BIOMES: DINO ISLAND, TREASURE ISLAND & CORAL BEACH COVE
  // =========================================================================
  buildDinoIsland() {
    const dinoIds = new Set(['triceratops', 'stegosaurus', 'apatos']);
    SAFARI_ANIMALS.filter((a) => dinoIds.has(a.id)).forEach((def) => this.spawnTalkingCreature(def));

    const palms = [
      ['/models/PalmTree_1.glb', -54, -34, 8.2],
      ['/models/PalmTree_2.glb', -76, -39, 7.6],
      ['/models/PalmTree_3.glb', -73, -57, 8.8],
      ['/models/PalmTree_4.glb', -53, -56, 7.4],
      ['/models/Willow_2.glb', -80, -49, 7.2]
    ];
    palms.forEach(([url, x, z, h], i) => {
      this.instancer.add(url, { x, z, rotY: i * 1.3, height: h });
      this.colliders.push({ x, z, r: 0.7 });
    });

    // Dino Egg Nest with WoodLog_Moss & Plant_3 jungle ferns
    this.instancer.add('/models/WoodLog_Moss.glb', { x: -66.5, z: -42.2, rotY: 0.5, height: 1.0 });
    this.instancer.add('/models/Plant_3.glb', { x: -64.5, z: -46.2, rotY: 1.1, height: 1.6 });
    this.instancer.add('/models/Rock_Moss_4.glb', { x: -70, z: -38, rotY: 2.1, height: 1.8 });

    const nest = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.28, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 })
    );
    nest.rotation.x = Math.PI / 2;
    nest.position.set(-66, 0.14, -44);
    this.scene.add(nest);
    [[-66.4, -44.2, 0xfef3c7], [-65.6, -43.9, 0xd9f99d], [-66.1, -43.5, 0xfecdd3]].forEach(([ex, ez, col]) => {
      const egg = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 12, 10),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
      );
      egg.scale.y = 1.35;
      egg.position.set(ex, 0.38, ez);
      this.scene.add(egg);
    });

    this.addTreasureChest('chest_dino', -75, -36, 0.6);
  }

  buildTreasureIsland() {
    this.placeStaticGLB('/models/Gazebo.glb', { x: 65, z: -45, rotY: 0.4, targetHeight: 4.8, colliderRadius: 1.9, shadowRadius: 2.2 });
    [
      ['/models/PalmTree_1.glb', 56, -35, 7.6],
      ['/models/PalmTree_2.glb', 75, -40, 7.1],
      ['/models/PalmTree_3.glb', 73, -57, 8.2],
      ['/models/CommonTree_Autumn_2.glb', 56, -54, 6.2]
    ].forEach(([url, x, z, h], i) => {
      this.instancer.add(url, { x, z, rotY: i * 1.4, height: h });
      this.colliders.push({ x, z, r: 0.7 });
    });
    this.instancer.add('/models/BushBerries_1.glb', { x: 60.5, z: -43.5, rotY: 0.4, height: 1.3 });
    this.instancer.add('/models/Flower_1.glb', { x: 61.5, z: -42.5, height: 0.75 });
    this.instancer.add('/models/Flower_4.glb', { x: 69, z: -43, height: 0.75 });
    this.instancer.add('/models/Rock_Moss_1.glb', { x: 69.5, z: -50, rotY: 1.1, height: 1.4 });

    this.addTreasureChest('chest_tre_1', 61, -54, 0.3);
    this.addTreasureChest('chest_tre_2', 74, -39, -0.9);

    // Spot 10: Memory & Shadows Mystery (at Treasure Island Gazebo)
    const memSign = this.createBillboardSign('Memory & Shadows', '👀', 'rgba(254, 243, 199, 0.94)', 65, -42, false);
    memSign.position.set(65, 3.2, -42);
    this.scene.add(memSign);
    this.interactables.push({
      id: 'memory_gazebo',
      zone: 'memory',
      title: 'Memory & Shadows',
      emoji: '👀',
      x: 65,
      z: -42,
      radius: 4.6
    });
  }

  buildCoralBeachCove() {
    const crabDef = SAFARI_ANIMALS.find((a) => a.id === 'crab');
    if (crabDef) this.spawnTalkingCreature(crabDef);

    this.placeStaticGLB('/models/Dock_Wide.glb', { x: 14, y: -0.25, z: 65, rotY: 1.2, targetHeight: 1.8 });

    // Spot 11: Ocean & Space Discovery (at Coral Beach Harbor Dock)
    const discSign = this.createBillboardSign('Ocean & Space', '🌊', 'rgba(224, 242, 254, 0.94)', 8.5, 67.5, false);
    discSign.position.set(8.5, 2.9, 67.5);
    this.scene.add(discSign);
    this.interactables.push({
      id: 'discovery_dock',
      zone: 'discovery',
      title: 'Ocean & Space Discovery',
      emoji: '🌊',
      x: 8.5,
      z: 67.5,
      radius: 4.5
    });
    [
      ['/models/PalmTree_1.glb', -9, 68, 7.2],
      ['/models/PalmTree_3.glb', 9, 82, 7.8],
      ['/models/PalmTree_2.glb', -14, 75, 6.9]
    ].forEach(([url, x, z, h], i) => {
      this.instancer.add(url, { x, z, rotY: i * 1.9, height: h });
      this.colliders.push({ x, z, r: 0.65 });
    });
    this.instancer.add('/models/Rock_1.glb', { x: 12.5, z: 77, rotY: 0.5, height: 1.4 });
    this.instancer.add('/models/Rock_4.glb', { x: -13.5, z: 83, rotY: 1.2, height: 1.6 });

    // Bobbing Sailboats & Wooden Raft
    [
      { url: '/models/BoatWSail.glb', x: 24, z: 70, rotY: -0.5, targetHeight: 4.8, phase: 0 },
      { url: '/models/Boat.glb', x: -24, z: 74, rotY: 0.8, targetHeight: 1.8, phase: 2.1 },
      { url: '/models/Raft.glb', x: 17, z: 86, rotY: 0.4, targetHeight: 1.3, phase: 1.2 }
    ].forEach((b) => {
      const boatGroup = new THREE.Group();
      boatGroup.position.set(b.x, -0.35, b.z);
      boatGroup.rotation.y = b.rotY;
      this.scene.add(boatGroup);
      this.placeStaticGLB(b.url, { x: 0, y: 0, z: 0, rotY: 0, targetHeight: b.targetHeight, parent: boatGroup });
      this.boats.push({ group: boatGroup, baseY: -0.35, phase: b.phase });
    });

    const swimmers = [
      { url: '/models/Clownfish.glb', cx: 0, cz: 74, r: 28, speed: 0.38, angle: 0, y: -0.18, h: 0.8 },
      { url: '/models/BlueTang.glb', cx: 0, cz: 74, r: 30, speed: -0.32, angle: 2.4, y: -0.18, h: 0.8 },
      { url: '/models/Clownfish.glb', cx: 0, cz: 74, r: 29, speed: 0.35, angle: 4.2, y: -0.18, h: 0.75 },
      { url: '/models/Koi.glb', cx: -26.5, cz: 20.5, r: 3.1, speed: 0.7, angle: 0, y: 0.04, h: 0.55 },
      { url: '/models/Koi.glb', cx: -26.5, cz: 20.5, r: 3.6, speed: -0.55, angle: 3.1, y: 0.04, h: 0.55 }
    ];
    swimmers.forEach((f) => {
      const fGroup = new THREE.Group();
      this.scene.add(fGroup);
      this.loadGLTF(f.url, (gltf) => {
        const model = SkeletonUtils.clone(gltf.scene);
        const mixer = new THREE.AnimationMixer(model);
        this.mixers.push(mixer);
        const swimClip =
          THREE.AnimationClip.findByName(gltf.animations, 'Fish_Armature|Swimming_Normal') ||
          gltf.animations[0];
        if (swimClip) mixer.clipAction(swimClip).play();
        mixer.update(0.02);
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const scale = f.h / Math.max(box.getSize(new THREE.Vector3()).y, 0.01);
        model.scale.setScalar(scale);
        fGroup.add(model);
      });
      this.fishSwimmers.push({ ...f, group: fGroup });
    });

    this.addTreasureChest('chest_beach', -10, 80, 0.5);
  }

  // =========================================================================
  // TREASURE CHESTS, BOUNCERS & COLLECTIBLES
  // =========================================================================
  addTreasureChest(id, x, z, rotY = 0) {
    const chestGroup = new THREE.Group();
    chestGroup.position.set(x, 0, z);
    chestGroup.rotation.y = rotY;
    chestGroup.add(this.createBlobShadow(1.0, 0.7));

    const label = this.createBillboardSign('Treasure Chest', '🎁', 'rgba(254, 240, 138, 0.94)', x, z, false);
    label.position.set(0, 2.2, 0);
    chestGroup.add(label);
    this.scene.add(chestGroup);

    const chestObj = { id, group: chestGroup, label, mixer: null, openAction: null, closeAction: null, opened: false, x, z };
    this.loadGLTF('/models/Chest.glb', (gltf) => {
      const model = SkeletonUtils.clone(gltf.scene);
      const mixer = new THREE.AnimationMixer(model);
      this.mixers.push(mixer);
      chestObj.mixer = mixer;

      const openClip = THREE.AnimationClip.findByName(gltf.animations, 'Chest_Armature|Chest_Open');
      const closeClip = THREE.AnimationClip.findByName(gltf.animations, 'Chest_Armature|Chest_Close');
      if (openClip) {
        const act = mixer.clipAction(openClip);
        act.setLoop(THREE.LoopOnce);
        act.clampWhenFinished = true;
        chestObj.openAction = act;
      }
      if (closeClip) {
        const act = mixer.clipAction(closeClip);
        act.play();
        chestObj.closeAction = act;
      }
      mixer.update(0.02);
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const scale = 1.4 / Math.max(box.getSize(new THREE.Vector3()).y, 0.01);
      model.scale.setScalar(scale);
      model.updateMatrixWorld(true);
      const box2 = new THREE.Box3().setFromObject(model);
      model.position.y = -box2.min.y;
      chestGroup.add(model);
    });

    this.chests.push(chestObj);
    this.interactables.push({
      id,
      zone: 'chest',
      title: 'Open Treasure Chest',
      emoji: '💎',
      data: chestObj,
      x,
      z,
      radius: 3.4
    });
  }

  openChest(chestObj) {
    if (!chestObj || chestObj.opened) return;
    chestObj.opened = true;
    if (chestObj.openAction) {
      if (chestObj.closeAction) chestObj.closeAction.stop();
      chestObj.openAction.reset().play();
    }
    chestObj.label.visible = false;
    this.spawnParticles(chestObj.x, 1.4, chestObj.z, 0xfacc15, 18);
    this.interactables = this.interactables.filter((i) => i.id !== chestObj.id);
  }

  buildCollectiblesAndBouncers() {
    const bouncerCoords = [
      [0, 22],
      [-32, -21],
      [40, -19],
      [-55, -52],
      [65, -36],
      [10, 78]
    ];
    bouncerCoords.forEach(([bx, bz]) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(bx, 0, bz);
      this.scene.add(bGroup);
      const bObj = { group: bGroup, x: bx, z: bz, mixer: null, bounceAction: null, idleAction: null, cooldown: 0 };
      this.loadGLTF('/models/Bouncer.glb', (gltf) => {
        const model = SkeletonUtils.clone(gltf.scene);
        const mixer = new THREE.AnimationMixer(model);
        this.mixers.push(mixer);
        bObj.mixer = mixer;

        const idleClip = THREE.AnimationClip.findByName(gltf.animations, 'BouncerArmature|Bouncer_Idle');
        const bounceClip = THREE.AnimationClip.findByName(gltf.animations, 'BouncerArmature|Bouncer_Bounce');
        if (idleClip) {
          bObj.idleAction = mixer.clipAction(idleClip);
          bObj.idleAction.play();
        }
        if (bounceClip) {
          const act = mixer.clipAction(bounceClip);
          act.setLoop(THREE.LoopOnce);
          bObj.bounceAction = act;
        }
        mixer.update(0.02);
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const scale = 1.25 / Math.max(box.getSize(new THREE.Vector3()).y, 0.01);
        model.scale.setScalar(scale);
        model.updateMatrixWorld(true);
        const box2 = new THREE.Box3().setFromObject(model);
        model.position.y = -box2.min.y;
        bGroup.add(model);
      });
      this.bouncers.push(bObj);
    });

    const itemModels = [
      { url: '/models/Coin.glb', color: 0xfacc15, h: 0.75 },
      { url: '/models/Gem_Blue.glb', color: 0x38bdf8, h: 0.85 },
      { url: '/models/Gem_Green.glb', color: 0x4ade80, h: 0.85 },
      { url: '/models/Gem_Pink.glb', color: 0xf472b6, h: 0.85 }
    ];
    const spots = [
      [-10, 4], [10, 4], [0, 14], [0, 34], [0, 51],
      [-43, -29], [43, -29], [-62, -32], [-69, -49],
      [62, -33], [69, -51], [65, -55], [-6, 70], [8, 70],
      [-28, 12], [27, -2], [29, 20], [-20, 26]
    ];
    spots.forEach(([cx, cz], idx) => {
      const spec = itemModels[idx % itemModels.length];
      const holder = new THREE.Group();
      holder.position.set(cx, 0.85, cz);
      this.scene.add(holder);
      this.placeStaticGLB(spec.url, { x: 0, y: 0, z: 0, targetHeight: spec.h, parent: holder });
      this.collectibles.push({
        mesh: holder,
        x: cx,
        z: cz,
        color: spec.color,
        phase: idx * 0.7,
        collected: false
      });
    });
  }

  // =========================================================================
  // ART-DIRECTED LUSH FOREST GROVES, GRASS TUFTS, CLOUDS & BIRDS (60 FPS!)
  // =========================================================================
  buildLushNatureAndLife() {
    const rng = mulberry32(2026);
    const keepClearZones = [
      [0, 0, 12.5],     // Scout Hub
      [-24, 0, 11.5],   // Safari Center
      [-26.5, 20.5, 8.0], // Safari Pond
      [24, -12, 13.5],  // Math Farm Plaza
      [25, 13, 13.0],   // ABC Village Plaza
      [-16, 30, 9.5],   // Creativity Lab
      [16, 30, 9.5],    // Shape Park
      [-38, -26, 6.5],  // NW Bridge head
      [38, -26, 6.5],   // NE Bridge head
      [0, 46, 6.5]      // South Pier head
    ];

    const isClear = (x, z) => {
      if (this.isPointNearMainPath(x, z, 3.6)) return false;
      for (const [zx, zz, zr] of keepClearZones) {
        if (Math.hypot(x - zx, z - zz) < zr) return false;
      }
      for (const it of this.interactables) {
        if (Math.hypot(x - it.x, z - it.z) < 4.0) return false;
      }
      for (const c of this.colliders) {
        if (Math.hypot(x - c.x, z - c.z) < c.r + 1.8) return false;
      }
      return true;
    };

    const groveTreesBySector = (x, z) => {
      if (z < -12 && Math.abs(x) < 30) {
        // Northern Alpine Camp Ridge -> Pine + Birch + Common Trees
        return ['/models/PineTree_1.glb', '/models/PineTree_2.glb', '/models/PineTree_3.glb', '/models/BirchTree_1.glb'];
      }
      if (x < -12) {
        // Western Safari Woodland -> Lush oaks + golden autumn pops + birches
        return ['/models/CommonTree_1.glb', '/models/CommonTree_2.glb', '/models/CommonTree_Autumn_1.glb', '/models/BirchTree_2.glb'];
      }
      if (x > 12) {
        // Eastern Village & Orchard fringes
        return ['/models/CommonTree_3.glb', '/models/BirchTree_1.glb', '/models/CommonTree_Autumn_2.glb', '/models/CommonTree_1.glb'];
      }
      // Southern coastal palm + broad-leaf fringe
      return ['/models/PalmTree_1.glb', '/models/PalmTree_2.glb', '/models/CommonTree_2.glb'];
    };

    // 1. Place 26 art-directed Multi-Layer Forest Groves around Main Island!
    let grovesPlaced = 0;
    for (let attempt = 0; attempt < 260 && grovesPlaced < 26; attempt++) {
      const a = rng() * Math.PI * 2;
      const r = 16 + rng() * 34;
      const gx = Math.cos(a) * r;
      const gz = Math.sin(a) * r;
      const islandEdge = this.getIslandRadius(this.islands[0], Math.atan2(gz, gx));
      if (r > islandEdge - 3.0 || !isClear(gx, gz)) continue;

      grovesPlaced++;
      const palette = groveTreesBySector(gx, gz);
      const heroUrl = palette[Math.floor(rng() * palette.length)];
      const heroH = 5.4 + rng() * 2.2;

      this.instancer.add(heroUrl, { x: gx, z: gz, rotY: rng() * Math.PI * 2, height: heroH });
      this.colliders.push({ x: gx, z: gz, r: 0.65 });

      // Companion medium tree nearby (forming natural cluster rather than uniform grid!)
      const compAngle = rng() * Math.PI * 2;
      const cx = gx + Math.cos(compAngle) * (2.6 + rng() * 1.4);
      const cz = gz + Math.sin(compAngle) * (2.6 + rng() * 1.4);
      if (this.isWalkable(cx, cz) && isClear(cx, cz)) {
        const compUrl = palette[Math.floor(rng() * palette.length)];
        this.instancer.add(compUrl, { x: cx, z: cz, rotY: rng() * Math.PI * 2, height: 3.8 + rng() * 1.4 });
        this.colliders.push({ x: cx, z: cz, r: 0.55 });
      }

      // Understory Bushes, Rocks, Stumps, Flowers & Grass around the grove base!
      const bushes = ['/models/Bush_1.glb', '/models/Bush_2.glb', '/models/BushBerries_1.glb'];
      const rocks = ['/models/Rock_Moss_1.glb', '/models/Rock_Moss_2.glb', '/models/Rock_1.glb'];
      for (let k = 0; k < 2; k++) {
        const ba = rng() * Math.PI * 2;
        const bx = gx + Math.cos(ba) * (1.8 + rng() * 1.8);
        const bz = gz + Math.sin(ba) * (1.8 + rng() * 1.8);
        if (!this.isPointNearMainPath(bx, bz, 2.5)) {
          this.instancer.add(bushes[k % bushes.length], { x: bx, z: bz, rotY: rng() * Math.PI * 2, height: 0.95 + rng() * 0.55 });
        }
      }
      if (rng() < 0.65) {
        const ra = rng() * Math.PI * 2;
        const rx = gx + Math.cos(ra) * 1.7;
        const rz = gz + Math.sin(ra) * 1.7;
        this.instancer.add(rocks[Math.floor(rng() * rocks.length)], { x: rx, z: rz, rotY: rng() * Math.PI * 2, height: 0.75 + rng() * 0.7 });
      }
      if (rng() < 0.45) {
        this.instancer.add('/models/TreeStump_Moss.glb', {
          x: gx + (rng() - 0.5) * 4.5,
          z: gz + (rng() - 0.5) * 4.5,
          rotY: rng() * Math.PI * 2,
          height: 0.85
        });
      }
    }

    // 2. Lush Ground Cover: 140+ Instanced Soft Grass Tufts, Flowers, Ferns & Mushrooms across all islands!
    const grassUrls = ['/models/Grass_Short.glb', '/models/Grass_2.glb', '/models/Plant_1.glb'];
    const flowerUrls = ['/models/Flowers.glb', '/models/Flower_1.glb', '/models/Flower_3.glb', '/models/Flower_4.glb', '/models/Mushroom_4.glb'];

    for (let i = 0; i < 150; i++) {
      const isl = this.islands[i < 110 ? 0 : i < 126 ? 1 : i < 140 ? 2 : 3];
      const a = rng() * Math.PI * 2;
      const dist = (0.2 + Math.sqrt(rng()) * 0.72) * isl.baseR;
      const gx = isl.cx + Math.cos(a) * dist;
      const gz = isl.cz + Math.sin(a) * dist;
      if (!this.isWalkable(gx, gz) || this.isPointNearMainPath(gx, gz, 2.2)) continue;
      const isFlower = i % 3 === 0;
      const url = isFlower ? flowerUrls[i % flowerUrls.length] : grassUrls[i % grassUrls.length];
      this.instancer.add(url, {
        x: gx,
        z: gz,
        rotY: rng() * Math.PI * 2,
        height: isFlower ? 0.55 + rng() * 0.35 : 0.48 + rng() * 0.42
      });
    }

    // 3. Flying Animated Birds & Busy Bees!
    const flyingSpecs = [
      { url: '/models/Parrot.glb', cx: -10, cz: 0, rx: 18, rz: 14, y: 8.6, speed: 0.42, h: 1.4, phase: 0 },
      { url: '/models/Flamingo.glb', cx: 20, cz: 10, rx: 16, rz: 12, y: 9.8, speed: -0.34, h: 1.8, phase: 1.8 },
      { url: '/models/Bee.glb', cx: 24, cz: -10, rx: 5.5, rz: 4.5, y: 2.3, speed: 1.15, h: 0.5, phase: 0.5 },
      { url: '/models/Bee.glb', cx: -16, cz: 30, rx: 5.0, rz: 5.0, y: 2.2, speed: -1.05, h: 0.5, phase: 2.7 }
    ];
    flyingSpecs.forEach((f) => {
      const fGroup = new THREE.Group();
      this.scene.add(fGroup);
      this.loadGLTF(f.url, (gltf) => {
        const model = SkeletonUtils.clone(gltf.scene);
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          this.mixers.push(mixer);
          const flyClip =
            THREE.AnimationClip.findByName(gltf.animations, 'MonsterArmature|Flying') ||
            THREE.AnimationClip.findByName(gltf.animations, 'Parrot_Fly') ||
            gltf.animations[0];
          if (flyClip) mixer.clipAction(flyClip).play();
          mixer.update(0.02);
        }
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const scale = f.h / Math.max(box.getSize(new THREE.Vector3()).y, 0.01);
        model.scale.setScalar(scale);
        fGroup.add(model);
      });
      this.flyers.push({ ...f, group: fGroup });
    });

    // 4. Real Stylized 3D Clouds (`Cloud_1.glb`, `Cloud_2.glb`, `Cloud_3.glb` — ZERO spheres!)
    const cloudUrls = ['/models/Cloud_1.glb', '/models/Cloud_2.glb', '/models/Cloud_3.glb'];
    for (let i = 0; i < 11; i++) {
      const cg = new THREE.Group();
      const cx = -90 + i * 18;
      const cz = -70 + (i % 4) * 42;
      cg.position.set(cx, 26 + (i % 3) * 4.5, cz);
      this.scene.add(cg);
      this.placeStaticGLB(cloudUrls[i % cloudUrls.length], {
        x: 0,
        y: 0,
        z: 0,
        rotY: (i * 0.7) % Math.PI,
        targetHeight: 3.4 + (i % 3) * 1.1,
        parent: cg
      });
      this.clouds.push({ group: cg, speed: 0.48 + (i % 3) * 0.2 });
    }
  }

  // =========================================================================
  // GAMEPLAY INTERACTION CHECKS
  // =========================================================================
  checkWorldToys(px, pz, dt, py = 0, vy = 0) {
    const events = [];

    for (const st of this.numberStones) {
      const d = Math.hypot(px - st.x, pz - st.z);
      if (d < 1.15 && py < 0.35 && !st.wasOn) {
        st.wasOn = true;
        st.mesh.position.y = 0.02;
        events.push({ type: 'stone', num: st.num });
      } else if ((d >= 1.35 || py >= 0.45) && st.wasOn) {
        st.wasOn = false;
        st.mesh.position.y = 0.07;
      }
    }

    for (const pad of this.rainbowPads) {
      const d = Math.hypot(px - pad.x, pz - pad.z);
      if (d < 1.15 && py < 0.35 && !pad.wasOn) {
        pad.wasOn = true;
        pad.mesh.position.y = 0.02;
        this.spawnParticles(pad.x, 0.5, pad.z, pad.color, 10);
        events.push({ type: 'rainbow', index: pad.index });
      } else if ((d >= 1.35 || py >= 0.45) && pad.wasOn) {
        pad.wasOn = false;
        pad.mesh.position.y = 0.07;
      }
    }

    for (const b of this.bouncers) {
      if (b.cooldown > 0) b.cooldown -= dt;
      const d = Math.hypot(px - b.x, pz - b.z);
      if (d < 1.15 && py <= 1.15 && vy <= 0.5 && b.cooldown <= 0) {
        b.cooldown = 0.25;
        if (b.bounceAction) b.bounceAction.reset().play();
        this.spawnParticles(b.x, 0.8, b.z, 0x38bdf8, 12);
        events.push({ type: 'bounce' });
      }
    }

    for (const c of this.collectibles) {
      if (c.collected) continue;
      const d = Math.hypot(px - c.x, pz - c.z);
      if (d < 1.35 && py < 2.2) {
        c.collected = true;
        c.mesh.visible = false;
        this.spawnParticles(c.x, 1.0, c.z, c.color, 14);
        events.push({ type: 'coin' });
      }
    }

    return events;
  }

  getNearestInteractable(px, pz) {
    let best = null;
    let bestDist = Infinity;
    for (const item of this.interactables) {
      const ix = item.creature ? item.creature.group.position.x : item.x;
      const iz = item.creature ? item.creature.group.position.z : item.z;
      const d = Math.hypot(px - ix, pz - iz);
      if (d < item.radius && d < bestDist) {
        best = item;
        bestDist = d;
      }
    }
    return best;
  }

  // =========================================================================
  // MAIN WORLD ANIMATION TICK
  // =========================================================================
  update(dt, elapsed, scoutPos = null, scoutYaw = 0, isMoving = false, nearestTarget = null) {
    const stepDt = Math.min(dt, 0.05);

    for (const m of this.mixers) {
      m.update(stepDt);
    }

    // Distance-fade name pills so horizons stay scenic and uncluttered!
    if (scoutPos) {
      for (const lbl of this.distanceLabels) {
        const d = Math.hypot(scoutPos.x - lbl.x, scoutPos.z - lbl.z);
        const alpha = THREE.MathUtils.clamp(1 - (d - 10) / 10, 0, 1);
        lbl.sprite.material.opacity = alpha * 0.92;
        lbl.sprite.visible = alpha > 0.03;
      }
    }

    // Living Creature Idle / Eat / Wander / Look-at-Scout AI
    for (const c of this.livingCreatures) {
      const pos = c.group.position;
      const distToScout = scoutPos ? Math.hypot(scoutPos.x - pos.x, scoutPos.z - pos.z) : 99;

      // Sync distance-fade label position for wandering creatures
      if (c.labelSprite && scoutPos) {
        const alpha = THREE.MathUtils.clamp(1 - (distToScout - 10) / 10, 0, 1);
        c.labelSprite.material.opacity = alpha * 0.92;
        c.labelSprite.visible = alpha > 0.03;
      }

      if (c.isStaticDuck) {
        pos.y = Math.sin(elapsed * 2.2) * 0.05;
        if (distToScout < 6 && scoutPos) {
          const aim = Math.atan2(scoutPos.x - pos.x, scoutPos.z - pos.z);
          c.group.rotation.y += Math.sin(aim - c.group.rotation.y) * Math.min(1, stepDt * 4);
        }
        continue;
      }

      if (distToScout < 5.2 && scoutPos) {
        if (c.currentAnim !== 'idle' && c.actions.idle) {
          const prev = c.actions[c.currentAnim];
          c.actions.idle.reset().play();
          if (prev) prev.crossFadeTo(c.actions.idle, 0.25, true);
          c.currentAnim = 'idle';
        }
        const aim = Math.atan2(scoutPos.x - pos.x, scoutPos.z - pos.z);
        c.group.rotation.y += Math.sin(aim - c.group.rotation.y) * Math.min(1, stepDt * 5);
        continue;
      }

      if (distToScout > 34) continue;

      c.stateTimer -= stepDt;
      if (c.state === 'walk') {
        const dx = c.targetX - pos.x;
        const dz = c.targetZ - pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.35 || c.stateTimer <= 0) {
          c.state = Math.random() < 0.45 && c.actions.eat ? 'eat' : 'idle';
          c.stateTimer = 2.0 + Math.random() * 2.5;
          const nextKey = c.state === 'eat' ? 'eat' : 'idle';
          if (c.actions[nextKey] && c.currentAnim !== nextKey) {
            const prev = c.actions[c.currentAnim];
            c.actions[nextKey].reset().play();
            if (prev) prev.crossFadeTo(c.actions[nextKey], 0.25, true);
            c.currentAnim = nextKey;
          }
        } else {
          pos.x += (dx / d) * c.baseSpeed * stepDt;
          pos.z += (dz / d) * c.baseSpeed * stepDt;
          const aim = Math.atan2(dx, dz);
          c.group.rotation.y += Math.sin(aim - c.group.rotation.y) * Math.min(1, stepDt * 6);
        }
      } else if (c.stateTimer <= 0) {
        if (c.actions.walk && Math.random() < 0.65) {
          const a = Math.random() * Math.PI * 2;
          const r = Math.random() * c.wanderRadius;
          c.targetX = c.homeX + Math.cos(a) * r;
          c.targetZ = c.homeZ + Math.sin(a) * r;
          c.state = 'walk';
          c.stateTimer = 3.5;
          if (c.currentAnim !== 'walk') {
            const prev = c.actions[c.currentAnim];
            c.actions.walk.reset().play();
            if (prev) prev.crossFadeTo(c.actions.walk, 0.25, true);
            c.currentAnim = 'walk';
          }
        } else {
          c.stateTimer = 2.2 + Math.random() * 2;
        }
      }
    }

    // Companion Pet Biscuit
    if (this.pet && scoutPos) {
      const followDist = 2.15;
      const targetX = scoutPos.x - Math.sin(scoutYaw) * followDist + Math.cos(scoutYaw) * 0.85;
      const targetZ = scoutPos.z - Math.cos(scoutYaw) * followDist - Math.sin(scoutYaw) * 0.85;
      const dx = targetX - this.pet.group.position.x;
      const dz = targetZ - this.pet.group.position.z;
      const d = Math.hypot(dx, dz);

      if (d > 0.35) {
        const speed = Math.min(8.5, Math.max(3.5, d * 3.0));
        this.pet.group.position.x += (dx / d) * speed * stepDt;
        this.pet.group.position.z += (dz / d) * speed * stepDt;
        const aim = Math.atan2(dx, dz);
        this.pet.group.rotation.y += Math.sin(aim - this.pet.group.rotation.y) * Math.min(1, stepDt * 8);
        if (this.pet.currentAnim !== 'walk' && this.pet.actions.walk) {
          if (this.pet.actions.idle) this.pet.actions.idle.stop();
          this.pet.actions.walk.reset().play();
          this.pet.currentAnim = 'walk';
        }
      } else {
        this.pet.group.rotation.y += Math.sin(scoutYaw - this.pet.group.rotation.y) * Math.min(1, stepDt * 6);
        if (this.pet.currentAnim !== 'idle' && this.pet.actions.idle) {
          if (this.pet.actions.walk) this.pet.actions.walk.stop();
          this.pet.actions.idle.reset().play();
          this.pet.currentAnim = 'idle';
        }
      }

      if (this.pet.jumpVel !== 0 || this.pet.jumpY > 0) {
        this.pet.jumpY += this.pet.jumpVel * stepDt;
        this.pet.jumpVel -= 18 * stepDt;
        if (this.pet.jumpY <= 0) {
          this.pet.jumpY = 0;
          this.pet.jumpVel = 0;
        }
      }
      this.pet.group.position.y = this.pet.jumpY;
    }

    // Target Highlight Ring
    if (this.targetRing) {
      if (nearestTarget) {
        const tx = nearestTarget.creature ? nearestTarget.creature.group.position.x : nearestTarget.x;
        const tz = nearestTarget.creature ? nearestTarget.creature.group.position.z : nearestTarget.z;
        this.targetRing.visible = true;
        this.targetRing.position.set(tx, 0.035, tz);
        const pulse = 1 + Math.sin(elapsed * 4.5) * 0.08;
        this.targetRing.scale.setScalar(pulse);
      } else {
        this.targetRing.visible = false;
      }
    }

    // Collectibles spin
    for (const c of this.collectibles) {
      if (c.collected) continue;
      c.mesh.rotation.y += stepDt * 2.2;
      c.mesh.position.y = 0.78 + Math.sin(elapsed * 2.6 + c.phase) * 0.16;
    }

    // Ocean scroll, surf foam, boats, mill, fish, flyers, clouds
    if (this.oceanTex) {
      this.oceanTex.offset.x = (this.oceanTex.offset.x + stepDt * 0.012) % 1;
      this.oceanTex.offset.y = (this.oceanTex.offset.y + stepDt * 0.008) % 1;
    }
    for (const fr of this.foamRings) {
      const s = 1 + Math.sin(elapsed * 1.4 + fr.phase) * 0.014;
      fr.mesh.scale.set(s, 0.25, s);
    }
    for (const b of this.boats) {
      b.group.position.y = b.baseY + Math.sin(elapsed * 1.6 + b.phase) * 0.12;
      b.group.rotation.z = Math.sin(elapsed * 1.2 + b.phase) * 0.05;
    }
    if (this.millBlades) {
      this.millBlades.rotation.z += stepDt * 0.9;
    }
    for (const f of this.fishSwimmers) {
      f.angle += f.speed * stepDt;
      const nx = f.cx + Math.cos(f.angle) * f.r;
      const nz = f.cz + Math.sin(f.angle) * f.r;
      const dx = -Math.sin(f.angle) * f.speed;
      const dz = Math.cos(f.angle) * f.speed;
      f.group.position.set(nx, f.y, nz);
      f.group.rotation.y = Math.atan2(dx, dz);
    }
    for (const fl of this.flyers) {
      const a = elapsed * fl.speed + fl.phase;
      const nx = fl.cx + Math.cos(a) * fl.rx;
      const nz = fl.cz + Math.sin(a) * fl.rz;
      const dx = -Math.sin(a) * fl.speed * fl.rx;
      const dz = Math.cos(a) * fl.speed * fl.rz;
      fl.group.position.set(nx, fl.y + Math.sin(elapsed * 2.5 + fl.phase) * 0.45, nz);
      fl.group.rotation.y = Math.atan2(dx, dz);
    }
    for (const c of this.clouds) {
      c.group.position.x += c.speed * stepDt;
      if (c.group.position.x > 110) c.group.position.x = -110;
    }

    // Pooled particle updates
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= stepDt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        this.particlePool.push(p.mesh);
        this.particles.splice(i, 1);
      } else {
        p.mesh.position.x += p.vx * stepDt;
        p.mesh.position.y += p.vy * stepDt;
        p.mesh.position.z += p.vz * stepDt;
        p.vy -= 11 * stepDt;
        if (p.mesh.position.y < 0.1) p.mesh.position.y = 0.1;
        p.mesh.scale.setScalar(Math.max(0.05, p.life / p.maxLife));
      }
    }
  }
}
