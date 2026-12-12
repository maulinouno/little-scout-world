import * as THREE from 'three';
import { ScoutIslandWorld } from './world.js';
import {
  CATEGORIES,
  SAFARI_ANIMALS,
  NUMBER_WORDS,
  SCOUT_HATS,
  MERIT_STICKERS,
  generateCategoryDeck
} from './data.js';
import { voice } from './audio.js';

const SAVE_KEY = 'scout_island_3d_save_v1';

class ScoutIslandGame {
  constructor() {
    this.state = {
      stars: 0,
      equippedHat: 'beret'
    };
    this.loadSave();

    // 3D Scout Kid Position & 100% Synced 3rd-Person Behind-Character Camera
    this.scoutPos = new THREE.Vector3(0, 0, 6.2);
    this.scoutRotY = Math.PI;
    this.camYaw = Math.PI;
    this.camPitch = 0.24;

    // Input State (Keyboard + 360° Virtual Analog Stick + 3rd-Person Auto-Follow)
    this.keys = {};
    this.analog = { x: 0, y: 0 };
    this.isDraggingCam = false;
    this.manualCamCooldown = 0;
    this.nearbyTarget = null;

    // Active Category & 10-Question Randomized Session
    this.activeCategory = 'abc';
    this.activeAnimal = null;
    this.animalDialogueIdx = 0;
    this.currentDeck = [];
    this.currentQuestionIndex = 0;
    this.pendingTimers = [];

    // Jump, smooth velocity, camera damping & celebration timers
    this.jumpY = 0;
    this.jumpVel = 0;
    this.moveSpeed = 0;
    this.velX = 0;
    this.velZ = 0;
    this.camLookTarget = new THREE.Vector3(0, 0.85, 4.7);
    this.camInitialized = false;
    this.celebrateTimer = 0;

    this.initThree();
    this.world = new ScoutIslandWorld(this.scene);
    this.world.build();
    this.world.setScoutHat(this.state.equippedHat);

    this.initControls();
    this.initUI();
    this.updateHUD();

    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.state = { ...this.state, ...parsed };
      }
    } catch (e) {
      // Ignore storage error
    }
  }

  saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch (e) {
      // Ignore storage error
    }
  }

  scheduleTimer(fn, delayMs) {
    const id = setTimeout(() => {
      this.pendingTimers = this.pendingTimers.filter((t) => t !== id);
      fn();
    }, delayMs);
    this.pendingTimers.push(id);
    return id;
  }

  clearAllTimers() {
    this.pendingTimers.forEach((id) => clearTimeout(id));
    this.pendingTimers = [];
    document.getElementById('celebration-layer')?.classList.add('hidden');
  }

  async requestLandscapeFullscreen() {
    try {
      const docEl = document.documentElement;
      if (!document.fullscreenElement && docEl.requestFullscreen) {
        await docEl.requestFullscreen();
      }
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (e) {
      // Browser may restrict orientation lock outside fullscreen
    }
    document.getElementById('portrait-overlay')?.classList.add('dismissed');
  }

  initThree() {
    const container = document.getElementById('canvas-container');
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xbae6fd);
    this.scene.fog = new THREE.FogExp2(0xbae6fd, 0.0028);

    this.camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.2,
      260
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = false;
    container.appendChild(this.renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xc7e9ff, 0x5c8a3c, 0.95);
    this.scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1cf, 1.65);
    sunLight.position.set(42, 62, 36);
    this.scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.42);
    fillLight.position.set(-45, 28, -35);
    this.scene.add(fillLight);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  initControls() {
    window.addEventListener('keydown', (e) => {
      voice.init();
      this.keys[e.code] = true;
      const quizHidden = document.getElementById('modal-quiz')?.classList.contains('hidden');
      const badgesHidden = document.getElementById('modal-badges')?.classList.contains('hidden');
      if (e.code === 'Space' && quizHidden && badgesHidden) {
        e.preventDefault();
        this.triggerJump();
      } else if (e.code === 'KeyE' || e.code === 'Enter') {
        if (this.nearbyTarget) {
          this.triggerPlayAction();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    const worldZone = document.getElementById('touch-world-zone');
    let dragPointerId = null;
    let lastX = 0;
    let lastY = 0;

    worldZone.addEventListener('pointerdown', (e) => {
      voice.init();
      if (dragPointerId !== null) return;
      dragPointerId = e.pointerId;
      this.isDraggingCam = true;
      lastX = e.clientX;
      lastY = e.clientY;
      worldZone.setPointerCapture(e.pointerId);
    });

    worldZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== dragPointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      this.camYaw -= dx * 0.0055;
      this.camPitch = Math.max(0.08, Math.min(0.62, this.camPitch + dy * 0.004));
    });

    const endDrag = (e) => {
      if (e.pointerId === dragPointerId) {
        dragPointerId = null;
        this.isDraggingCam = false;
        this.manualCamCooldown = 0.85;
      }
    };
    worldZone.addEventListener('pointerup', endDrag);
    worldZone.addEventListener('pointercancel', endDrag);

    // Dynamic Floating 360° Virtual Analog Joystick (Touch Anywhere on Left Half!)
    const analogZone = document.getElementById('analog-zone');
    const analogBase = document.getElementById('analog-base');
    const analogKnob = document.getElementById('analog-knob');
    if (analogZone && analogBase && analogKnob) {
      let analogPointerId = null;
      let originX = 0;
      let originY = 0;
      let maxR = 46;

      const clampOrigin = (x, y) => {
        const half = (analogBase.offsetWidth || 120) / 2;
        const minX = half + 8;
        const maxX = Math.max(minX, window.innerWidth * 0.48 - 10);
        const minY = 68 + half;
        const maxY = Math.max(minY, window.innerHeight - half - 8);
        return [
          Math.max(minX, Math.min(maxX, x)),
          Math.max(minY, Math.min(maxY, y))
        ];
      };

      const positionBase = (x, y) => {
        analogBase.style.left = `${x.toFixed(1)}px`;
        analogBase.style.top = `${y.toFixed(1)}px`;
      };

      const updateAnalogFromPointer = (clientX, clientY) => {
        let dx = clientX - originX;
        let dy = clientY - originY;
        let dist = Math.hypot(dx, dy);

        // Smoothly pull floating joystick base along if thumb drags past outer rim
        if (dist > maxR) {
          const pull = dist - maxR;
          const [nx, ny] = clampOrigin(
            originX + (dx / dist) * pull,
            originY + (dy / dist) * pull
          );
          originX = nx;
          originY = ny;
          positionBase(originX, originY);
          dx = clientX - originX;
          dy = clientY - originY;
          dist = Math.hypot(dx, dy);
        }

        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        analogKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;

        let ax = dx / maxR;
        let ay = -dy / maxR;
        if (Math.hypot(ax, ay) < 0.08) {
          ax = 0;
          ay = 0;
        }
        this.analog.x = ax;
        this.analog.y = ay;
      };

      analogZone.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        voice.init();
        if (analogPointerId !== null) return;
        analogPointerId = e.pointerId;
        maxR = (analogBase.offsetWidth || 120) * 0.36;
        const [cx, cy] = clampOrigin(e.clientX, e.clientY);
        originX = cx;
        originY = cy;
        analogBase.classList.add('floating');
        positionBase(originX, originY);
        analogKnob.classList.remove('returning');
        analogKnob.classList.add('active');
        analogZone.setPointerCapture(e.pointerId);
        updateAnalogFromPointer(e.clientX, e.clientY);
      });

      analogZone.addEventListener('pointermove', (e) => {
        if (e.pointerId !== analogPointerId) return;
        e.preventDefault();
        e.stopPropagation();
        updateAnalogFromPointer(e.clientX, e.clientY);
      });

      const resetAnalog = (e) => {
        if (e.pointerId !== analogPointerId) return;
        e.preventDefault();
        analogPointerId = null;
        this.analog.x = 0;
        this.analog.y = 0;
        analogBase.classList.remove('floating');
        analogBase.style.left = '';
        analogBase.style.top = '';
        analogKnob.classList.remove('active');
        analogKnob.classList.add('returning');
        analogKnob.style.transform = 'translate3d(0px, 0px, 0)';
      };
      analogZone.addEventListener('pointerup', resetAnalog);
      analogZone.addEventListener('pointercancel', resetAnalog);
    }

    document.getElementById('btn-action').addEventListener('click', () => {
      voice.init();
      this.triggerPlayAction();
    });
  }

  initUI() {
    document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
      this.requestLandscapeFullscreen();
    });
    document.getElementById('btn-lock-landscape')?.addEventListener('click', () => {
      this.requestLandscapeFullscreen();
    });
    document.getElementById('btn-dismiss-portrait')?.addEventListener('click', () => {
      document.getElementById('portrait-overlay')?.classList.add('dismissed');
    });

    document.getElementById('btn-toggle-voice').addEventListener('click', (e) => {
      this.clearAllTimers();
      const on = voice.toggle();
      e.currentTarget.textContent = on ? '🔊' : '🔇';
    });

    // Close Modal Button: Immediately stops all voice playback & cancels any pending timers
    document.querySelectorAll('.close-kid-modal').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.clearAllTimers();
        voice.stopVoice();
        const id = btn.getAttribute('data-close');
        if (id) document.getElementById(id).classList.add('hidden');
        voice.playPop();
      });
    });

    // 5-Category Switcher Tabs (ABC | Math | Logic | Creativity | Shape)
    document.querySelectorAll('.cat-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const cat = tab.getAttribute('data-cat');
        if (cat) {
          this.startCategorySession(cat, null, false);
        }
      });
    });

    // Listen / Repeat Voice Button inside Modal
    document.getElementById('btn-quiz-speak').addEventListener('click', () => {
      voice.repeatLastSpeech();
    });

    // Animal Conversation Stage Buttons
    document.getElementById('btn-animal-more-chat')?.addEventListener('click', () => {
      if (!this.activeAnimal) return;
      const dialogues = this.activeAnimal.dialogues || [];
      if (dialogues.length === 0) return;
      this.animalDialogueIdx = (this.animalDialogueIdx + 1) % dialogues.length;
      const line = dialogues[this.animalDialogueIdx];
      document.getElementById('animal-speech-box').textContent = `"${line.text}"`;
      voice.speakClip(line.clipKey, line.text);
    });

    document.getElementById('btn-animal-start-quiz')?.addEventListener('click', () => {
      this.clearAllTimers();
      voice.stopVoice();
      document.getElementById('animal-chat-stage').classList.add('hidden');
      document.getElementById('active-question-stage').classList.remove('hidden');
      this.renderCurrentQuestion();
    });
  }

  triggerJump() {
    if (this.jumpY <= 0.05) {
      this.jumpVel = 6.4;
      voice.playJump();
    }
  }

  triggerCelebrationEmote() {
    this.celebrateTimer = 1.45;
    this.world.playScoutAnim(Math.random() < 0.5 ? 'wave' : 'yes');
    this.world.triggerPetCheer();
    this.world.spawnParticles(this.scoutPos.x, 1.4, this.scoutPos.z, 0xfacc15, 14);
  }

  /**
   * Triggered ONLY when approaching an Animal, Fruit Tree, Alphabet Block, Studio, Shape Park, Chest, or Board!
   */
  triggerPlayAction() {
    if (!this.nearbyTarget) return;
    this.clearAllTimers();
    voice.stopVoice();
    this.triggerJump();

    const t = this.nearbyTarget;
    if (t.zone === 'badges') {
      this.openBadgesModal();
    } else if (t.zone === 'chest') {
      this.world.openChest(t.data);
      voice.playChestFanfare();
      this.awardStar('chest_open', 'Treasure chest opened! You found three bonus gold stars!', 3);
      this.nearbyTarget = null;
      document.getElementById('btn-action')?.classList.add('hidden');
      document.getElementById('nearby-badge')?.classList.add('hidden');
    } else if (t.zone === 'safari') {
      // Meeting a 3D Animal: Open Animal Conversation First, then play its favorite category (or any of the 5 categories!)
      this.activeAnimal = t.data || SAFARI_ANIMALS[0];
      const cat = this.activeAnimal.favCategory || 'logic';
      this.startCategorySession(cat, null, true);
    } else if (t.zone === 'abc') {
      this.activeAnimal = null;
      this.startCategorySession('abc', t.data?.letter, false);
    } else if (['math', 'logic', 'creativity', 'shape', 'emotions', 'habits', 'opposites', 'sounds', 'memory', 'discovery'].includes(t.zone)) {
      this.activeAnimal = null;
      this.startCategorySession(t.zone, null, false);
    }
  }

  awardStar(clipKey, praiseSpeech, amount = 1) {
    this.state.stars += amount;
    this.saveGame();
    this.updateHUD();
    voice.playStarFanfare();
    voice.speakClip(clipKey, praiseSpeech, false);
    this.triggerCelebrationEmote();

    const layer = document.getElementById('celebration-layer');
    layer.classList.remove('hidden');
    this.scheduleTimer(() => {
      layer.classList.add('hidden');
    }, 1550);
  }

  /**
   * Starts a 10-Question Randomized Session for any of the 5 Categories:
   * 'abc' | 'math' | 'logic' | 'creativity' | 'shape'
   */
  startCategorySession(category, preferredLetter = null, showAnimalGreetingFirst = false) {
    this.clearAllTimers();
    voice.stopVoice();

    this.activeCategory = category;
    this.currentDeck = generateCategoryDeck(category, 10, preferredLetter);
    this.currentQuestionIndex = 0;

    // Highlight active category tab & smoothly scroll it into view
    document.querySelectorAll('.cat-tab').forEach((tab) => {
      const active = tab.getAttribute('data-cat') === category;
      tab.classList.toggle('active-cat', active);
      if (active) {
        tab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });

    const catMeta = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];
    const modalCard = document.getElementById('quiz-modal-card');
    modalCard.style.borderColor = catMeta.color;

    if (showAnimalGreetingFirst && this.activeAnimal) {
      this.animalDialogueIdx = 0;
      const line = this.activeAnimal.dialogues[0];
      document.getElementById('quiz-header-emoji').textContent = this.activeAnimal.emoji;
      document.getElementById('quiz-header-title').textContent = `${this.activeAnimal.name} (${this.activeAnimal.species})`;
      document.getElementById('quiz-header-sub').textContent = 'Your animal friend wants to talk with you!';

      document.getElementById('animal-chat-stage').classList.remove('hidden');
      document.getElementById('active-question-stage').classList.add('hidden');
      document.getElementById('animal-speech-box').textContent = `"${line.text}"`;
      voice.speakClip(line.clipKey, line.text);
    } else {
      document.getElementById('animal-chat-stage').classList.add('hidden');
      document.getElementById('active-question-stage').classList.remove('hidden');
      this.renderCurrentQuestion();
    }

    document.getElementById('modal-quiz').classList.remove('hidden');
  }

  /**
   * Renders the current question (1/10 .. 10/10) and reads the EXACT question aloud!
   */
  renderCurrentQuestion() {
    this.clearAllTimers();
    const qNum = this.currentQuestionIndex + 1;
    const total = this.currentDeck.length;
    const item = this.currentDeck[this.currentQuestionIndex];
    const catMeta = CATEGORIES.find((c) => c.id === this.activeCategory) || CATEGORIES[0];

    document.getElementById('quiz-header-emoji').textContent =
      this.activeAnimal ? this.activeAnimal.emoji : catMeta.emoji;
    document.getElementById('quiz-header-title').textContent =
      `${catMeta.title} • Question ${qNum} / ${total}`;
    document.getElementById('quiz-header-sub').textContent =
      'Listen to the question and tap your answer!';

    const banner = document.getElementById('quiz-question-banner');
    const visualStage = document.getElementById('quiz-visual-stage');
    const choicesGrid = document.getElementById('quiz-choices-grid');
    const dotsWrap = document.getElementById('quiz-progress-dots');

    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('span');
        dot.className = 'q-dot' + (i < this.currentQuestionIndex ? ' done' : i === this.currentQuestionIndex ? ' current' : '');
        dotsWrap.appendChild(dot);
      }
    }

    banner.textContent = item.question;
    visualStage.innerHTML = '';
    visualStage.className = 'hidden';
    choicesGrid.innerHTML = '';

    // Read the EXACT question aloud using its dedicated MP3 clip!
    voice.speakClip(item.clipKey, item.question);

    let answered = false;
    const handleCorrect = (btn, praiseClip = 'praise_safari', praiseText = 'Woohoo! You got it right!') => {
      answered = true;
      btn.classList.add('correct-flash');
      if (this.currentQuestionIndex + 1 < total) {
        this.awardStar(praiseClip, praiseText);
        this.scheduleTimer(() => {
          if (!document.getElementById('modal-quiz').classList.contains('hidden')) {
            this.currentQuestionIndex += 1;
            this.renderCurrentQuestion();
          }
        }, 1850);
      } else {
        this.awardStar('round_complete', 'Hooray! You finished all ten challenges at this spot!');
        this.scheduleTimer(() => {
          document.getElementById('modal-quiz').classList.add('hidden');
        }, 2400);
      }
    };

    const handleWrong = (btn, hintClip = 'hint_safari', hintText = 'Good try! Let’s try another choice!') => {
      btn.classList.add('gentle-shake');
      voice.playGentleHint();
      voice.speakClip(hintClip, hintText, false);
    };

    // -----------------------------------------------------------------
    // 1. RENDER CATEGORY: ABC
    // -----------------------------------------------------------------
    if (item.category === 'abc') {
      visualStage.className = 'word-stage';
      visualStage.innerHTML = `
        <div class="word-huge-emoji">${item.emoji}</div>
        <div id="live-word-pattern" class="word-letters-box">${item.displayPattern}</div>
      `;

      item.choices.forEach((letter) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-card';
        btn.innerHTML = `<span class="choice-visual">${letter}</span>`;
        btn.addEventListener('click', () => {
          if (answered) return;
          if (letter === item.targetLetter) {
            const patEl = document.getElementById('live-word-pattern');
            if (patEl) patEl.textContent = item.word.split('').join(' ');
            handleCorrect(btn, 'praise_abc', 'Yay, spot on! You completed the word like a superstar!');
          } else {
            handleWrong(btn, 'hint_abc', 'So close! Listen to the sound of the word one more time!');
          }
        });
        choicesGrid.appendChild(btn);
      });
      return;
    }

    // -----------------------------------------------------------------
    // 2. RENDER CATEGORY: MATH (Tappable Fruits for Counting, Addition & Subtraction!)
    // -----------------------------------------------------------------
    if (item.category === 'math') {
      visualStage.className = 'fruit-stage';
      let tappedCount = 0;
      const totalFruitsToShow = item.type === 'sub' ? item.a : item.count;

      for (let i = 1; i <= totalFruitsToShow; i++) {
        if (item.type === 'add' && i === item.a + 1) {
          const plusSign = document.createElement('div');
          plusSign.style.fontSize = '2.2rem';
          plusSign.style.fontWeight = '900';
          plusSign.textContent = '+';
          visualStage.appendChild(plusSign);
        }

        const isSharedAway = item.type === 'sub' && i > item.count;
        const fruitEl = document.createElement('button');
        fruitEl.type = 'button';
        fruitEl.className = `tappable-fruit ${isSharedAway ? 'shared-away' : ''}`;
        fruitEl.innerHTML = `<span>${item.fruit}</span>`;

        if (!isSharedAway) {
          fruitEl.addEventListener('click', () => {
            if (!fruitEl.classList.contains('counted')) {
              tappedCount += 1;
              fruitEl.classList.add('counted');
              const badge = document.createElement('span');
              badge.className = 'fruit-count-badge';
              badge.textContent = tappedCount;
              fruitEl.appendChild(badge);
              voice.playNote(tappedCount);
              voice.speakClip(`num_${tappedCount}`, `${NUMBER_WORDS[tappedCount]}.`, false);
            } else {
              voice.playNote(i);
            }
          });
        }

        visualStage.appendChild(fruitEl);
      }

      item.choices.forEach((num) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-card';
        btn.innerHTML = `<span class="choice-visual">${num}</span>`;
        btn.addEventListener('click', () => {
          if (answered) return;
          if (num === item.count) {
            handleCorrect(btn, 'praise_math', 'Awesome counting! That is the exact right number!');
          } else {
            handleWrong(btn, 'hint_math', 'Almost! Try tapping on each fruit first so we can count them together!');
          }
        });
        choicesGrid.appendChild(btn);
      });
      return;
    }

    // -----------------------------------------------------------------
    // 3. RENDER CATEGORY: SHAPE (Pure SVG Geometric Shapes!)
    // -----------------------------------------------------------------
    if (item.category === 'shape') {
      item.choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-card';
        btn.innerHTML = `<div class="shape-svg-wrap">${choice.svg}</div>`;
        btn.addEventListener('click', () => {
          if (answered) return;
          if (choice.id === item.target.id) {
            handleCorrect(btn, 'praise_shape', 'Woohoo! You found the exact right shape!');
          } else {
            handleWrong(btn, 'hint_shape', "Ooh, good try! Let's look closely and pick another shape!");
          }
        });
        choicesGrid.appendChild(btn);
      });
      return;
    }

    // -----------------------------------------------------------------
    // 4. RENDER CATEGORY: SOUNDS & RHYTHM
    // -----------------------------------------------------------------
    if (item.category === 'sounds' && item.soundType) {
      visualStage.className = 'sound-stage';
      const soundBtn = document.createElement('button');
      soundBtn.type = 'button';
      soundBtn.className = 'sound-play-btn';
      soundBtn.textContent = '🔊 Play Mystery Sound!';
      soundBtn.addEventListener('click', () => {
        voice.playQuizSound(item.soundType);
      });
      visualStage.appendChild(soundBtn);

      // Auto-play the musical sound cue cleanly once the voice prompt finishes
      this.scheduleTimer(() => {
        if (!document.getElementById('modal-quiz').classList.contains('hidden')) {
          voice.playQuizSound(item.soundType);
        }
      }, 3100);
    }

    // -----------------------------------------------------------------
    // 5. RENDER CATEGORY: MEMORY & SHADOWS
    // -----------------------------------------------------------------
    if (item.category === 'memory') {
      if (item.mode === 'shadow') {
        visualStage.className = 'shadow-stage';
        visualStage.innerHTML = `<div id="shadow-silhouette" class="shadow-silhouette">${item.shadowEmoji}</div>`;
      } else if (item.mode === 'flash' && item.flashItems) {
        visualStage.className = 'memory-flash-stage';
        const row = document.createElement('div');
        row.className = 'memory-slots-row';
        const slotEls = item.flashItems.map((fi) => {
          const slot = document.createElement('div');
          slot.className = 'memory-slot';
          slot.textContent = fi.emoji;
          row.appendChild(slot);
          return slot;
        });

        const statusBtn = document.createElement('button');
        statusBtn.type = 'button';
        statusBtn.className = 'peek-again-btn';
        statusBtn.textContent = '👀 Remember these 3 pictures...';
        visualStage.append(row, statusBtn);

        const hideMissingSlot = () => {
          const targetSlot = slotEls[item.missingIndex];
          if (targetSlot) {
            targetSlot.textContent = '❓';
            targetSlot.classList.add('hidden-mystery');
          }
          statusBtn.textContent = '👀 Peek Again!';
        };

        this.scheduleTimer(() => {
          if (!answered) hideMissingSlot();
        }, 2800);

        statusBtn.addEventListener('click', () => {
          const targetSlot = slotEls[item.missingIndex];
          if (!targetSlot) return;
          targetSlot.textContent = item.flashItems[item.missingIndex].emoji;
          targetSlot.classList.remove('hidden-mystery');
          statusBtn.textContent = '👀 Look fast!';
          this.scheduleTimer(() => {
            if (!answered) hideMissingSlot();
          }, 1500);
        });
      }
    }

    // -----------------------------------------------------------------
    // 6. CLUE VISUAL STAGE FOR EMOTIONS, HABITS, OPPOSITES & DISCOVERY
    // -----------------------------------------------------------------
    if (['emotions', 'habits', 'opposites', 'discovery'].includes(item.category) && (item.clueEmoji || item.clueWord)) {
      visualStage.className = 'clue-stage';
      if (item.clueEmoji) {
        const em = document.createElement('span');
        em.className = 'clue-big-emoji';
        em.textContent = item.clueEmoji;
        visualStage.appendChild(em);
      }
      if (item.clueWord) {
        const pill = document.createElement('span');
        pill.className = 'clue-word-pill';
        pill.textContent = item.clueWord;
        visualStage.appendChild(pill);
      }
    }

    const PRAISE_BY_CAT = {
      logic: ['praise_logic', 'Super smart thinking! You solved the puzzle!'],
      creativity: ['praise_creativity', 'Amazing creativity! What a wonderful artist you are!'],
      emotions: ['praise_emotions', 'What a kind and thoughtful Little Scout you are! Great answer!'],
      habits: ['praise_habits', 'Awesome job! You know how to stay safe, clean, and healthy!'],
      opposites: ['praise_opposites', 'Woohoo! You know your opposites and words like a champion!'],
      sounds: ['praise_sounds', 'Super ears! You listened carefully and guessed the exact sound!'],
      memory: ['praise_memory', 'Amazing eyes and super memory, Detective Scout!'],
      discovery: ['praise_discovery', 'Blast off, Scientist Scout! You discovered the right answer!']
    };
    const HINT_BY_CAT = {
      logic: ['hint_logic', "Good try! Let's think one more time and pick a different answer!"],
      creativity: ['hint_creativity', "Nice try, Little Artist! Let's imagine carefully and try another choice!"],
      emotions: ['hint_emotions', 'Good try! Think about how a kind friend would feel and pick another choice!'],
      habits: ['hint_habits', 'Almost! Think about what keeps Little Scouts safe and healthy!'],
      opposites: ['hint_opposites', 'So close! Think about the very opposite word and try again!'],
      sounds: ['hint_sounds', 'Tap Play Sound one more time and listen closely with your ears!'],
      memory: ['hint_memory', 'Good guess! Look closely or tap Peek Again to spot the mystery!'],
      discovery: ['hint_discovery', 'Curious try! Think about ocean wonders and space, and pick another!']
    };

    // -----------------------------------------------------------------
    // 7. CHOICE CARDS FOR ALL REMAINING CHOICE-BASED CATEGORIES
    // -----------------------------------------------------------------
    item.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-card';
      btn.innerHTML = `
        <span class="choice-visual">${choice.emoji}</span>
        <span class="choice-sublabel">${choice.label}</span>
      `;
      btn.addEventListener('click', () => {
        if (answered) return;
        if (choice.id === item.correctId) {
          if (item.category === 'memory' && item.mode === 'shadow') {
            document.getElementById('shadow-silhouette')?.classList.add('revealed');
          }
          const [praiseClip, praiseText] = PRAISE_BY_CAT[item.category] || ['praise_safari', 'Woohoo! You got it right!'];
          handleCorrect(btn, praiseClip, praiseText);
        } else {
          const [hintClip, hintText] = HINT_BY_CAT[item.category] || ['hint_safari', "Good try! Let's try another choice!"];
          handleWrong(btn, hintClip, hintText);
        }
      });
      choicesGrid.appendChild(btn);
    });
  }

  // =========================================================================
  // MODAL: 3D SCOUT HATS & MERIT STICKER TENT
  // =========================================================================
  openBadgesModal() {
    this.clearAllTimers();
    voice.stopVoice();

    const hatsGrid = document.getElementById('hats-grid');
    hatsGrid.innerHTML = '';

    SCOUT_HATS.forEach((hat) => {
      const unlocked = this.state.stars >= hat.starsNeeded;
      const equipped = this.state.equippedHat === hat.id;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `choice-card ${equipped ? 'correct-flash' : ''}`;
      card.innerHTML = `
        <span class="choice-visual">${hat.emoji}</span>
        <span style="font-weight:900;">${hat.name}</span>
        <small style="font-weight:800; color:#475569;">
          ${equipped ? '✓ Wearing Now!' : unlocked ? 'Tap to Wear!' : `Unlock at ${hat.starsNeeded} ⭐`}
        </small>
      `;

      card.addEventListener('click', () => {
        if (unlocked) {
          this.state.equippedHat = hat.id;
          this.world.setScoutHat(hat.id);
          this.saveGame();
          voice.playPop();
          voice.speakClip(
            'hat_equipped',
            'Looking good! That new hat fits your Scout character really well.'
          );
          this.openBadgesModal();
        } else {
          voice.playGentleHint();
          voice.speakClip(
            'hat_locked',
            "Keep collecting stars in the games, and you'll unlock this special hat soon!"
          );
        }
      });
      hatsGrid.appendChild(card);
    });

    const stickersGrid = document.getElementById('stickers-grid');
    stickersGrid.innerHTML = '';

    MERIT_STICKERS.forEach((st) => {
      const unlocked = this.state.stars >= st.starsNeeded;
      const div = document.createElement('div');
      div.className = `sticker-card ${unlocked ? '' : 'locked'}`;
      div.innerHTML = `
        <div class="sticker-emoji">${st.emoji}</div>
        <div class="sticker-name">${st.name}</div>
      `;
      stickersGrid.appendChild(div);
    });

    voice.speakClip(
      'welcome_badges',
      "Here's your Scout Sticker Book! Whenever you earn stars, you can try on cool new hats right here."
    );
    document.getElementById('modal-badges').classList.remove('hidden');
  }

  updateScoutMovement(dt) {
    const kbForward =
      (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
      (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
    const kbRight =
      (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
      (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0);

    const inputForward = this.analog.y + kbForward;
    const inputRight = this.analog.x + kbRight;
    const inputMag = Math.min(1, Math.hypot(inputForward, inputRight));

    // Camera-relative horizontal movement axes
    const fwdX = Math.sin(this.camYaw);
    const fwdZ = Math.cos(this.camYaw);
    const rightX = -Math.cos(this.camYaw);
    const rightZ = Math.sin(this.camYaw);

    let dirX = fwdX * inputForward + rightX * inputRight;
    let dirZ = fwdZ * inputForward + rightZ * inputRight;
    const rawLen = Math.hypot(dirX, dirZ);
    const isMoving = inputMag > 0.05 && rawLen > 0.01;

    if (isMoving) {
      this.celebrateTimer = 0;
      dirX /= rawLen;
      dirZ /= rawLen;

      // Scale smoothly from gentle analog walk to energetic run
      const maxForStick = 3.2 + inputMag * 4.2;
      this.moveSpeed = Math.min(maxForStick, Math.max(3.2, (this.moveSpeed || 4.8) + 3.4 * dt));
      const targetVX = dirX * this.moveSpeed;
      const targetVZ = dirZ * this.moveSpeed;
      const accelBlend = 1 - Math.exp(-10 * dt);
      this.velX += (targetVX - this.velX) * accelBlend;
      this.velZ += (targetVZ - this.velZ) * accelBlend;

      // Smooth shortest-arc character turn toward movement direction
      const targetRotY = Math.atan2(dirX, dirZ);
      const diff = Math.atan2(Math.sin(targetRotY - this.scoutRotY), Math.cos(targetRotY - this.scoutRotY));
      this.scoutRotY += diff * (1 - Math.exp(-12 * dt));

      voice.playStep();
    } else {
      const decelBlend = 1 - Math.exp(-14 * dt);
      this.velX *= 1 - decelBlend;
      this.velZ *= 1 - decelBlend;
      this.moveSpeed = Math.max(0, (this.moveSpeed || 0) - 18 * dt);
    }

    if (this.manualCamCooldown > 0) this.manualCamCooldown -= dt;
    if (isMoving && !this.isDraggingCam && this.manualCamCooldown <= 0 && inputForward >= -0.35) {
      const camDiff = Math.atan2(Math.sin(this.scoutRotY - this.camYaw), Math.cos(this.scoutRotY - this.camYaw));
      this.camYaw += camDiff * (1 - Math.exp(-3.4 * dt));
    }

    const currentSpeed = Math.hypot(this.velX, this.velZ);
    if (currentSpeed > 0.02) {
      // Slide cleanly along island edges, bridges & solid props
      const nx = this.scoutPos.x + this.velX * dt;
      const nz = this.scoutPos.z + this.velZ * dt;
      if (this.world.isWalkable(nx, this.scoutPos.z) && !this.world.isBlockedByCollider(nx, this.scoutPos.z)) {
        this.scoutPos.x = nx;
      }
      if (this.world.isWalkable(this.scoutPos.x, nz) && !this.world.isBlockedByCollider(this.scoutPos.x, nz)) {
        this.scoutPos.z = nz;
      }
    }

    // Jump & landing squash-and-stretch physics
    const wasAirborne = this.jumpY > 0.01;
    if (this.jumpVel !== 0 || this.jumpY > 0) {
      this.jumpY += this.jumpVel * dt;
      this.jumpVel -= 20 * dt;
      if (this.jumpY <= 0) {
        this.jumpY = 0;
        this.jumpVel = 0;
        if (wasAirborne && this.world.scoutVisual) {
          this.world.scoutVisual.scale.set(0.28 * 1.18, 0.28 * 0.82, 0.28 * 1.18);
          this.world.spawnParticles(this.scoutPos.x, 0.15, this.scoutPos.z, 0xe2e8f0, 6);
        }
      }
    }
    this.scoutPos.y = this.jumpY;

    if (this.world.scoutVisual) {
      this.world.scoutVisual.scale.lerp(new THREE.Vector3(0.28, 0.28, 0.28), Math.min(1, dt * 11));
    }

    // Choose character animation from actual smoothed speed
    if (this.celebrateTimer > 0) {
      this.celebrateTimer -= dt;
    } else if (this.jumpY > 0.15) {
      this.world.playScoutAnim('jump');
    } else if (isMoving || currentSpeed > 0.6) {
      this.world.playScoutAnim(currentSpeed > 6.2 ? 'run' : 'walk');
    } else {
      this.world.playScoutAnim('idle');
    }

    if (this.world.scoutGroup) {
      this.world.scoutGroup.position.copy(this.scoutPos);
      this.world.scoutGroup.rotation.y = this.scoutRotY;
    }

    // Smooth 3rd-Person Behind-the-Back Camera + 100% Centric Jump Framing
    const camDist = 5.0;
    const camHeight = 1.75 + Math.sin(this.camPitch) * 2.3 + this.jumpY;
    const horizDist = Math.cos(this.camPitch) * camDist;

    const targetCamX = this.scoutPos.x - Math.sin(this.camYaw) * horizDist;
    const targetCamZ = this.scoutPos.z - Math.cos(this.camYaw) * horizDist;
    const desiredLookX = this.scoutPos.x;
    const desiredLookY = 0.85 + this.jumpY;
    const desiredLookZ = this.scoutPos.z;

    if (!this.camInitialized) {
      this.camera.position.set(targetCamX, camHeight, targetCamZ);
      this.camLookTarget.set(desiredLookX, desiredLookY, desiredLookZ);
      this.camInitialized = true;
    } else {
      const xzBlend = 1 - Math.exp(-10 * dt);
      const yBlend = 1 - Math.exp(-16 * dt);
      this.camera.position.x += (targetCamX - this.camera.position.x) * xzBlend;
      this.camera.position.z += (targetCamZ - this.camera.position.z) * xzBlend;
      this.camera.position.y += (camHeight - this.camera.position.y) * yBlend;

      this.camLookTarget.x += (desiredLookX - this.camLookTarget.x) * xzBlend;
      this.camLookTarget.z += (desiredLookZ - this.camLookTarget.z) * xzBlend;
      this.camLookTarget.y += (desiredLookY - this.camLookTarget.y) * yBlend;
    }
    this.camera.lookAt(this.camLookTarget);

    return isMoving;
  }

  checkNumberStonesAndProximity(dt) {
    const toyEvents = this.world.checkWorldToys(this.scoutPos.x, this.scoutPos.z, dt, this.jumpY, this.jumpVel);
    for (const ev of toyEvents) {
      if (ev.type === 'stone') {
        const word = NUMBER_WORDS[ev.num] || '';
        voice.playNote(ev.num);
        voice.speakClip(`num_${ev.num}`, `${ev.num}! ${word}.`, false);
      } else if (ev.type === 'rainbow') {
        voice.playRainbowNote(ev.index);
      } else if (ev.type === 'bounce') {
        this.jumpVel = 11.8;
        this.jumpY = Math.max(this.jumpY, 0.35);
        voice.playBoing();
      } else if (ev.type === 'coin') {
        this.state.stars += 1;
        this.saveGame();
        this.updateHUD();
        voice.playCoin();
        this.world.triggerPetCheer();
      }
    }

    const closest = this.world.getNearestInteractable(this.scoutPos.x, this.scoutPos.z);
    this.nearbyTarget = closest;
    const playBtn = document.getElementById('btn-action');
    const nearbyBadge = document.getElementById('nearby-badge');

    if (closest) {
      playBtn.classList.remove('hidden');
      nearbyBadge.classList.remove('hidden');
      document.getElementById('disc-icon').textContent = closest.emoji;
      document.getElementById('disc-title').textContent = closest.title;
      const verb = closest.zone === 'safari' ? 'Talk' : closest.zone === 'chest' ? 'Open' : 'Play';
      document.getElementById('btn-action-label').textContent = verb;
    } else {
      playBtn.classList.add('hidden');
      nearbyBadge.classList.add('hidden');
    }
  }

  updateHUD() {
    document.getElementById('hud-stars').textContent = this.state.stars;

    const { x, z } = this.scoutPos;
    let zoneTitle = '🏕️ Scout Camp Hub';
    if (Math.hypot(x + 65, z + 45) < 26) {
      zoneTitle = '🦕 Dino Discovery Island';
    } else if (Math.hypot(x - 65, z + 45) < 25) {
      zoneTitle = '💎 Treasure Island';
    } else if (Math.hypot(x, z - 74) < 23) {
      zoneTitle = '🦀 Coral Beach Cove';
    } else if (z > 20 && x < 0) {
      zoneTitle = '🎨 Creativity & Music Lab';
    } else if (z > 20 && x >= 0) {
      zoneTitle = '⭐ Shape Geometry Park';
    } else if (x < -10 && z < 26) {
      zoneTitle = '🦁 Safari Meadow';
    } else if (x > 12 && z < 0) {
      zoneTitle = '🔢 Math Farm & Orchard';
    } else if (x > 12 && z >= 0) {
      zoneTitle = '🔤 ABC Word Market';
    }
    document.getElementById('hud-zone-title').textContent = zoneTitle;
  }

  animate(now) {
    requestAnimationFrame(this.animate);
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const elapsed = now / 1000;

    const isMoving = this.updateScoutMovement(dt);
    this.world.update(dt, elapsed, this.scoutPos, this.scoutRotY, isMoving, this.nearbyTarget);
    this.checkNumberStonesAndProximity(dt);

    if (Math.floor(now / 250) !== Math.floor((now - dt * 1000) / 250)) {
      this.updateHUD();
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new ScoutIslandGame();
});
