(() => {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const canvasContainer = document.getElementById('canvas-container');
  const ctx = canvas.getContext('2d');
  const W = 960;
  const H = 600;
  let logicalW = W;
  let logicalH = H;
  let renderScale = 1;

  // HUD & Overlays
  const hudStage = document.getElementById('hud-stage');
  const hudDocs = document.getElementById('hud-docs');
  const hudTime = document.getElementById('hud-time');
  const barAlert = document.getElementById('bar-alert');

  const overlays = {
    title: document.getElementById('overlay-title'),
    story: document.getElementById('overlay-story'),
    doc: document.getElementById('overlay-doc'),
    clear: document.getElementById('overlay-clear'),
    gameover: document.getElementById('overlay-gameover'),
    victory: document.getElementById('overlay-victory'),
    pause: document.getElementById('overlay-pause'),
  };

  const docTitle = document.getElementById('doc-title');
  const docBody = document.getElementById('doc-body');
  const docReaction = document.getElementById('doc-reaction');
  const docComment = document.getElementById('doc-comment');
  const btnDocClose = document.getElementById('btn-doc-close');

  const storyText = document.getElementById('story-text');
  const btnStoryNext = document.getElementById('btn-story-next');
  const btnStorySkip = document.getElementById('btn-story-skip');
  const clearTitle = document.getElementById('clear-title');
  const clearStats = document.getElementById('clear-stats');
  const gameoverReason = document.getElementById('gameover-reason');
  const victoryStats = document.getElementById('victory-stats');
  const btnSound = document.getElementById('btn-sound');

  // Audio Engine (Web Audio API) - Score: National Anthem of the USSR (SIMPLE)
  const SOVIET_ANTHEM_RH = [
    [70, 3.0], [null, 0.5], [70, 0.5],
    [75, 1.0], [70, 0.75], [72, 0.25], [74, 1.0], [67, 0.5], [67, 0.5],
    [72, 1.0], [70, 0.75], [68, 0.25], [70, 1.0], [63, 0.5], [63, 0.5],
    [65, 1.0], [65, 0.75], [67, 0.25], [68, 1.0], [68, 0.75], [70, 0.25],
    [72, 1.0], [74, 1.0], [75, 1.5], [70, 0.5],
    [79, 1.0], [77, 0.75], [75, 0.25], [77, 1.0], [74, 0.5], [70, 0.5],
    [75, 1.0], [74, 0.75], [72, 0.25], [74, 1.0], [67, 0.5], [67, 0.5],
    [72, 1.0], [70, 0.75], [68, 0.25], [70, 1.0], [63, 0.75], [63, 0.25],
    [75, 1.0], [74, 0.75], [72, 0.25], [70, 1.0], [null, 1.0],
    [79, 2.0], [77, 0.5], [75, 0.5], [74, 0.5], [75, 0.5],
    [77, 1.5], [70, 0.5], [70, 0.5], [72, 0.5], [74, 0.5], [75, 0.5],
    [75, 2.0], [74, 0.5], [72, 0.5], [71, 0.5], [72, 0.5],
    [74, 1.5], [67, 0.5], [67, 0.5], [69, 0.5], [71, 0.5], [72, 0.5],
    [75, 1.0], [74, 0.75], [75, 0.25], [77, 1.0], [74, 0.75], [75, 0.25],
    [77, 1.0], [74, 0.5], [75, 0.5], [77, 1 / 3], [77, 1 / 3], [77, 1 / 3], [77, 1 / 3], [77, 1 / 3], [77, 1 / 3],
    [79, 2.0], [77, 0.5], [75, 0.5], [74, 0.5], [75, 0.5],
    [77, 1.5], [70, 0.5], [75, 2.0],
    [79, 2.0], [77, 0.5], [75, 0.5], [74, 0.5], [75, 0.5],
    [77, 1.5], [70, 0.5], [75, 2.0],
    [75, 1.0], [70, 0.75], [72, 0.25], [74, 1.0], [67, 0.5], [67, 0.5],
    [72, 1.0], [70, 0.75], [68, 0.25], [70, 1.0], [63, 0.5], [63, 0.5],
    [65, 1.0], [65, 0.75], [67, 0.25], [68, 1.0], [68, 0.75], [70, 0.25],
    [72, 1.0], [74, 1.0], [75, 1.5], [70, 0.5],
    [79, 1.0], [77, 0.75], [75, 0.25], [77, 1.0], [74, 0.5], [70, 0.5],
    [75, 1.0], [74, 0.75], [72, 0.25], [74, 1.0], [67, 0.5], [67, 0.5],
    [72, 1.0], [70, 0.75], [68, 0.25], [70, 1.0], [63, 0.75], [63, 0.25],
    [75, 1.0], [74, 0.75], [72, 0.25], [70, 1.0], [null, 1.0],
    [79, 2.0], [77, 0.5], [75, 0.5], [74, 0.5], [75, 0.5],
    [77, 1.5], [70, 0.5], [70, 0.5], [72, 0.5], [74, 0.5], [75, 0.5],
    [75, 2.0], [74, 0.5], [72, 0.5], [71, 0.5], [72, 0.5],
    [74, 1.5], [67, 0.5], [67, 0.5], [69, 0.5], [71, 0.5], [72, 0.5],
    [75, 1.0], [74, 0.75], [75, 0.25], [77, 1.0], [74, 0.75], [75, 0.25],
    [77, 1.0], [74, 0.5], [75, 0.5], [77, 1 / 3], [77, 1 / 3], [77, 1 / 3], [77, 1 / 3], [77, 1 / 3], [77, 1 / 3],
    [79, 2.0], [77, 0.5], [75, 0.5], [74, 0.5], [75, 0.5],
    [77, 1.5], [70, 0.5], [75, 2.0],
    [79, 2.0], [77, 0.5], [75, 0.5], [74, 0.5], [75, 0.5],
    [77, 1.5], [70, 0.5], [75, 2.0],
    [79, 1.0], [77, 1.0], [75, 1.0], [74, 0.75], [75, 0.25],
    [[70, 77], 2.0], [[75, 79], 1.0], [[77, 80], 1.0],
    [[75, 82], 5.0],
  ];

  const SOVIET_ANTHEM_LH = [
    [51, 4.0],
    [51, 1.0], [51, 2.0], [51, 1.0],
    [56, 1.0], [56, 2.0], [56, 1.0],
    [53, 1.0], [53, 2.0], [53, 1.0],
    [48, 1.0], [48, 0.5], [46, 0.5], [43, 0.5], [55, 0.5], [53, 0.5], [51, 0.5],
    [46, 1.0], [51, 1.0], [55, 1.5], [53, 0.5],
    [48, 1.0], [50, 1.0], [51, 1.5], [50, 0.5],
    [51, 1.0], [51, 1.0], [51, 2.0],
    [51, 2.0], [55, 0.5], [53, 0.5], [51, 0.5], [50, 0.5],
    [48, 0.5], [47, 0.5], [48, 0.5], [50, 0.5], [51, 1.0], [53, 1.0],
    [46, 1.0], [46, 0.5], [53, 0.5], [46, 1.0], [46, 0.5], [44, 0.5],
    [43, 0.5], [41, 0.5], [43, 0.5], [46, 0.5], [48, 2.0],
    [43, 0.5], [43, 0.5], [44, 0.5], [46, 0.5], [48, 1.0], [50, 0.5], [43, 0.5],
    [48, 1.5], [50, 0.5], [51, 0.5], [55, 1.5],
    [50, 1.5], [46, 0.5], [53, 0.5], [51, 0.5], [50, 0.5], [48, 0.5],
    [46, 1.5], [43, 0.25], [44, 0.25], [46, 1.0], [51, 1.0],
    [48, 0.5], [47, 0.5], [48, 0.5], [50, 0.5], [51, 0.5], [50, 0.5], [48, 0.5], [46, 0.5],
    [51, 1.5], [43, 0.25], [44, 0.25], [46, 2.0],
    [48, 1.0], [43, 0.5], [44, 0.5], [51, 1.0], [50, 1.0],
    [51, 1.0], [51, 2.0], [51, 1.0],
    [56, 1.0], [56, 2.0], [56, 1.0],
    [53, 1.0], [53, 2.0], [53, 1.0],
    [48, 1.0], [48, 0.5], [46, 0.5], [43, 0.5], [55, 0.5], [53, 0.5], [51, 0.5],
    [46, 1.0], [51, 1.0], [55, 1.5], [53, 0.5],
    [48, 1.0], [50, 1.0], [51, 1.5], [50, 0.5],
    [51, 1.0], [51, 1.0], [51, 2.0],
    [51, 2.0], [55, 0.5], [53, 0.5], [51, 0.5], [50, 0.5],
    [48, 0.5], [47, 0.5], [48, 0.5], [50, 0.5], [51, 1.0], [53, 1.0],
    [46, 1.0], [46, 0.5], [53, 0.5], [46, 1.0], [46, 0.5], [44, 0.5],
    [43, 0.5], [41, 0.5], [43, 0.5], [46, 0.5], [48, 2.0],
    [43, 0.5], [43, 0.5], [44, 0.5], [46, 0.5], [48, 1.0], [50, 0.5], [43, 0.5],
    [48, 1.5], [50, 0.5], [51, 0.5], [55, 1.5],
    [50, 1.5], [46, 0.5], [53, 0.5], [51, 0.5], [50, 0.5], [48, 0.5],
    [46, 1.5], [43, 0.25], [44, 0.25], [46, 1.0], [51, 1.0],
    [48, 0.5], [47, 0.5], [48, 0.5], [50, 0.5], [51, 0.5], [50, 0.5], [48, 0.5], [46, 0.5],
    [51, 1.5], [43, 0.25], [44, 0.25], [46, 2.0],
    [51, 1.5], [43, 0.25], [44, 0.25], [46, 2.0],
    [55, 1.0], [53, 1.0], [51, 2.0],
    [46, 2.0], [46, 1.0], [48, 1.0],
    [[39, 51], 5.0],
  ];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgmBus = null;
      this.bgmOscs = [];
    }
    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => { });
      }
    }
    stopBgm() {
      for (const osc of this.bgmOscs) {
        try { osc.stop(); } catch (_) { }
        try { osc.disconnect(); } catch (_) { }
      }
      this.bgmOscs = [];
      if (this.bgmBus) {
        try { this.bgmBus.disconnect(); } catch (_) { }
        this.bgmBus = null;
      }
    }
    scheduleTrack(notes, startTime, secPerBeat, dest, { wave, gainLevel, gateRatio }) {
      let t = startTime;
      for (const [pitchOrChord, beats] of notes) {
        const total = beats * secPerBeat;
        if (pitchOrChord !== null) {
          const pitches = Array.isArray(pitchOrChord) ? pitchOrChord : [pitchOrChord];
          const gate = Math.max(0.05, total * gateRatio);
          const perVoiceGain = gainLevel / pitches.length;

          const noteGain = this.ctx.createGain();
          noteGain.gain.setValueAtTime(0.0001, t);
          noteGain.gain.linearRampToValueAtTime(perVoiceGain, t + 0.035);
          noteGain.gain.setValueAtTime(perVoiceGain * 0.85, t + Math.max(0.04, gate - 0.05));
          noteGain.gain.exponentialRampToValueAtTime(0.0001, t + gate);
          noteGain.connect(dest);

          for (const midi of pitches) {
            const freq = 440 * Math.pow(2, (midi - 69) / 12);
            const osc = this.ctx.createOscillator();
            osc.type = wave;
            osc.frequency.setValueAtTime(freq, t);
            osc.connect(noteGain);
            osc.start(t);
            osc.stop(t + gate + 0.02);
            this.bgmOscs.push(osc);
          }
        }
        t += total;
      }
    }
    playSovietAnthem(delaySec = 0.35) {
      this.init();
      this.stopBgm();
      if (this.muted || !this.ctx) return;

      const bus = this.ctx.createGain();
      bus.gain.setValueAtTime(1.0, this.ctx.currentTime);
      bus.connect(this.ctx.destination);
      this.bgmBus = bus;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1750, this.ctx.currentTime);
      filter.connect(bus);

      const secPerBeat = 60 / 76;
      const startTime = this.ctx.currentTime + delaySec;

      this.scheduleTrack(SOVIET_ANTHEM_RH, startTime, secPerBeat, filter, {
        wave: 'sawtooth',
        gainLevel: 0.11,
        gateRatio: 0.92,
      });
      this.scheduleTrack(SOVIET_ANTHEM_LH, startTime, secPerBeat, filter, {
        wave: 'triangle',
        gainLevel: 0.12,
        gateRatio: 0.90,
      });
    }
    play(freq, duration, type = 'sine', vol = 0.12, slideTo = null) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }
    pickup() {
      this.play(520, 0.12, 'triangle', 0.14);
      setTimeout(() => this.play(780, 0.18, 'triangle', 0.14), 80);
    }
    decoy() {
      this.play(320, 0.08, 'square', 0.08, 160);
    }
    alert() {
      this.play(640, 0.16, 'sawtooth', 0.12, 480);
    }
    caught() {
      this.play(260, 0.35, 'sawtooth', 0.18, 90);
    }
    potato() {
      this.play(300, 0.15, 'sine', 0.14, 180);
      setTimeout(() => this.play(190, 0.24, 'sine', 0.12, 110), 120);
    }
    clear() {
      this.play(440, 0.12, 'triangle', 0.14);
      setTimeout(() => this.play(554, 0.12, 'triangle', 0.14), 100);
      setTimeout(() => this.play(659, 0.25, 'triangle', 0.16), 200);
    }
  }
  const sfx = new SoundEngine();

  // Stage Definitions
  const STAGES = [
    {
      name: 'STAGE 1: ヴォルクタ収容所・中庭',
      playerStart: { x: 70, y: 520 },
      exit: { x: 870, y: 40, w: 60, h: 50 },
      decoys: 3,
      obstacles: [
        { x: 0, y: 0, w: 960, h: 16, type: 'wall' },
        { x: 0, y: 584, w: 960, h: 16, type: 'wall' },
        { x: 0, y: 0, w: 16, h: 600, type: 'wall' },
        { x: 944, y: 0, w: 16, h: 600, type: 'wall' },
        { x: 180, y: 390, w: 130, h: 90, type: 'barrack' },
        { x: 180, y: 140, w: 130, h: 90, type: 'barrack' },
        { x: 430, y: 260, w: 100, h: 80, type: 'crate' },
        { x: 640, y: 400, w: 130, h: 90, type: 'barrack' },
        { x: 640, y: 120, w: 110, h: 80, type: 'crate' },
        { x: 350, y: 460, w: 70, h: 60, type: 'bush' },
        { x: 520, y: 100, w: 75, h: 65, type: 'bush' },
      ],
      docs: [
        {
          x: 245,
          y: 90,
          title: '指令書1 // 1943年 冬',
          body: '「ドンバス炭田の喪失に伴い、ヴォルクタ第4炭鉱の採掘ノルマを倍増せよ。」',
          comment: '……死ぬまで石炭を掘らさせる気か……？',
        },
        {
          x: 705,
          y: 530,
          title: '指令書2',
          body: '「脱走者発生。ただちに捕捉せよ。またツンドラ補給路に軍用トラックが到着したので速やかに物資を受け取るように。」',
          comment: '……この陸の孤島ヴォルクタから出るには、軍用車を奪うしかないか……。',
        },
      ],
      potatoes: [
        { x: 140, y: 450 },
        { x: 365, y: 310 },
        { x: 540, y: 350 },
        { x: 760, y: 270 },
      ],
      guards: [
        {
          waypoints: [{ x: 370, y: 120 }, { x: 370, y: 400 }],
          speed: 78, range: 175, fov: Math.PI * 0.44,
        },
        {
          waypoints: [{ x: 570, y: 490 }, { x: 570, y: 210 }, { x: 820, y: 210 }],
          speed: 84, range: 180, fov: Math.PI * 0.44,
        },
        {
          waypoints: [{ x: 840, y: 480 }, { x: 840, y: 140 }],
          speed: 82, range: 185, fov: Math.PI * 0.42,
        },
      ],
      searchlights: [],
    },
    {
      name: 'STAGE 2: 検問所とサーチライト',
      playerStart: { x: 65, y: 300 },
      exit: { x: 875, y: 270, w: 60, h: 60 },
      decoys: 4,
      obstacles: [
        { x: 0, y: 0, w: 960, h: 16, type: 'wall' },
        { x: 0, y: 584, w: 960, h: 16, type: 'wall' },
        { x: 0, y: 0, w: 16, h: 600, type: 'wall' },
        { x: 944, y: 0, w: 16, h: 600, type: 'wall' },
        { x: 170, y: 90, w: 90, h: 130, type: 'barrack' },
        { x: 170, y: 380, w: 90, h: 130, type: 'barrack' },
        { x: 380, y: 240, w: 90, h: 120, type: 'crate' },
        { x: 560, y: 90, w: 110, h: 85, type: 'barrack' },
        { x: 560, y: 425, w: 110, h: 85, type: 'barrack' },
        { x: 750, y: 180, w: 65, h: 75, type: 'crate' },
        { x: 750, y: 350, w: 65, h: 75, type: 'crate' },
        { x: 300, y: 130, w: 70, h: 65, type: 'bush' },
        { x: 300, y: 410, w: 70, h: 65, type: 'bush' },
        { x: 670, y: 270, w: 65, h: 65, type: 'bush' },
      ],
      docs: [
        { x: 215, y: 545 },
        { x: 425, y: 80 },
        { x: 615, y: 300 },
      ],
      potatoes: [
        { x: 140, y: 295 },
        { x: 315, y: 260 },
        { x: 495, y: 420 },
        { x: 690, y: 190 },
        { x: 785, y: 450 },
      ],
      guards: [
        {
          waypoints: [{ x: 320, y: 70 }, { x: 320, y: 520 }],
          speed: 88, range: 185, fov: Math.PI * 0.45,
        },
        {
          waypoints: [{ x: 515, y: 520 }, { x: 515, y: 100 }],
          speed: 90, range: 185, fov: Math.PI * 0.45,
        },
        {
          waypoints: [{ x: 700, y: 95 }, { x: 860, y: 95 }, { x: 860, y: 210 }],
          speed: 92, range: 190, fov: Math.PI * 0.44,
        },
        {
          waypoints: [{ x: 700, y: 510 }, { x: 860, y: 510 }, { x: 860, y: 390 }],
          speed: 92, range: 190, fov: Math.PI * 0.44,
        },
      ],
      searchlights: [
        { x: 425, y: 300, radius: 135, baseAngle: 0, sweep: Math.PI * 0.65, speed: 0.9 },
        { x: 780, y: 300, radius: 120, baseAngle: Math.PI, sweep: Math.PI * 0.55, speed: 1.1 },
      ],
    },
    {
      name: 'STAGE 3: 国境突破ライン',
      playerStart: { x: 70, y: 530 },
      exit: { x: 450, y: 24, w: 70, h: 44 },
      decoys: 4,
      obstacles: [
        { x: 0, y: 0, w: 960, h: 16, type: 'wall' },
        { x: 0, y: 584, w: 960, h: 16, type: 'wall' },
        { x: 0, y: 0, w: 16, h: 600, type: 'wall' },
        { x: 944, y: 0, w: 16, h: 600, type: 'wall' },
        { x: 140, y: 420, w: 120, h: 70, type: 'crate' },
        { x: 140, y: 150, w: 110, h: 100, type: 'barrack' },
        { x: 330, y: 290, w: 110, h: 80, type: 'barrack' },
        { x: 520, y: 290, w: 110, h: 80, type: 'barrack' },
        { x: 710, y: 150, w: 110, h: 100, type: 'barrack' },
        { x: 700, y: 420, w: 120, h: 70, type: 'crate' },
        { x: 420, y: 130, w: 120, h: 50, type: 'crate' },
        { x: 280, y: 450, w: 70, h: 60, type: 'bush' },
        { x: 610, y: 450, w: 70, h: 60, type: 'bush' },
        { x: 270, y: 120, w: 65, h: 60, type: 'bush' },
        { x: 625, y: 120, w: 65, h: 60, type: 'bush' },
      ],
      docs: [
        { x: 90, y: 80 },
        { x: 870, y: 525 },
        { x: 870, y: 80 },
      ],
      potatoes: [
        { x: 110, y: 370 },
        { x: 310, y: 230 },
        { x: 480, y: 445 },
        { x: 660, y: 310 },
        { x: 790, y: 270 },
      ],
      guards: [
        {
          waypoints: [{ x: 90, y: 340 }, { x: 290, y: 340 }, { x: 290, y: 100 }],
          speed: 96, range: 190, fov: Math.PI * 0.45,
        },
        {
          waypoints: [{ x: 480, y: 525 }, { x: 480, y: 400 }, { x: 670, y: 400 }],
          speed: 98, range: 190, fov: Math.PI * 0.45,
        },
        {
          waypoints: [{ x: 870, y: 360 }, { x: 670, y: 360 }, { x: 670, y: 100 }],
          speed: 98, range: 195, fov: Math.PI * 0.46,
        },
        {
          waypoints: [{ x: 370, y: 95 }, { x: 590, y: 95 }],
          speed: 104, range: 185, fov: Math.PI * 0.48,
        },
        {
          waypoints: [{ x: 480, y: 225 }, { x: 260, y: 225 }, { x: 700, y: 225 }],
          speed: 95, range: 180, fov: Math.PI * 0.42,
        },
      ],
      searchlights: [
        { x: 280, y: 280, radius: 130, baseAngle: Math.PI * 0.5, sweep: Math.PI * 0.6, speed: 1.05 },
        { x: 680, y: 280, radius: 130, baseAngle: Math.PI * 0.5, sweep: Math.PI * 0.6, speed: -1.05 },
        { x: 480, y: 155, radius: 125, baseAngle: -Math.PI * 0.5, sweep: Math.PI * 0.7, speed: 1.25 },
      ],
    },
  ];

  // Game State
  let state = 'title'; // title | playing | paused | clear | gameover | victory
  let stageIdx = 0;
  let totalTime = 0;
  let stageTime = 0;
  let globalAlert = 0; // 0..100
  let alertCooldown = 0;
  let lastFrame = 0;

  let player = null;
  let guards = [];
  let docs = [];
  let potatoes = [];
  let obstacles = [];
  let searchlights = [];
  let exitZone = null;
  let decoysLeft = 0;
  let soundRings = [];
  let footprints = [];
  let floatingTexts = [];
  let tapTarget = null;
  let snow = [];

  const CAMERA_ZOOM = 1.85;
  let camX = 0;
  let camY = 0;
  let camLookX = 0;
  let camLookY = 0;

  function updateCamera(snap = false) {
    if (!player) return;
    const viewW = logicalW / CAMERA_ZOOM;
    const viewH = logicalH / CAMERA_ZOOM;
    const lookDist = Math.min(viewW, viewH) * 0.16;
    let wantLookX = 0;
    let wantLookY = 0;

    if (tapTarget) {
      const dx = tapTarget.x - player.x;
      const dy = tapTarget.y - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        wantLookX = (dx / dist) * lookDist;
        wantLookY = (dy / dist) * lookDist;
      }
    } else if (
      keys['KeyW'] || keys['ArrowUp'] ||
      keys['KeyS'] || keys['ArrowDown'] ||
      keys['KeyA'] || keys['ArrowLeft'] ||
      keys['KeyD'] || keys['ArrowRight']
    ) {
      wantLookX = Math.cos(player.angle) * lookDist;
      wantLookY = Math.sin(player.angle) * lookDist;
    }

    if (snap) {
      camLookX = wantLookX;
      camLookY = wantLookY;
      camX = player.x - viewW / 2 + camLookX;
      camY = player.y - viewH / 2 + camLookY;
    } else {
      camLookX += (wantLookX - camLookX) * 0.08;
      camLookY += (wantLookY - camLookY) * 0.08;
      const targetX = player.x - viewW / 2 + camLookX;
      const targetY = player.y - viewH / 2 + camLookY;
      camX += (targetX - camX) * 0.14;
      camY += (targetY - camY) * 0.14;
    }
  }

  function resizeCanvas() {
    const isMobileLayout = window.matchMedia('(pointer: coarse), (max-width: 900px)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    if (!isMobileLayout || !canvasContainer) {
      logicalW = W;
      logicalH = H;
      const nextW = Math.round(logicalW * dpr);
      const nextH = Math.round(logicalH * dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      renderScale = canvas.width / logicalW;
    } else {
      const rect = canvasContainer.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const aspect = rect.height / rect.width;
        const baseShort = 520;
        if (rect.width <= rect.height) {
          logicalW = baseShort;
          logicalH = Math.round(logicalW * aspect);
        } else {
          logicalH = baseShort;
          logicalW = Math.round(logicalH / aspect);
        }
        const nextW = Math.max(1, Math.round(rect.width * dpr));
        const nextH = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== nextW || canvas.height !== nextH) {
          canvas.width = nextW;
          canvas.height = nextH;
        }
        renderScale = canvas.width / logicalW;
      }
    }
    for (const s of snow) {
      s.x = Math.random() * logicalW;
      s.y = Math.random() * logicalH;
    }
    updateCamera(true);
  }

  // Input state
  const keys = {};
  const touchInput = { sprint: false };

  // Init snow particles
  for (let i = 0; i < 85; i++) {
    snow.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1 + Math.random() * 2.2,
      vx: -12 - Math.random() * 16,
      vy: 26 + Math.random() * 34,
      alpha: 0.3 + Math.random() * 0.5,
    });
  }

  function showOverlay(name) {
    Object.values(overlays).forEach((el) => el.classList.remove('active'));
    if (name && overlays[name]) overlays[name].classList.add('active');
    const isPlaying = !name;
    document.documentElement.classList.toggle('is-playing', isPlaying);
    document.body.classList.toggle('is-playing', isPlaying);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function loadStage(idx) {
    sfx.stopBgm();
    stageIdx = idx;
    const def = STAGES[idx];
    stageTime = 0;
    globalAlert = 0;
    alertCooldown = 0;
    soundRings = [];
    footprints = [];
    floatingTexts = [];
    tapTarget = null;

    player = {
      x: def.playerStart.x,
      y: def.playerStart.y,
      r: 12,
      angle: -Math.PI / 2,
      stamina: 100,
      stepTimer: 0,
      inBush: false,
      slowTimer: 0,
    };

    obstacles = def.obstacles.map((o) => ({ ...o }));
    exitZone = { ...def.exit };
    decoysLeft = def.decoys;

    docs = def.docs.map((d) => ({
      x: d.x,
      y: d.y,
      title: d.title || '機密文書',
      body: d.body || '',
      comment: d.comment || '',
      collected: false,
      pulse: Math.random() * Math.PI * 2,
    }));

    potatoes = (def.potatoes || []).map((p) => ({
      x: p.x,
      y: p.y,
      collected: false,
      rot: (Math.random() - 0.5) * 0.8,
    }));

    guards = def.guards.map((g) => {
      const start = g.waypoints[0];
      const next = g.waypoints[1] || start;
      return {
        x: start.x,
        y: start.y,
        r: 13,
        angle: Math.atan2(next.y - start.y, next.x - start.x),
        waypoints: g.waypoints.map((w) => ({ ...w })),
        wpIdx: 1 % g.waypoints.length,
        waitTimer: 0,
        speed: g.speed,
        range: g.range,
        fov: g.fov,
        mode: 'patrol', // patrol | investigate | chase
        target: null,
        investigateTimer: 0,
        suspicion: 0,
      };
    });

    searchlights = def.searchlights.map((sl) => ({
      ...sl,
      angle: sl.baseAngle,
      time: Math.random() * 10,
    }));

    updateHUD();
    updateCamera(true);
  }

  function updateHUD() {
    const collected = docs.filter((d) => d.collected).length;
    hudStage.textContent = `${stageIdx + 1} / 1`;
    hudDocs.textContent = `${collected} / ${docs.length}`;
    hudTime.textContent = formatTime(stageTime);
    barAlert.style.width = `${Math.max(0, Math.min(100, globalAlert))}%`;
  }

  // Geometry helpers
  function circleRectCollide(cx, cy, cr, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < cr * cr;
  }

  function resolveCircleObstacles(entity) {
    for (const o of obstacles) {
      if (o.type === 'bush') continue;
      const closestX = Math.max(o.x, Math.min(entity.x, o.x + o.w));
      const closestY = Math.max(o.y, Math.min(entity.y, o.y + o.h));
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const distSq = dx * dx + dy * dy;
      if (distSq < entity.r * entity.r) {
        const dist = Math.sqrt(distSq) || 0.001;
        const overlap = entity.r - dist;
        entity.x += (dx / dist) * overlap;
        entity.y += (dy / dist) * overlap;
      }
    }
  }

  function segmentIntersectsRect(x1, y1, x2, y2, r) {
    let t0 = 0;
    let t1 = 1;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const checks = [
      [-dx, x1 - r.x],
      [dx, r.x + r.w - x1],
      [-dy, y1 - r.y],
      [dy, r.y + r.h - y1],
    ];
    for (const [p, q] of checks) {
      if (Math.abs(p) < 1e-8) {
        if (q < 0) return false;
      } else {
        const t = q / p;
        if (p < 0) {
          if (t > t1) return false;
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return false;
          if (t < t1) t1 = t;
        }
      }
    }
    return t0 <= t1;
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    for (const o of obstacles) {
      if (o.type === 'bush') continue;
      if (segmentIntersectsRect(x1, y1, x2, y2, o)) return false;
    }
    return true;
  }

  function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function emitSoundRing(x, y, maxR, color = 'rgba(229, 169, 60, 0.7)') {
    soundRings.push({ x, y, r: 6, maxR, color });
    for (const g of guards) {
      const dist = Math.hypot(g.x - x, g.y - y);
      if (dist <= maxR && g.mode !== 'chase') {
        g.mode = 'investigate';
        g.target = { x, y };
        g.investigateTimer = 3.2;
      }
    }
  }

  function throwDecoy() {
    if (state !== 'playing' || decoysLeft <= 0) return;
    decoysLeft--;
    sfx.decoy();
    const throwDist = 135;
    let tx = player.x + Math.cos(player.angle) * throwDist;
    let ty = player.y + Math.sin(player.angle) * throwDist;
    // Clamp to map bounds
    tx = Math.max(24, Math.min(W - 24, tx));
    ty = Math.max(24, Math.min(H - 24, ty));
    emitSoundRing(tx, ty, 215, 'rgba(97, 194, 247, 0.85)');
    updateHUD();
  }

  function triggerGameOver(reason) {
    state = 'gameover';
    sfx.caught();
    sfx.playSovietAnthem(0.35);
    gameoverReason.textContent = reason;
    showOverlay('gameover');
  }

  function triggerStageClear() {
    sfx.clear();
    totalTime += stageTime;
    state = 'victory';
    const best = localStorage.getItem('soviet_escape_best');
    if (!best || totalTime < parseFloat(best)) {
      localStorage.setItem('soviet_escape_best', totalTime.toFixed(1));
    }
    const bestDisplay = localStorage.getItem('soviet_escape_best');
    victoryStats.textContent = `クリアタイム: ${formatTime(totalTime)}（ベスト: ${formatTime(parseFloat(bestDisplay))}）`;
    showOverlay('victory');
  }

  // Update loop
  function update(dt) {
    // Snow always falls subtly
    for (const s of snow) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < 0) s.x += logicalW;
      if (s.y > logicalH) {
        s.y -= logicalH;
        s.x = Math.random() * logicalW;
      }
    }

    if (state !== 'playing') return;

    stageTime += dt;

    // Player Movement
    if (player.slowTimer > 0) {
      player.slowTimer = Math.max(0, player.slowTimer - dt);
    }

    let mx = 0;
    let my = 0;
    if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) my += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

    if (mx !== 0 || my !== 0) {
      tapTarget = null;
    } else if (tapTarget) {
      const tdx = tapTarget.x - player.x;
      const tdy = tapTarget.y - player.y;
      const tdist = Math.hypot(tdx, tdy);
      if (tdist <= 6) {
        tapTarget = null;
      } else {
        mx = tdx / tdist;
        my = tdy / tdist;
      }
    }

    const moving = mx !== 0 || my !== 0;
    const wantsSprint = keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.sprint;
    const sprinting = moving && wantsSprint && player.stamina > 5;

    if (sprinting) {
      player.stamina = Math.max(0, player.stamina - 34 * dt);
    } else {
      player.stamina = Math.min(100, player.stamina + 22 * dt);
    }

    if (moving) {
      const len = Math.hypot(mx, my);
      mx /= len;
      my /= len;
      const baseSpeed = sprinting ? 210 : 132;
      const speed = player.slowTimer > 0 ? baseSpeed * 0.52 : baseSpeed;
      player.x += mx * speed * dt;
      player.y += my * speed * dt;
      player.angle = Math.atan2(my, mx);
      resolveCircleObstacles(player);

      player.stepTimer += dt;
      const stepInterval = sprinting ? 0.22 : 0.36;
      if (player.stepTimer >= stepInterval) {
        player.stepTimer = 0;
        footprints.push({ x: player.x, y: player.y, angle: player.angle, life: 4.0 });
        if (sprinting) {
          emitSoundRing(player.x, player.y, 125, 'rgba(255, 255, 255, 0.35)');
        }
      }
    }

    // Check bush cover
    player.inBush = obstacles.some(
      (o) =>
        o.type === 'bush' &&
        player.x >= o.x &&
        player.x <= o.x + o.w &&
        player.y >= o.y &&
        player.y <= o.y + o.h
    );

    // Footprints & Sound rings
    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }
    for (let i = soundRings.length - 1; i >= 0; i--) {
      const sr = soundRings[i];
      sr.r += 240 * dt;
      if (sr.r >= sr.maxR) soundRings.splice(i, 1);
    }

    // Collect Documents
    for (const d of docs) {
      d.pulse += dt * 4;
      if (!d.collected && Math.hypot(player.x - d.x, player.y - d.y) < player.r + 14) {
        d.collected = true;
        sfx.pickup();
        tapTarget = null;
        state = 'doc';
        docTitle.textContent = d.title;
        docBody.textContent = d.body;
        if (docComment) docComment.textContent = d.comment;
        if (docReaction) docReaction.style.display = d.comment ? 'flex' : 'none';
        updateHUD();
        showOverlay('doc');
        return;
      }
    }

    // Collect Potatoes (lowers tension & slows player for 4s)
    for (const p of potatoes) {
      if (!p.collected && Math.hypot(player.x - p.x, player.y - p.y) < player.r + 12) {
        p.collected = true;
        player.slowTimer = 4.0;
        sfx.potato();
        floatingTexts.push({
          x: player.x,
          y: player.y - 20,
          text: 'またジャガイモ… テンション低下！',
          life: 2.2,
        });
      }
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      floatingTexts[i].y -= 18 * dt;
      floatingTexts[i].life -= dt;
      if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
    }

    // Check Exit
    const allDocsCollected = docs.every((d) => d.collected);
    if (allDocsCollected && circleRectCollide(player.x, player.y, player.r, exitZone)) {
      triggerStageClear();
      return;
    }

    // Searchlights
    let spottedByLight = false;
    for (const sl of searchlights) {
      sl.time += dt * sl.speed;
      sl.angle = sl.baseAngle + Math.sin(sl.time) * (sl.sweep * 0.5);
      const beamDist = 180;
      const bx = sl.x + Math.cos(sl.angle) * beamDist;
      const by = sl.y + Math.sin(sl.angle) * beamDist;
      if (Math.hypot(player.x - bx, player.y - by) < sl.radius * 0.55) {
        spottedByLight = true;
      }
    }

    if (spottedByLight) {
      globalAlert = Math.min(100, globalAlert + 65 * dt);
      alertCooldown = 1.5;
      for (const g of guards) {
        if (Math.hypot(g.x - player.x, g.y - player.y) < 340) {
          g.mode = 'investigate';
          g.target = { x: player.x, y: player.y };
          g.investigateTimer = 3.5;
        }
      }
    }

    // Guards AI
    let anySeeing = spottedByLight;
    for (const g of guards) {
      const dx = player.x - g.x;
      const dy = player.y - g.y;
      const dist = Math.hypot(dx, dy);
      const angleToPlayer = Math.atan2(dy, dx);
      const angleDiff = Math.abs(normalizeAngle(angleToPlayer - g.angle));

      const effectiveRange = player.inBush ? g.range * 0.42 : g.range;
      const canSee =
        dist <= effectiveRange &&
        angleDiff <= g.fov * 0.5 &&
        hasLineOfSight(g.x, g.y, player.x, player.y);

      if (canSee) {
        anySeeing = true;
        alertCooldown = 1.6;
        const rate = dist < 85 ? 115 : 68;
        g.suspicion = Math.min(100, g.suspicion + rate * dt);
        globalAlert = Math.max(globalAlert, g.suspicion);
        if (g.suspicion >= 85 || globalAlert >= 95) {
          if (g.mode !== 'chase') sfx.alert();
          g.mode = 'chase';
          g.target = { x: player.x, y: player.y };
        } else if (g.suspicion >= 35 && g.mode === 'patrol') {
          g.mode = 'investigate';
          g.target = { x: player.x, y: player.y };
          g.investigateTimer = 2.8;
        }
      } else {
        g.suspicion = Math.max(0, g.suspicion - 28 * dt);
      }

      // Movement by mode
      let moveTarget = null;
      let moveSpeed = g.speed;

      if (g.mode === 'chase') {
        moveTarget = canSee ? { x: player.x, y: player.y } : g.target;
        moveSpeed = g.speed * 1.48;
        if (canSee) g.target = { x: player.x, y: player.y };
        if (!canSee && moveTarget && Math.hypot(moveTarget.x - g.x, moveTarget.y - g.y) < 14) {
          g.mode = 'investigate';
          g.investigateTimer = 2.2;
        }
      } else if (g.mode === 'investigate') {
        moveTarget = g.target;
        moveSpeed = g.speed * 1.1;
        if (!moveTarget || Math.hypot(moveTarget.x - g.x, moveTarget.y - g.y) < 12) {
          g.investigateTimer -= dt;
          g.angle += 1.6 * dt;
          if (g.investigateTimer <= 0) {
            g.mode = 'patrol';
            g.target = null;
          }
          moveTarget = null;
        }
      } else {
        // Patrol
        if (g.waitTimer > 0) {
          g.waitTimer -= dt;
        } else {
          const wp = g.waypoints[g.wpIdx];
          if (Math.hypot(wp.x - g.x, wp.y - g.y) < 8) {
            g.wpIdx = (g.wpIdx + 1) % g.waypoints.length;
            g.waitTimer = 0.65;
          } else {
            moveTarget = wp;
          }
        }
      }

      if (moveTarget) {
        const tx = moveTarget.x - g.x;
        const ty = moveTarget.y - g.y;
        const tDist = Math.hypot(tx, ty);
        if (tDist > 1) {
          const desiredAngle = Math.atan2(ty, tx);
          const diff = normalizeAngle(desiredAngle - g.angle);
          g.angle += Math.sign(diff) * Math.min(Math.abs(diff), 6.5 * dt);
          g.x += (tx / tDist) * moveSpeed * dt;
          g.y += (ty / tDist) * moveSpeed * dt;
          resolveCircleObstacles(g);
        }
      }

      // Catch check
      if (Math.hypot(player.x - g.x, player.y - g.y) < player.r + g.r - 2) {
        triggerGameOver('ソ連軍の巡回兵に拘束された。');
        return;
      }
    }

    if (!anySeeing) {
      if (alertCooldown > 0) {
        alertCooldown -= dt;
      } else {
        globalAlert = Math.max(0, globalAlert - 22 * dt);
      }
    }

    updateHUD();
    updateCamera(false);
  }

  // Rendering
  function drawVisionCone(g) {
    const rays = 26;
    const startAngle = g.angle - g.fov * 0.5;
    const step = g.fov / rays;
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    for (let i = 0; i <= rays; i++) {
      const a = startAngle + step * i;
      let dist = g.range;
      // Raymarch in coarse-to-fine steps for clean wall occlusion
      for (let d = 16; d <= g.range; d += 12) {
        const px = g.x + Math.cos(a) * d;
        const py = g.y + Math.sin(a) * d;
        let hit = false;
        for (const o of obstacles) {
          if (o.type === 'bush') continue;
          if (px >= o.x && px <= o.x + o.w && py >= o.y && py <= o.y + o.h) {
            hit = true;
            break;
          }
        }
        if (hit) {
          dist = d;
          break;
        }
      }
      ctx.lineTo(g.x + Math.cos(a) * dist, g.y + Math.sin(a) * dist);
    }
    ctx.closePath();

    if (g.mode === 'chase') {
      ctx.fillStyle = 'rgba(217, 65, 65, 0.28)';
    } else if (g.mode === 'investigate') {
      ctx.fillStyle = 'rgba(229, 169, 60, 0.24)';
    } else {
      ctx.fillStyle = 'rgba(235, 225, 160, 0.16)';
    }
    ctx.fill();
  }

  function render() {
    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);

    // Outer void background
    ctx.fillStyle = '#0c1117';
    ctx.fillRect(0, 0, logicalW, logicalH);

    ctx.save();
    ctx.scale(CAMERA_ZOOM, CAMERA_ZOOM);
    ctx.translate(-camX, -camY);

    // Snowy Ground
    ctx.fillStyle = '#1b2631';
    ctx.fillRect(0, 0, W, H);

    // Subtle snow grid / ground texture
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Footprints
    for (const fp of footprints) {
      ctx.fillStyle = `rgba(180, 205, 225, ${Math.min(0.45, fp.life * 0.12)})`;
      ctx.beginPath();
      ctx.arc(fp.x, fp.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Exit Zone
    if (exitZone) {
      const unlocked = docs.every((d) => d.collected);
      ctx.fillStyle = unlocked ? 'rgba(63, 185, 104, 0.28)' : 'rgba(130, 140, 150, 0.16)';
      ctx.strokeStyle = unlocked ? '#3fb968' : '#667585';
      ctx.lineWidth = 2.5;
      ctx.fillRect(exitZone.x, exitZone.y, exitZone.w, exitZone.h);
      ctx.strokeRect(exitZone.x, exitZone.y, exitZone.w, exitZone.h);
      ctx.fillStyle = unlocked ? '#8ff0ad' : '#9aa8b8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(unlocked ? 'EXIT OPEN' : 'LOCKED', exitZone.x + exitZone.w / 2, exitZone.y + exitZone.h / 2 + 4);
    }

    // Guard Vision Cones
    for (const g of guards) {
      drawVisionCone(g);
    }

    // Searchlights
    for (const sl of searchlights) {
      const bx = sl.x + Math.cos(sl.angle) * 180;
      const by = sl.y + Math.sin(sl.angle) * 180;
      const grad = ctx.createRadialGradient(bx, by, 8, bx, by, sl.radius * 0.65);
      grad.addColorStop(0, 'rgba(255, 244, 179, 0.35)');
      grad.addColorStop(1, 'rgba(255, 244, 179, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, sl.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();

      // Tower base
      ctx.fillStyle = '#394654';
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Obstacles
    for (const o of obstacles) {
      if (o.type === 'wall') {
        ctx.fillStyle = '#2d3946';
        ctx.fillRect(o.x, o.y, o.w, o.h);
      } else if (o.type === 'barrack') {
        ctx.fillStyle = '#374452';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = '#526578';
        ctx.lineWidth = 2;
        ctx.strokeRect(o.x, o.y, o.w, o.h);
        // Roof ridge
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.moveTo(o.x + 8, o.y + o.h / 2);
        ctx.lineTo(o.x + o.w - 8, o.y + o.h / 2);
        ctx.stroke();
      } else if (o.type === 'crate') {
        ctx.fillStyle = '#5b4736';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = '#856a52';
        ctx.lineWidth = 2;
        ctx.strokeRect(o.x, o.y, o.w, o.h);
      } else if (o.type === 'bush') {
        ctx.fillStyle = 'rgba(42, 92, 66, 0.72)';
        ctx.beginPath();
        ctx.roundRect(o.x, o.y, o.w, o.h, 14);
        ctx.fill();
        ctx.strokeStyle = 'rgba(102, 176, 134, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // Potatoes
    for (const p of potatoes) {
      if (p.collected) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = '#9c7348';
      ctx.strokeStyle = '#634628';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5c4024';
      ctx.beginPath();
      ctx.arc(-3, -1.5, 1.2, 0, Math.PI * 2);
      ctx.arc(3, 1.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Tap-to-move target marker
    if (tapTarget && state === 'playing') {
      ctx.strokeStyle = 'rgba(97, 194, 247, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tapTarget.x, tapTarget.y, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(97, 194, 247, 0.35)';
      ctx.beginPath();
      ctx.arc(tapTarget.x, tapTarget.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Documents
    for (const d of docs) {
      if (d.collected) continue;
      const glow = 12 + Math.sin(d.pulse) * 3;
      ctx.fillStyle = 'rgba(97, 194, 247, 0.25)';
      ctx.beginPath();
      ctx.arc(d.x, d.y, glow, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e8c468';
      ctx.fillRect(d.x - 8, d.y - 10, 16, 20);
      ctx.fillStyle = '#d94141';
      ctx.fillRect(d.x - 5, d.y - 4, 10, 3);
    }

    // Sound Rings
    for (const sr of soundRings) {
      ctx.strokeStyle = sr.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Guards (Soviet Soldiers)
    for (const g of guards) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.angle);

      // Rifle barrel
      ctx.fillStyle = '#252a30';
      ctx.fillRect(4, 5, 16, 3);

      // Soviet greatcoat shoulders
      ctx.fillStyle = g.mode === 'chase' ? '#7a3535' : '#55613c';
      ctx.beginPath();
      ctx.roundRect(-9, -13, 16, 26, 5);
      ctx.fill();
      ctx.strokeStyle = '#2d3321';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Soviet military cap / ushanka
      ctx.fillStyle = g.mode === 'chase' ? '#9e2e2e' : '#404a2c';
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      // Cap visor
      ctx.fillStyle = '#1d2217';
      ctx.fillRect(6, -5, 5, 10);
      // Red star emblem
      ctx.fillStyle = '#e03c3c';
      ctx.beginPath();
      ctx.arc(4, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      if (g.mode === 'chase' || g.mode === 'investigate') {
        ctx.fillStyle = g.mode === 'chase' ? '#ff5959' : '#f0b849';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(g.mode === 'chase' ? '!' : '?', g.x, g.y - 18);
      }
    }

    // Player (Pale Moai-faced Slav Prisoner)
    if (player) {
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.globalAlpha = player.inBush ? 0.55 : 1;

      // Subtle facing direction indicator on the ground
      ctx.save();
      ctx.rotate(player.angle);
      ctx.fillStyle = 'rgba(97, 194, 247, 0.55)';
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(12, -4);
      ctx.lineTo(12, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const facing = Math.cos(player.angle) < -0.15 ? -1 : 1;
      ctx.scale(facing, 1);

      // Striped prisoner uniform torso
      ctx.fillStyle = '#e6ebf0';
      ctx.beginPath();
      ctx.roundRect(-10, 3, 20, 10, 4);
      ctx.fill();
      ctx.fillStyle = '#20262e';
      ctx.fillRect(-9, 6, 18, 2.2);
      ctx.fillRect(-9, 10, 18, 2);
      ctx.strokeStyle = '#151a20';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-10, 3, 20, 10, 4);
      ctx.stroke();

      // Heavy square pale Moai head
      ctx.fillStyle = '#eef2f6';
      ctx.strokeStyle = '#8b97a6';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-8, -14);
      ctx.lineTo(8, -14);
      ctx.lineTo(7.5, 2);
      ctx.lineTo(4.5, 6);
      ctx.lineTo(-4.5, 6);
      ctx.lineTo(-7.5, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cheek shadow plane
      ctx.fillStyle = '#bcc6d4';
      ctx.beginPath();
      ctx.moveTo(-7.5, -5);
      ctx.lineTo(-3.5, -2);
      ctx.lineTo(-4.2, 5.5);
      ctx.lineTo(-7, 1.8);
      ctx.closePath();
      ctx.fill();

      // Dark cropped hair
      ctx.fillStyle = '#1e242c';
      ctx.beginPath();
      ctx.roundRect(-8.5, -16, 17, 4.5, 2);
      ctx.fill();

      // Prominent Moai brow ridge
      ctx.fillStyle = '#8f9bad';
      ctx.fillRect(-6.5, -10, 13, 3);

      // Deep-set eye sockets
      ctx.fillStyle = '#262e38';
      ctx.beginPath();
      ctx.ellipse(-2.5, -6, 2.2, 1.2, 0, 0, Math.PI * 2);
      ctx.ellipse(4, -6, 2.2, 1.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Long angular Moai nose (shifted slightly toward facing side)
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#6f7c8e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(2.5, -8);
      ctx.lineTo(4.5, -0.5);
      ctx.lineTo(1.2, 0.8);
      ctx.lineTo(-0.5, -0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Stoic straight mouth
      ctx.strokeStyle = '#4d5866';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-3.2, 3);
      ctx.lineTo(3.8, 3);
      ctx.stroke();

      ctx.restore();

      if (player.slowTimer > 0) {
        ctx.strokeStyle = 'rgba(130, 175, 220, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.r + 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Floating status texts
    for (const ft of floatingTexts) {
      ctx.fillStyle = `rgba(176, 214, 255, ${Math.min(1, ft.life)})`;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
    }

    ctx.restore();

    // Snow overlay
    for (const s of snow) {
      ctx.fillStyle = `rgba(235, 245, 255, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stage banner at top-left
    if (state === 'playing') {
      ctx.fillStyle = 'rgba(10, 15, 20, 0.55)';
      ctx.fillRect(20, 20, 260, 26);
      ctx.fillStyle = '#dce6f0';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(STAGES[stageIdx].name, 28, 37);

      // Compact Minimap (top-right)
      const mmW = 144;
      const mmH = 90;
      const mmX = logicalW - mmW - 18;
      const mmY = 18;
      const sx = mmW / W;
      const sy = mmH / H;

      ctx.fillStyle = 'rgba(10, 15, 20, 0.72)';
      ctx.fillRect(mmX, mmY, mmW, mmH);
      ctx.strokeStyle = 'rgba(100, 128, 155, 0.6)';
      ctx.lineWidth = 1;
      ctx.strokeRect(mmX, mmY, mmW, mmH);

      for (const o of obstacles) {
        if (o.type === 'wall' || o.type === 'bush') continue;
        ctx.fillStyle = '#475868';
        ctx.fillRect(mmX + o.x * sx, mmY + o.y * sy, o.w * sx, o.h * sy);
      }
      if (exitZone) {
        ctx.fillStyle = docs.every((d) => d.collected) ? '#3fb968' : '#7b8b9a';
        ctx.fillRect(mmX + exitZone.x * sx, mmY + exitZone.y * sy, exitZone.w * sx, exitZone.h * sy);
      }
      for (const d of docs) {
        if (d.collected) continue;
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(mmX + d.x * sx, mmY + d.y * sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (player) {
        ctx.fillStyle = '#61c2f7';
        ctx.beginPath();
        ctx.arc(mmX + player.x * sx, mmY + player.y * sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function loop(ts) {
    if (!lastFrame) lastFrame = ts;
    const dt = Math.min(0.05, (ts - lastFrame) / 1000);
    lastFrame = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Event Listeners
  window.addEventListener('keydown', (e) => {
    sfx.init();
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (state === 'story' && (e.code === 'Space' || e.code === 'Enter')) {
      advanceStory();
      return;
    }
    if (state === 'doc' && (e.code === 'Space' || e.code === 'Enter')) {
      state = 'playing';
      showOverlay(null);
      return;
    }
    if ((e.code === 'Space' || e.code === 'KeyE') && state === 'playing') {
      throwDecoy();
    }
    if ((e.code === 'KeyP' || e.code === 'Escape') && (state === 'playing' || state === 'paused')) {
      togglePause();
    }
    if (e.code === 'KeyR' && (state === 'playing' || state === 'gameover')) {
      sfx.init();
      loadStage(stageIdx);
      state = 'playing';
      showOverlay(null);
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      showOverlay('pause');
    } else if (state === 'paused') {
      state = 'playing';
      showOverlay(null);
    }
  }

  const STORY_BEATS = [
    '「寒い……ジャガイモ以外のものが食べたい。」',
    '「毎日の過酷な労働の中で、体にもガタを感じる……。\n家族に会いたい……。」',
    '「俺は、こんなところにいられない。\n今夜、機密文書を奪ってこのシベリアの収容所から脱出する！」',
  ];
  let storyBeatIdx = 0;

  function beginMission() {
    totalTime = 0;
    loadStage(0);
    state = 'playing';
    showOverlay(null);
  }

  function renderStoryBeat() {
    storyText.textContent = STORY_BEATS[storyBeatIdx];
    btnStoryNext.textContent =
      storyBeatIdx >= STORY_BEATS.length - 1 ? '脱出を開始する' : '次へ';
  }

  function startStory() {
    storyBeatIdx = 0;
    state = 'story';
    renderStoryBeat();
    showOverlay('story');
  }

  function advanceStory() {
    sfx.init();
    if (storyBeatIdx < STORY_BEATS.length - 1) {
      storyBeatIdx++;
      renderStoryBeat();
    } else {
      beginMission();
    }
  }

  document.getElementById('btn-start').addEventListener('click', () => {
    sfx.init();
    startStory();
  });

  btnStoryNext.addEventListener('click', advanceStory);
  btnStorySkip.addEventListener('click', () => {
    sfx.init();
    beginMission();
  });

  btnDocClose.addEventListener('click', () => {
    sfx.init();
    state = 'playing';
    showOverlay(null);
  });

  document.getElementById('btn-next').addEventListener('click', () => {
    sfx.init();
    loadStage(stageIdx + 1);
    state = 'playing';
    showOverlay(null);
  });

  document.getElementById('btn-retry').addEventListener('click', () => {
    sfx.init();
    loadStage(stageIdx);
    state = 'playing';
    showOverlay(null);
  });

  document.getElementById('btn-restart').addEventListener('click', () => {
    sfx.init();
    totalTime = 0;
    loadStage(0);
    state = 'playing';
    showOverlay(null);
  });

  document.getElementById('btn-pause').addEventListener('click', togglePause);
  document.getElementById('btn-resume').addEventListener('click', togglePause);
  document.getElementById('btn-reset-all').addEventListener('click', () => {
    state = 'title';
    loadStage(0);
    showOverlay('title');
  });

  btnSound.addEventListener('click', () => {
    sfx.init();
    sfx.muted = !sfx.muted;
    if (sfx.muted) sfx.stopBgm();
    btnSound.textContent = sfx.muted ? '🔇' : '🔊';
  });

  // Tap-to-move on canvas (mobile & pointer)
  function setTapTargetFromEvent(e) {
    if (state !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const canvasX = (e.clientX - rect.left) * (logicalW / rect.width);
    const canvasY = (e.clientY - rect.top) * (logicalH / rect.height);
    tapTarget = {
      x: Math.max(20, Math.min(W - 20, camX + canvasX / CAMERA_ZOOM)),
      y: Math.max(20, Math.min(H - 20, camY + canvasY / CAMERA_ZOOM)),
    };
  }

  let canvasPointerDown = false;
  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'playing') return;
    e.preventDefault();
    sfx.init();
    canvasPointerDown = true;
    setTapTargetFromEvent(e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!canvasPointerDown || state !== 'playing') return;
    setTapTargetFromEvent(e);
  });
  window.addEventListener('pointerup', () => {
    canvasPointerDown = false;
  });
  document.addEventListener('touchmove', (e) => {
    if (state === 'playing') {
      e.preventDefault();
    }
  }, { passive: false });

  // Boot
  window.addEventListener('resize', resizeCanvas);
  loadStage(0);
  resizeCanvas();
  requestAnimationFrame(loop);
})();
