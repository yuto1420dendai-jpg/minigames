/**
 * =====================================================================
 * game.js : 「Tのぼうけん」メインプログラム
 *
 * Unity の経験がある方向けの対応イメージ:
 *  - requestAnimationFrame() ・・・ Unity の Update() ループ
 *  - rectsOverlap()          ・・・ BoxCollider 同士の当たり判定
 *  - player オブジェクト      ・・・ Rigidbody + プレイヤー制御スクリプト
 *  - Web Audio API           ・・・ AudioSource（ファイル不要で音を生成）
 * =====================================================================
 */

(() => {
  "use strict";

  // -------------------------------------------------------------------
  // 1. 画面・Canvas・UI要素の取得
  // -------------------------------------------------------------------
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const titleOverlay = document.getElementById("titleOverlay");
  const resultOverlay = document.getElementById("resultOverlay");
  const resultSub = document.getElementById("resultSub");
  const resultHeading = document.getElementById("resultHeading");
  const resultScore = document.getElementById("resultScore");
  const resultTime = document.getElementById("resultTime");
  const resultCoins = document.getElementById("resultCoins");

  const startBtn = document.getElementById("startBtn");
  const retryBtn = document.getElementById("retryBtn");
  const quitBtn = document.getElementById("quitBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");

  // 画面上の仮想ボタン
  const btnLeft = document.getElementById("btnLeft");
  const btnRight = document.getElementById("btnRight");
  const btnDash = document.getElementById("btnDash");
  const btnJump = document.getElementById("btnJump");

  // -------------------------------------------------------------------
  // 2. ゲーム全体の定数（バランス調整はここを変えるだけでOK）
  // -------------------------------------------------------------------
  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 450;
  const WORLD_WIDTH = 4000; // 画面横幅の5倍（800 × 5）
  const GROUND_Y = 380;

  const GRAVITY = 1500;
  const WALK_SPEED = 230;
  const DASH_SPEED = 350;
  const JUMP_VELOCITY = -560;
  const STOMP_BOUNCE = -380;

  const INITIAL_LIVES = 3;
  const INITIAL_TIME = 500; // 500秒からカウントダウン

  // -------------------------------------------------------------------
  // 3. サウンドエンジン（Web Audio API でピコピコ音＆BGMを生成）
  // -------------------------------------------------------------------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.bgmTimer = null;
      this.bgmStep = 0;

      // 明るい8bit風のループメロディ（周波数 Hz、0 は休符）
      this.melody = [
        523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 659.25,
        523.25, 0, 392.0, 440.0, 493.88, 0, 523.25, 0,
        659.25, 0, 783.99, 880.0, 783.99, 0, 659.25, 587.33,
        523.25, 587.33, 659.25, 0, 392.0, 0, 523.25, 0,
      ];
      this.bass = [
        130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0,
        130.81, 0, 164.81, 0, 196.0, 0, 130.81, 0,
        164.81, 0, 196.0, 0, 174.61, 0, 146.83, 0,
        130.81, 0, 196.0, 0, 130.81, 0, 130.81, 0,
      ];
    }

    // ブラウザの制約上、クリックやキー操作のタイミングでオーディオを起動する
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    }

    setEnabled(flag) {
      this.enabled = flag;
      if (!flag) {
        this.stopBgm();
      }
    }

    playTone(freq, duration, type = "square", volume = 0.08, slideTo = null) {
      if (!this.enabled || !this.ctx || freq <= 0) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    }

    startBgm() {
      this.stopBgm();
      if (!this.enabled) return;

      this.unlock();
      this.bgmStep = 0;

      // 160ms ごとに1音ずつ鳴らすシンプルなシーケンサー
      this.bgmTimer = window.setInterval(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;

        const mFreq = this.melody[this.bgmStep % this.melody.length];
        const bFreq = this.bass[this.bgmStep % this.bass.length];

        if (mFreq > 0) this.playTone(mFreq, 0.13, "square", 0.032);
        if (bFreq > 0) this.playTone(bFreq, 0.14, "triangle", 0.045);

        this.bgmStep += 1;
      }, 170);
    }

    stopBgm() {
      if (this.bgmTimer !== null) {
        window.clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    playJump() {
      this.playTone(280, 0.14, "square", 0.07, 580);
    }

    playCoin() {
      this.playTone(987.77, 0.08, "square", 0.08);
      window.setTimeout(() => this.playTone(1318.51, 0.18, "square", 0.08), 65);
    }

    playStomp() {
      this.playTone(320, 0.12, "triangle", 0.12, 110);
    }

    playHit() {
      this.playTone(220, 0.25, "sawtooth", 0.09, 85);
    }

    playCheckpoint() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        window.setTimeout(() => this.playTone(n, 0.12, "square", 0.07), i * 70);
      });
    }

    playClear() {
      this.stopBgm();
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, i) => {
        window.setTimeout(() => this.playTone(n, 0.22, "square", 0.08), i * 110);
      });
    }

    playGameOver() {
      this.stopBgm();
      const notes = [392.0, 349.23, 329.63, 261.63];
      notes.forEach((n, i) => {
        window.setTimeout(() => this.playTone(n, 0.24, "sawtooth", 0.07), i * 160);
      });
    }
  }

  const sound = new SoundEngine();

  // -------------------------------------------------------------------
  // 4. 入力管理（キーボード + 画面ボタンを統一して扱う）
  // -------------------------------------------------------------------
  const input = {
    left: false,
    right: false,
    dash: false,
    jumpHeld: false,
    jumpJustPressed: false,
  };

  const keysDown = new Set();
  const touchState = {
    left: false,
    right: false,
    dash: false,
    jump: false,
  };

  function syncInputFlags() {
    input.left = keysDown.has("ArrowLeft") || keysDown.has("KeyA") || touchState.left;
    input.right = keysDown.has("ArrowRight") || keysDown.has("KeyD") || touchState.right;
    input.dash = keysDown.has("ShiftLeft") || keysDown.has("ShiftRight") || touchState.dash;
    input.jumpHeld =
      keysDown.has("Space") ||
      keysDown.has("ArrowUp") ||
      keysDown.has("KeyW") ||
      touchState.jump;
  }

  function isJumpKey(code) {
    return code === "Space" || code === "ArrowUp" || code === "KeyW";
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) {
      e.preventDefault();
    }

    sound.unlock();

    if (!keysDown.has(e.code) && isJumpKey(e.code)) {
      input.jumpJustPressed = true;
    }
    keysDown.add(e.code);
    syncInputFlags();
  });

  window.addEventListener("keyup", (e) => {
    keysDown.delete(e.code);
    syncInputFlags();
  });

  window.addEventListener("blur", () => {
    keysDown.clear();
    touchState.left = false;
    touchState.right = false;
    touchState.dash = false;
    touchState.jump = false;
    syncInputFlags();
  });

  // 画面上の仮想ボタンにイベントを紐づける共通関数
  function bindTouchButton(buttonEl, stateKey, onPress) {
    const press = (e) => {
      e.preventDefault();
      sound.unlock();
      if (!touchState[stateKey] && onPress) {
        onPress();
      }
      touchState[stateKey] = true;
      buttonEl.classList.add("active");
      syncInputFlags();
    };

    const release = (e) => {
      e.preventDefault();
      touchState[stateKey] = false;
      buttonEl.classList.remove("active");
      syncInputFlags();
    };

    buttonEl.addEventListener("pointerdown", press);
    buttonEl.addEventListener("pointerup", release);
    buttonEl.addEventListener("pointercancel", release);
    buttonEl.addEventListener("pointerleave", release);
  }

  bindTouchButton(btnLeft, "left");
  bindTouchButton(btnRight, "right");
  bindTouchButton(btnDash, "dash");
  bindTouchButton(btnJump, "jump", () => {
    input.jumpJustPressed = true;
  });

  // -------------------------------------------------------------------
  // 5. ゲーム状態とステージデータ生成
  // -------------------------------------------------------------------
  let gameState = "title"; // "title" | "playing" | "clear" | "gameover"
  let cameraX = 0;
  let timeLeft = INITIAL_TIME;
  let score = 0;
  let coinsCollected = 0;
  let lives = INITIAL_LIVES;
  let gameOverReason = "";
  let elapsedAnim = 0;

  let player = null;
  let respawnPoint = { x: 80, y: GROUND_Y - 40 };
  let checkpoint = null;
  let platforms = [];
  let movingPlatforms = [];
  let enemies = [];
  let coins = [];
  let particles = [];
  let clouds = [];
  let goalFlag = null;

  function createClouds() {
    clouds = [
      { x: 120, y: 70, scale: 1.0 },
      { x: 480, y: 110, scale: 0.8 },
      { x: 860, y: 65, scale: 1.15 },
      { x: 1320, y: 95, scale: 0.9 },
      { x: 1780, y: 60, scale: 1.1 },
      { x: 2250, y: 105, scale: 0.85 },
      { x: 2740, y: 75, scale: 1.05 },
      { x: 3250, y: 90, scale: 0.95 },
      { x: 3680, y: 65, scale: 1.15 },
    ];
  }

  function initStage() {
    cameraX = 0;
    timeLeft = INITIAL_TIME;
    score = 0;
    coinsCollected = 0;
    lives = INITIAL_LIVES;
    gameOverReason = "";
    particles = [];

    respawnPoint = { x: 80, y: GROUND_Y - 40 };

    player = {
      x: respawnPoint.x,
      y: respawnPoint.y,
      w: 32,
      h: 38,
      vx: 0,
      vy: 0,
      facing: 1, // 1: 右向き, -1: 左向き
      onGround: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      invincibleTimer: 0,
      walkAnim: 0,
    };

    // 固定の地面・浮き足場・階段
    platforms = [
      // 地面1（スタート地点 〜 穴1の手前）
      { x: 0, y: GROUND_Y, w: 920, h: 70, kind: "ground" },
      // 地面2（穴1の後 〜 穴2の手前）
      { x: 1040, y: GROUND_Y, w: 560, h: 70, kind: "ground" },
      // 地面3（動く床の後 〜 穴3の手前）
      { x: 1890, y: GROUND_Y, w: 820, h: 70, kind: "ground" },
      // 穴3の途中の安全島
      { x: 2820, y: 355, w: 110, h: 95, kind: "ground" },
      // 地面4（ゴールまで）
      { x: 3140, y: GROUND_Y, w: 860, h: 70, kind: "ground" },

      // エリア1：最初の浮き足場
      { x: 340, y: 295, w: 130, h: 24, kind: "brick" },
      { x: 560, y: 260, w: 96, h: 24, kind: "brick" },

      // エリア2：2段の空中足場
      { x: 1150, y: 290, w: 130, h: 24, kind: "brick" },
      { x: 1340, y: 225, w: 130, h: 24, kind: "brick" },

      // エリア3：階段状の段差 + 上空足場
      { x: 2140, y: 344, w: 48, h: 36, kind: "stair" },
      { x: 2188, y: 308, w: 48, h: 72, kind: "stair" },
      { x: 2236, y: 272, w: 64, h: 108, kind: "stair" },
      { x: 2390, y: 235, w: 140, h: 24, kind: "brick" },

      // エリア4：縦リフトからのボーナス足場
      { x: 3120, y: 220, w: 140, h: 24, kind: "brick" },

      // エリア5：ゴール手前の4段階段
      { x: 3340, y: 348, w: 44, h: 32, kind: "stair" },
      { x: 3384, y: 316, w: 44, h: 64, kind: "stair" },
      { x: 3428, y: 284, w: 44, h: 96, kind: "stair" },
      { x: 3472, y: 252, w: 56, h: 128, kind: "stair" },
    ];

    // 動く床（リフト）
    movingPlatforms = [
      {
        // 穴2を渡る横移動リフト
        x: 1620,
        y: 335,
        w: 110,
        h: 20,
        prevX: 1620,
        prevY: 335,
        baseX: 1620,
        baseY: 335,
        rangeX: 145,
        rangeY: 0,
        speed: 1.5,
        phase: 0,
      },
      {
        // 穴3を渡る上下移動リフト
        x: 2975,
        y: 295,
        w: 100,
        h: 20,
        prevX: 2975,
        prevY: 295,
        baseX: 2975,
        baseY: 292,
        rangeX: 0,
        rangeY: 62,
        speed: 1.8,
        phase: 0,
      },
    ];

    // 中間チェックポイント旗（触れるとミス時の復帰地点になる）
    checkpoint = {
      x: 1960,
      y: GROUND_Y - 78,
      w: 24,
      h: 78,
      activated: false,
    };

    // 右端のゴールフラッグ
    goalFlag = {
      x: 3810,
      y: GROUND_Y - 190,
      w: 20,
      h: 190,
    };

    // 左右にゆっくり歩く敵（クリボー風）
    enemies = [
      { x: 520, y: GROUND_Y - 30, w: 30, h: 30, vx: -65, alive: true, squashTimer: 0 },
      { x: 760, y: GROUND_Y - 30, w: 30, h: 30, vx: 65, alive: true, squashTimer: 0 },
      { x: 1220, y: GROUND_Y - 30, w: 30, h: 30, vx: 75, alive: true, squashTimer: 0 },
      { x: 1450, y: GROUND_Y - 30, w: 30, h: 30, vx: -75, alive: true, squashTimer: 0 },
      { x: 2450, y: GROUND_Y - 30, w: 30, h: 30, vx: -80, alive: true, squashTimer: 0 },
      { x: 2610, y: GROUND_Y - 30, w: 30, h: 30, vx: 70, alive: true, squashTimer: 0 },
      { x: 3620, y: GROUND_Y - 30, w: 30, h: 30, vx: -85, alive: true, squashTimer: 0 },
    ];

    // コイン配置
    const coinCoords = [
      // スタート付近
      [210, 330], [250, 330], [290, 330],
      [370, 250], [410, 250],
      [590, 215], [625, 215],
      // 穴1のジャンプ軌道
      [965, 290], [1000, 290],
      // 空中足場
      [1190, 245], [1230, 245],
      [1380, 180], [1420, 180],
      // リフト1の上
      [1720, 275], [1765, 275],
      // 階段と上空足場
      [2255, 225], [2425, 190], [2460, 190], [2495, 190],
      // 縦リフト後の高台
      [3160, 175], [3200, 175],
      // ゴール前階段
      [3395, 265], [3440, 235], [3490, 200],
    ];

    coins = coinCoords.map(([x, y]) => ({
      x,
      y,
      r: 12,
      collected: false,
    }));

    createClouds();
  }

  // -------------------------------------------------------------------
  // 6. 当たり判定・エフェクト用ヘルパー
  // -------------------------------------------------------------------
  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 70 + Math.random() * 140;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 4 + Math.random() * 4,
        color,
        life: 0.45,
        maxLife: 0.45,
      });
    }
  }

  // どの地面・足場の上にいるか確認（敵が穴の端で折り返すために使用）
  function hasSolidBelow(x, y) {
    for (const p of platforms) {
      if (x >= p.x && x <= p.x + p.w && Math.abs(y - p.y) < 10) {
        return true;
      }
    }
    return false;
  }

  // -------------------------------------------------------------------
  // 7. 画面遷移・ダメージ処理
  // -------------------------------------------------------------------
  function startGame() {
    sound.unlock();
    initStage();
    gameState = "playing";
    titleOverlay.classList.add("hidden");
    resultOverlay.classList.add("hidden");
    sound.startBgm();
  }

  function finishGame(isClear, reason = "") {
    gameState = isClear ? "clear" : "gameover";
    gameOverReason = reason;

    const elapsedSeconds = Math.max(0, Math.round((INITIAL_TIME - timeLeft) * 10) / 10);

    if (isClear) {
      // クリア時は残り時間ボーナスを加算
      const timeBonus = Math.floor(timeLeft) * 5;
      score += 500 + timeBonus;
      sound.playClear();
      resultSub.textContent = "CONGRATULATIONS!";
      resultHeading.textContent = "STAGE CLEAR!";
      resultHeading.className = "overlay-heading clear";
    } else {
      sound.playGameOver();
      resultSub.textContent = reason || "残念…！";
      resultHeading.textContent = "GAME OVER";
      resultHeading.className = "overlay-heading gameover";
    }

    resultScore.textContent = `${score} 点`;
    resultTime.textContent = `${elapsedSeconds.toFixed(1)} 秒`;
    resultCoins.textContent = `${coinsCollected} / ${coins.length}`;
    resultOverlay.classList.remove("hidden");
  }

  function quitToTitle() {
    sound.stopBgm();
    initStage();
    gameState = "title";
    resultOverlay.classList.add("hidden");
    titleOverlay.classList.remove("hidden");
  }

  function damagePlayer(fromPit = false) {
    lives -= 1;
    sound.playHit();

    if (lives <= 0) {
      lives = 0;
      finishGame(false, fromPit ? "穴に落ちてしまった…" : "敵にぶつかってしまった…");
      return;
    }

    if (fromPit) {
      // 穴に落ちた場合は、スタート地点または中間フラッグからやり直し
      player.x = respawnPoint.x;
      player.y = respawnPoint.y;
      player.vx = 0;
      player.vy = 0;
      player.invincibleTimer = 1.6;
    } else {
      // 敵に横から触れた場合は無敵時間＋少し後ろに弾かれる
      player.invincibleTimer = 1.6;
      player.vy = -260;
      player.vx = -player.facing * 160;
    }
  }

  // -------------------------------------------------------------------
  // 8. 毎フレームの更新処理（物理演算・AI・当たり判定）
  // -------------------------------------------------------------------
  function updateMovingPlatforms(dt) {
    for (const mp of movingPlatforms) {
      mp.prevX = mp.x;
      mp.prevY = mp.y;
      mp.phase += mp.speed * dt;
      // 0 〜 1 を往復する滑らかな動き
      const ratio = (Math.sin(mp.phase - Math.PI / 2) + 1) / 2;
      mp.x = mp.baseX + mp.rangeX * ratio;
      mp.y = mp.baseY + mp.rangeY * ratio;
    }
  }

  function updatePlayer(dt) {
    // 動く床に乗っていた場合、床の移動量だけプレイヤーも一緒に運ぶ
    for (const mp of movingPlatforms) {
      const standingOnLift =
        player.onGround &&
        player.x + player.w > mp.prevX &&
        player.x < mp.prevX + mp.w &&
        Math.abs(player.y + player.h - mp.prevY) <= 4;

      if (standingOnLift) {
        player.x += mp.x - mp.prevX;
        player.y += mp.y - mp.prevY;
      }
    }

    // 無敵時間のカウントダウン
    if (player.invincibleTimer > 0) {
      player.invincibleTimer = Math.max(0, player.invincibleTimer - dt);
    }

    // コヨーテタイム & ジャンプ先行入力（操作感を良くするための小さな猶予）
    if (player.onGround) {
      player.coyoteTimer = 0.08;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (input.jumpJustPressed) {
      player.jumpBufferTimer = 0.09;
      input.jumpJustPressed = false;
    } else {
      player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
    }

    // 左右の移動速度を計算
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const maxSpeed = input.dash ? DASH_SPEED : WALK_SPEED;
    const targetVx = moveDir * maxSpeed;

    if (moveDir !== 0) {
      player.facing = moveDir;
      player.walkAnim += dt * (input.dash ? 16 : 11);
    }

    // 地上と空中で少しだけ加減速の滑らかさを調整
    const accel = player.onGround ? 1800 : 1200;
    if (player.vx < targetVx) {
      player.vx = Math.min(targetVx, player.vx + accel * dt);
    } else if (player.vx > targetVx) {
      player.vx = Math.max(targetVx, player.vx - accel * dt);
    }

    // 1段ジャンプ判定
    if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
      player.vy = JUMP_VELOCITY;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBufferTimer = 0;
      sound.playJump();
      spawnParticles(player.x + player.w / 2, player.y + player.h, "#ffffff", 5);
    }

    // ジャンプボタンを途中で離すと小ジャンプになる
    if (!input.jumpHeld && player.vy < -220) {
      player.vy += GRAVITY * 1.4 * dt;
    }

    // 重力を加える
    player.vy = Math.min(900, player.vy + GRAVITY * dt);

    const allSolids = [...platforms, ...movingPlatforms];
    const prevBottom = player.y + player.h;

    // --- X軸の移動と壁衝突判定 ---
    player.x += player.vx * dt;
    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    }
    if (player.x + player.w > WORLD_WIDTH) {
      player.x = WORLD_WIDTH - player.w;
      player.vx = 0;
    }

    for (const s of allSolids) {
      if (rectsOverlap(player, s)) {
        if (player.vx > 0) {
          player.x = s.x - player.w;
          player.vx = 0;
        } else if (player.vx < 0) {
          player.x = s.x + s.w;
          player.vx = 0;
        }
      }
    }

    // --- Y軸の移動と床・天井衝突判定 ---
    player.y += player.vy * dt;
    player.onGround = false;

    for (const s of allSolids) {
      if (rectsOverlap(player, s)) {
        if (player.vy >= 0) {
          player.y = s.y - player.h;
          player.vy = 0;
          player.onGround = true;
        } else if (player.vy < 0) {
          player.y = s.y + s.h;
          player.vy = 0;
        }
      }
    }

    // 穴に落ちた判定
    if (player.y > CANVAS_HEIGHT + 40) {
      damagePlayer(true);
      return;
    }

    // 中間チェックポイント判定
    if (!checkpoint.activated && rectsOverlap(player, checkpoint)) {
      checkpoint.activated = true;
      respawnPoint = { x: checkpoint.x - 10, y: GROUND_Y - player.h };
      score += 150;
      sound.playCheckpoint();
      spawnParticles(checkpoint.x + 12, checkpoint.y + 18, "#22c55e", 12);
    }

    // コイン取得判定
    for (const coin of coins) {
      if (coin.collected) continue;
      const coinBox = {
        x: coin.x - coin.r,
        y: coin.y - coin.r,
        w: coin.r * 2,
        h: coin.r * 2,
      };
      if (rectsOverlap(player, coinBox)) {
        coin.collected = true;
        coinsCollected += 1;
        score += 50;
        sound.playCoin();
        spawnParticles(coin.x, coin.y, "#facc15", 8);
      }
    }

    // 敵との当たり判定（上から踏む vs 横から触れる）
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      if (rectsOverlap(player, enemy)) {
        const isStomp = player.vy > 0 && prevBottom <= enemy.y + enemy.h * 0.65;
        if (isStomp) {
          enemy.alive = false;
          enemy.squashTimer = 0.35;
          player.vy = STOMP_BOUNCE;
          score += 100;
          sound.playStomp();
          spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, "#fb923c", 10);
        } else if (player.invincibleTimer <= 0) {
          damagePlayer(false);
          if (gameState !== "playing") return;
        }
      }
    }

    // ゴールフラッグ到達判定
    if (rectsOverlap(player, goalFlag)) {
      spawnParticles(goalFlag.x + 10, goalFlag.y + 40, "#facc15", 20);
      finishGame(true);
    }
  }

  function updateEnemies(dt) {
    for (const enemy of enemies) {
      if (!enemy.alive) {
        if (enemy.squashTimer > 0) {
          enemy.squashTimer = Math.max(0, enemy.squashTimer - dt);
        }
        continue;
      }

      enemy.x += enemy.vx * dt;

      // ステージ端またはブロック・階段に当たったら折り返す
      for (const p of platforms) {
        if (rectsOverlap(enemy, p)) {
          if (enemy.vx > 0) {
            enemy.x = p.x - enemy.w;
          } else {
            enemy.x = p.x + p.w;
          }
          enemy.vx *= -1;
        }
      }

      // 穴に落ちないように足元の先を確認して折り返す
      const lookAheadX = enemy.vx > 0 ? enemy.x + enemy.w + 2 : enemy.x - 2;
      if (!hasSolidBelow(lookAheadX, enemy.y + enemy.h)) {
        enemy.vx *= -1;
      }
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 400 * dt;
      pt.life -= dt;
      if (pt.life <= 0) {
        particles.splice(i, 1);
      }
    }
  }

  function updateCamera() {
    // プレイヤーを画面の少し左寄り（x=280付近）に保ち、左右どちらにも追従する
    const targetCameraX = player.x - 280;
    cameraX = Math.max(0, Math.min(WORLD_WIDTH - CANVAS_WIDTH, targetCameraX));
  }

  function updateGame(dt) {
    elapsedAnim += dt;
    if (gameState !== "playing") return;

    // 残り時間カウントダウン
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      finishGame(false, "時間切れになってしまった…");
      return;
    }

    updateMovingPlatforms(dt);
    updateEnemies(dt);
    updatePlayer(dt);
    updateParticles(dt);
    updateCamera();
  }

  // -------------------------------------------------------------------
  // 9. 描画処理（背景・ステージ・キャラ・HUD）
  // -------------------------------------------------------------------
  function drawCloud(x, y, scale) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.beginPath();
    ctx.arc(x, y, 20 * scale, 0, Math.PI * 2);
    ctx.arc(x + 18 * scale, y - 8 * scale, 24 * scale, 0, Math.PI * 2);
    ctx.arc(x + 40 * scale, y, 19 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBackground() {
    // 青空グラデーション
    const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    sky.addColorStop(0, "#38bdf8");
    sky.addColorStop(0.7, "#bae6fd");
    sky.addColorStop(1, "#e0f2fe");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 遠景の緑の丘（パララックス：手前よりゆっくり動く）
    ctx.fillStyle = "#86efac";
    for (let hx = -200; hx < WORLD_WIDTH; hx += 340) {
      const screenX = hx - cameraX * 0.35;
      ctx.beginPath();
      ctx.arc(screenX + 120, GROUND_Y + 40, 140, Math.PI, 0);
      ctx.fill();
    }

    // 雲
    for (const c of clouds) {
      drawCloud(c.x - cameraX * 0.5, c.y, c.scale);
    }
  }

  function drawPlatforms() {
    for (const p of platforms) {
      const sx = p.x - cameraX;
      if (sx + p.w < -40 || sx > CANVAS_WIDTH + 40) continue;

      if (p.kind === "ground") {
        // 土の部分
        ctx.fillStyle = "#b45309";
        ctx.fillRect(sx, p.y, p.w, p.h);
        // 草原の上面
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(sx, p.y, p.w, 14);
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(sx, p.y + 12, p.w, 4);
      } else if (p.kind === "brick") {
        // 浮いているブロック
        ctx.fillStyle = "#ea580c";
        ctx.fillRect(sx, p.y, p.w, p.h);
        ctx.strokeStyle = "#9a3412";
        ctx.lineWidth = 2;
        ctx.strokeRect(sx, p.y, p.w, p.h);
        // ブロックの模様
        for (let bx = sx + 28; bx < sx + p.w - 6; bx += 28) {
          ctx.beginPath();
          ctx.moveTo(bx, p.y);
          ctx.lineTo(bx, p.y + p.h);
          ctx.stroke();
        }
      } else {
        // 階段ブロック
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(sx, p.y, p.w, p.h);
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.strokeRect(sx, p.y, p.w, p.h);
      }
    }

    // 動く床（リフト）
    for (const mp of movingPlatforms) {
      const sx = mp.x - cameraX;
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.roundRect(sx, mp.y, mp.w, mp.h, 8);
      ctx.fill();
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawCheckpointAndGoal() {
    // 中間チェックポイント旗
    const cx = checkpoint.x - cameraX;
    ctx.fillStyle = "#334155";
    ctx.fillRect(cx + 4, checkpoint.y, 6, checkpoint.h);

    ctx.fillStyle = checkpoint.activated ? "#22c55e" : "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(cx + 10, checkpoint.y + 6);
    ctx.lineTo(cx + 42, checkpoint.y + 18);
    ctx.lineTo(cx + 10, checkpoint.y + 32);
    ctx.closePath();
    ctx.fill();

    // ゴールフラッグとゴールゲート
    const gx = goalFlag.x - cameraX;
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(gx + 6, goalFlag.y, 8, goalFlag.h);

    // 頂上の丸玉
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(gx + 10, goalFlag.y, 10, 0, Math.PI * 2);
    ctx.fill();

    // はためくゴール旗
    const wave = Math.sin(elapsedAnim * 6) * 4;
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(gx + 14, goalFlag.y + 14);
    ctx.lineTo(gx + 76, goalFlag.y + 28 + wave);
    ctx.lineTo(gx + 14, goalFlag.y + 46);
    ctx.closePath();
    ctx.fill();

    // ゴールの小さな城/ゲート
    const houseX = gx + 70;
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(houseX, GROUND_Y - 76, 86, 76);
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(houseX - 8, GROUND_Y - 76);
    ctx.lineTo(houseX + 43, GROUND_Y - 118);
    ctx.lineTo(houseX + 94, GROUND_Y - 76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(houseX + 27, GROUND_Y - 46, 32, 46, [16, 16, 0, 0]);
    ctx.fill();
  }

  function drawCoins() {
    for (const coin of coins) {
      if (coin.collected) continue;
      const sx = coin.x - cameraX;
      if (sx < -30 || sx > CANVAS_WIDTH + 30) continue;

      const bob = Math.sin(elapsedAnim * 4 + coin.x * 0.05) * 4;
      const cy = coin.y + bob;

      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(sx, cy, coin.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ca8a04";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.fillRect(sx - 2, cy - 6, 4, 12);
    }
  }

  function drawEnemies() {
    for (const e of enemies) {
      const sx = e.x - cameraX;
      if (sx + e.w < -40 || sx > CANVAS_WIDTH + 40) continue;

      if (!e.alive) {
        if (e.squashTimer > 0) {
          // 踏まれてぺしゃんこになる演出
          ctx.fillStyle = "#92400e";
          ctx.beginPath();
          ctx.roundRect(sx - 4, e.y + e.h - 10, e.w + 8, 10, 4);
          ctx.fill();
        }
        continue;
      }

      // 丸っこい体
      ctx.fillStyle = "#b45309";
      ctx.beginPath();
      ctx.roundRect(sx, e.y + 4, e.w, e.h - 6, 10);
      ctx.fill();

      // 眉毛と目（ちょっと怒り顔）
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(sx + 9, e.y + 15, 4, 0, Math.PI * 2);
      ctx.arc(sx + 21, e.y + 15, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(sx + 9, e.y + 15, 2, 0, Math.PI * 2);
      ctx.arc(sx + 21, e.y + 15, 2, 0, Math.PI * 2);
      ctx.fill();

      // 足
      const step = Math.sin(elapsedAnim * 10 + e.x) * 2;
      ctx.fillStyle = "#451a03";
      ctx.fillRect(sx + 4, e.y + e.h - 5 + step, 8, 5);
      ctx.fillRect(sx + 18, e.y + e.h - 5 - step, 8, 5);
    }
  }

  function drawPlayer() {
    // 無敵時間中は点滅表示する
    if (player.invincibleTimer > 0 && Math.floor(player.invincibleTimer * 14) % 2 === 0) {
      return;
    }

    const sx = player.x - cameraX;
    const sy = player.y;

    // 歩くときの足のアニメーション
    const isMoving = Math.abs(player.vx) > 20 && player.onGround;
    const footOffset = isMoving ? Math.sin(player.walkAnim) * 4 : 0;

    // 足（丸みのある靴）
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(sx + 4, sy + player.h - 8 + footOffset, 10, 8, 4);
    ctx.roundRect(sx + 18, sy + player.h - 8 - footOffset, 10, 8, 4);
    ctx.fill();

    // 胴体（四角と丸を組み合わせたかわいいシルエット）
    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.roundRect(sx + 2, sy + 14, player.w - 4, 18, 7);
    ctx.fill();

    // 頭（丸い顔）
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(sx + player.w / 2, sy + 12, 12, 0, Math.PI * 2);
    ctx.fill();

    // 赤い帽子
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(sx + player.w / 2, sy + 9, 12, Math.PI, 0);
    ctx.fill();
    // 帽子のつば（向きに合わせる）
    ctx.fillRect(
      player.facing === 1 ? sx + 14 : sx + 2,
      sy + 7,
      16,
      4
    );

    // 目（進行方向を見る）
    const eyeX = player.facing === 1 ? sx + 20 : sx + 12;
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(eyeX, sy + 13, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawParticles() {
    for (const pt of particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - cameraX, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud() {
    // 上部に半透明のステータスバーを描画
    ctx.fillStyle = "rgba(15, 23, 42, 0.58)";
    ctx.beginPath();
    ctx.roundRect(12, 10, CANVAS_WIDTH - 24, 38, 12);
    ctx.fill();

    ctx.font = "bold 16px sans-serif";
    ctx.textBaseline = "middle";

    // 左：残機（ハート）
    const hearts = "❤️".repeat(lives) + "🤍".repeat(Math.max(0, INITIAL_LIVES - lives));
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.fillText(`残機: ${hearts}`, 26, 29);

    // 中央：スコア & コイン
    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.fillText(`コイン: ${coinsCollected}/${coins.length}   スコア: ${score}`, CANVAS_WIDTH / 2, 29);

    // 右：残り時間（500sからカウントダウン）
    ctx.textAlign = "right";
    ctx.fillStyle = timeLeft <= 30 ? "#fca5a5" : "#ffffff";
    ctx.fillText(`タイム: ${Math.ceil(timeLeft)}s`, CANVAS_WIDTH - 26, 29);
  }

  function render() {
    drawBackground();
    drawPlatforms();
    drawCheckpointAndGoal();
    drawCoins();
    drawEnemies();
    drawPlayer();
    drawParticles();
    drawHud();
  }

  // -------------------------------------------------------------------
  // 10. メインゲームループ & ボタンイベント登録
  // -------------------------------------------------------------------
  let lastTimestamp = 0;

  function gameLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    // タブ切り替えなどで時間が飛びすぎないように最大 0.05 秒に制限
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;

    updateGame(dt);
    render();
    window.requestAnimationFrame(gameLoop);
  }

  startBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    startGame();
  });
  retryBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    startGame();
  });
  quitBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    quitToTitle();
  });

  soundToggleBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    sound.unlock();
    const nextEnabled = !sound.enabled;
    sound.setEnabled(nextEnabled);
    soundToggleBtn.textContent = nextEnabled ? "🔊 音: ON" : "🔇 音: OFF";
    if (nextEnabled && gameState === "playing") {
      sound.startBgm();
    }
  });

  // 初期状態でステージを描画し、ループを開始する
  initStage();
  window.requestAnimationFrame(gameLoop);
})();
