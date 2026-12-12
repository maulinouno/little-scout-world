// Single-Channel Expressive Neural Voice Player + Musical Xylophone & Toy SFX
// Guarantees ZERO voice overlap and immediate stop on Close or Repeat!

class KidVoiceAndSound {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    // Single reusable HTMLAudioElement so two voice clips can NEVER play at the same time
    this.audioPlayer = new Audio();
    this.audioPlayer.preload = 'auto';
    this.audioPlayer.volume = 1.0;
    this.isSpeaking = false;
    this.audioPlayer.onended = () => {
      this.isSpeaking = false;
    };
    this.audioPlayer.onerror = () => {
      this.isSpeaking = false;
    };
    this.playToken = 0;

    this.lastClipKey = null;
    this.lastSpokenText = '';
    this.lastStepTime = 0;

    this.scaleNotes = [
      261.63, // 1: C4
      293.66, // 2: D4
      329.63, // 3: E4
      349.23, // 4: F4
      392.00, // 5: G4
      440.00, // 6: A4
      493.88, // 7: B4
      523.25, // 8: C5
      587.33, // 9: D5
      659.25  // 10: E5
    ];

    // Cheerful Pentatonic scale for Creativity Studio Rainbow Floor Pads
    this.rainbowNotes = [
      261.63, // Red - C4
      293.66, // Orange - D4
      329.63, // Yellow - E4
      392.00, // Green - G4
      440.00, // Blue - A4
      523.25  // Purple - C5
    ];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * Immediately halts any playing or loading voice clip so old voices never speak again
   */
  stopVoice() {
    this.playToken += 1;
    this.isSpeaking = false;
    try {
      this.audioPlayer.pause();
      this.audioPlayer.currentTime = 0;
      this.audioPlayer.removeAttribute('src');
      this.audioPlayer.load();
    } catch (e) {
      // Ignore audio reset errors
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    this.stopVoice();
    if (this.enabled) {
      this.init();
      this.playPop();
    }
    return this.enabled;
  }

  /**
   * Stops any previous audio immediately and plays the new expressive MP3 clip from the start
   */
  speakClip(clipKey, fallbackText = '', rememberForRepeat = true) {
    // Always stop previous voice first!
    this.stopVoice();

    if (rememberForRepeat && clipKey) {
      this.lastClipKey = clipKey;
      this.lastSpokenText = fallbackText;
    }

    if (!this.enabled) return;

    const token = this.playToken;

    if (clipKey) {
      this.isSpeaking = true;
      this.audioPlayer.src = `/voices/${clipKey}.mp3?v=4`;
      const playPromise = this.audioPlayer.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          this.isSpeaking = false;
          // Only fallback if no newer clip or stopVoice() was called since
          if (this.playToken === token && fallbackText) {
            this.speakFallback(fallbackText);
          }
        });
      }
    } else if (fallbackText) {
      this.speakFallback(fallbackText);
    }
  }

  speakFallback(text) {
    if (!this.enabled || !('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.96;
      utter.pitch = 1.02;

      const voices = window.speechSynthesis.getVoices();
      const naturalVoice =
        voices.find((v) => v.lang.startsWith('en') && /Emma|Ava|Ana|Maisie|Natural|Neural/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (naturalVoice) {
        utter.voice = naturalVoice;
      }
      window.speechSynthesis.speak(utter);
    } catch (e) {
      // Ignore TTS error
    }
  }

  repeatLastSpeech() {
    if (this.lastClipKey) {
      this.speakClip(this.lastClipKey, this.lastSpokenText, false);
    }
  }

  playTone(freq, type = 'sine', duration = 0.16, gainVal = 0.15, slideFreq = null, delayMs = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const startOffset = delayMs / 1000;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideFreq, now + duration);
    }

    const effectiveGain = gainVal * (this.isSpeaking ? 0.5 : 1.0);
    gain.gain.setValueAtTime(effectiveGain, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playNote(numberIndex) {
    const idx = Math.max(0, Math.min(this.scaleNotes.length - 1, numberIndex - 1));
    this.playTone(this.scaleNotes[idx], 'triangle', 0.25, 0.18);
  }

  playRainbowNote(idx) {
    const note = this.rainbowNotes[Math.abs(idx) % this.rainbowNotes.length];
    this.playTone(note, 'sine', 0.35, 0.2);
    this.playTone(note * 1.5, 'triangle', 0.22, 0.08, null, 30);
  }

  playBoing() {
    this.playTone(180, 'sine', 0.16, 0.2, 620, 0);
    this.playTone(360, 'triangle', 0.22, 0.16, 760, 120);
  }

  playCoin() {
    this.playTone(880, 'sine', 0.12, 0.18, null, 0);
    this.playTone(1318.51, 'triangle', 0.24, 0.18, null, 75);
  }

  playChestFanfare() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, i) => {
      this.playTone(freq, 'triangle', 0.36, 0.12, null, i * 85);
    });
  }

  playJump() {
    this.playTone(240, 'sine', 0.22, 0.16, 560);
  }

  playPop() {
    this.playTone(520, 'sine', 0.08, 0.14, 780);
  }

  playStep() {
    if (!this.enabled) return;
    const now = performance.now();
    if (now - this.lastStepTime < 340) return;
    this.lastStepTime = now;
    this.playTone(140 + Math.random() * 30, 'triangle', 0.05, 0.05, 90);
  }

  playStarFanfare() {
    this.playTone(523.25, 'triangle', 0.12, 0.11, null, 0);
    this.playTone(659.25, 'triangle', 0.12, 0.11, null, 110);
    this.playTone(783.99, 'triangle', 0.14, 0.12, null, 220);
    this.playTone(1046.50, 'sine', 0.36, 0.13, null, 340);
  }

  playGentleHint() {
    this.playTone(349.23, 'sine', 0.14, 0.12, 293.66);
  }

  /**
   * Plays interactive musical cues for the Sounds & Rhythm category!
   */
  playQuizSound(soundType) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const wasSpeaking = this.isSpeaking;
    this.isSpeaking = false; // ensure listening cues ring loud & clear!
    try {
      if (soundType === 'high_note') {
        this.playTone(1046.5, 'sine', 0.42, 0.24, null, 0);
        this.playTone(1318.51, 'triangle', 0.42, 0.16, null, 180);
      } else if (soundType === 'low_note') {
        this.playTone(130.81, 'triangle', 0.55, 0.28, 110, 0);
        this.playTone(98.0, 'sine', 0.5, 0.22, null, 200);
      } else if (soundType === 'fast_beat') {
        for (let i = 0; i < 6; i++) {
          this.playTone(i % 2 === 0 ? 330 : 440, 'triangle', 0.09, 0.2, null, i * 110);
        }
      } else if (soundType === 'slow_beat') {
        for (let i = 0; i < 3; i++) {
          this.playTone(261.63, 'triangle', 0.26, 0.22, null, i * 420);
        }
      } else if (soundType === 'up_scale') {
        [261.63, 293.66, 329.63, 392.0, 523.25].forEach((f, i) => {
          this.playTone(f, 'triangle', 0.2, 0.22, null, i * 140);
        });
      } else if (soundType === 'down_scale') {
        [523.25, 392.0, 329.63, 293.66, 261.63].forEach((f, i) => {
          this.playTone(f, 'triangle', 0.2, 0.22, null, i * 140);
        });
      }
    } finally {
      this.isSpeaking = wasSpeaking;
    }
  }
}

export const voice = new KidVoiceAndSound();
