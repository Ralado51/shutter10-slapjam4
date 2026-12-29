// SHUTTER 10 — Core 10-Second Long-Exposure Comedy Engine & Optical Viewfinder Renderer

import { COMMISSIONS } from "./commissions.js";
import { LongExposurePlate } from "./exposure.js";
import {
  drawPigeon,
  drawBee,
  drawChampagneBucket,
  drawDivaOperaHat,
  drawStageRival,
  drawBrassBirdie,
  drawCrystalBall,
  drawVictorianGhost,
  drawPedestalStand,
  drawDrapedParlorTable,
} from "./sprites.js";

export const LOGICAL_W = 720;
export const LOGICAL_H = 1280;

// Exact 3:4 portrait ground-glass optical viewfinder rectangle
export const VF_X = 36;
export const VF_Y = 160;
export const VF_W = 648;
export const VF_H = 864;

export const EXPOSURE_DURATION = 10.0;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

export class ShutterGame {
  constructor(canvas, assets, audio, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.assets = assets;
    this.audio = audio;
    this.callbacks = callbacks;

    this.dpr = 1;
    this.resize();

    this.plate = new LongExposurePlate();
    this.mode = "title"; // title | ready | exposing | flash | developed
    this.commissionIndex = 0;
    this.commission = COMMISSIONS[0];

    // Stored gallery results per commission id: { dataUrl, clarity, stars, quote }
    this.gallery = {};
    this.savedStats = this._loadSavedStats();

    // Exposure timers
    this.elapsed = 0;
    this.sampleTimer = 0;
    this.lastHalfSec = -1;
    this.flashTimer = 0;
    this.flashAlpha = 0;
    this.animTime = 0;

    // Live Clarity & Blur Blame Tracker (for specific hilarious quotes!)
    this.clarity = 100;
    this.blurPenalty = {
      toupee: 0,
      cat: 0,
      pigeon: 0,
      cake: 0,
      champagne: 0,
      bee: 0,
      divaHat: 0,
      blink: 0,
      rival: 0,
      uncle: 0,
      baby: 0,
      crystalBall: 0,
      ghost: 0,
    };

    // Active multi-touch / pointer map (pointerId -> { x, y, vx, vy, down, startX, startY })
    this.pointers = new Map();
    this.swipeTrails = [];

    // Dynamic commission state
    this.state = null;

    // Visual FX
    this.particles = [];
    this.callouts = [];
    this.windStreaks = [];
    this.smokePuffs = [];
    this.shake = 0;

    this._initCommissionState();
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(LOGICAL_W * this.dpr);
    this.canvas.height = Math.round(LOGICAL_H * this.dpr);
  }

  _loadSavedStats() {
    try {
      const raw = window.localStorage.getItem("shutter10_slapjam4_v1");
      if (raw) return JSON.parse(raw);
    } catch {
      // Safe fallback in private windows
    }
    return {};
  }

  _saveStats() {
    try {
      window.localStorage.setItem("shutter10_slapjam4_v1", JSON.stringify(this.savedStats));
    } catch {
      // Ignore private-window storage errors
    }
  }

  selectCommission(index) {
    this.commissionIndex = clamp(index, 0, COMMISSIONS.length - 1);
    this.commission = COMMISSIONS[this.commissionIndex];
    this.mode = "ready";
    this._initCommissionState();
    this._emitHUD();
  }

  startFromTitle() {
    let first = 0;
    for (let i = 0; i < COMMISSIONS.length; i++) {
      if (!this.savedStats[COMMISSIONS[i].id]) {
        first = i;
        break;
      }
    }
    this.selectCommission(first);
  }

  returnToTitle() {
    this.mode = "title";
    this.commissionIndex = 0;
    this.commission = COMMISSIONS[0];
    this._initCommissionState();
    this._emitHUD();
  }

  beginExposure() {
    if (this.mode !== "ready") return;
    this._initCommissionState();
    this.plate.reset();
    this.mode = "exposing";
    this.elapsed = 0;
    this.sampleTimer = 0;
    this.lastHalfSec = -1;
    this.clarity = 100;
    this.audio.playShutterOpen();
    // Capture t=0 initial crisp frame
    this.plate.captureFrame((c, w, h) => this._renderStudioScene(c, w, h, true));
    this._emitHUD();
  }

  abortExposure() {
    if (this.mode !== "exposing") return;
    this.mode = "ready";
    this._initCommissionState();
    this._emitHUD();
  }

  _initCommissionState() {
    const hz = this.commission.hazards;
    this.clarity = 100;
    this.elapsed = 0;
    this.flashAlpha = 0;
    this.shake = 0;
    this.particles = [];
    this.callouts = [];
    this.windStreaks = [];
    this.smokePuffs = [];
    this.swipeTrails = [];

    for (const k of Object.keys(this.blurPenalty)) this.blurPenalty[k] = 0;

    this.state = {
      // Toupee (Duke in Plate 01 & Plate 05)
      toupeeLift: 0, // 0..1
      toupeeVel: 0,
      toupeeTilt: 0,
      toupeeHeld: false,
      gustActive: false,
      gustDir: 1,
      gustSoundPlayed: new Set(),

      // Persian Cat sneeze
      catSneezeCharge: 0, // 0..1 (explodes at 1!)
      catSneezingTimer: 0,
      catTriggersDone: new Set(),

      // Royal Wedding Cake tilt
      cakeAngle: 0, // radians, target 0
      cakeVel: 0,
      cakeHeld: false,

      // Champagne bottle fizz
      champagneFizz: 0, // 0..1
      champagneEruptTimer: 0,
      champagneTriggersDone: new Set(),

      // Opera Diva slipping hat
      hatSlip: 0, // -1..1
      hatHeld: false,

      // Opera Diva blink & Watch-the-Birdie
      blinkCharge: 0, // 0..1 (eyes close at 1!)
      eyesClosedTimer: 0,
      birdieBounce: 0,
      blinkTriggersDone: new Set(),

      // Great-Uncle Barnaby snoozing tilt
      uncleTilt: 0, // radians (-0.65..0.65)
      uncleHeld: false,

      // Baby Pip fussing
      babyFuss: 0, // 0..1
      babyCryTimer: 0,
      babyTriggersDone: new Set(),

      // Haunted Séance floating crystal ball
      orbFloat: 0, // 0..1
      orbHeld: false,

      // Spawned flying / peeking intruders
      intruders: [],
      spawnedIntruders: new Set(),
    };

    // Pre-seed subtle idle wind streaks when on title screen
    if (this.mode === "title" && hz.toupee) {
      this.state.toupeeLift = 0.25;
    }
  }

  // ---------------- POINTER / MULTI-TOUCH GESTURES ----------------
  handlePointerDown(id, lx, ly) {
    this.audio.unlock();
    const p = { id, x: lx, y: ly, px: lx, py: ly, vx: 0, vy: 0, startX: lx, startY: ly };
    this.pointers.set(id, p);

    if (this.mode !== "exposing") return;

    // Convert logical stage coordinates to normalized viewfinder coords (0..1)
    const nx = (lx - VF_X) / VF_W;
    const ny = (ly - VF_Y) / VF_H;
    if (nx < -0.05 || nx > 1.05 || ny < -0.05 || ny > 1.05) return;

    this._checkTapInteractions(nx, ny);
  }

  handlePointerMove(id, lx, ly) {
    const p = this.pointers.get(id);
    if (!p) return;
    p.vx = lx - p.x;
    p.vy = ly - p.y;
    p.px = p.x;
    p.py = p.y;
    p.x = lx;
    p.y = ly;

    if (this.mode !== "exposing") return;

    const speed = Math.hypot(p.vx, p.vy);
    if (speed > 4) {
      this.swipeTrails.push({ x1: p.px, y1: p.py, x2: p.x, y2: p.y, life: 0.22 });
    }

    const nx = (lx - VF_X) / VF_W;
    const ny = (ly - VF_Y) / VF_H;
    this._checkSwipeIntruders(nx, ny, p.vx, p.vy, speed);
  }

  handlePointerUp(id) {
    this.pointers.delete(id);
  }

  _checkTapInteractions(nx, ny) {
    const hz = this.commission.hazards;
    const st = this.state;

    // 1) Tap Persian Cat to cancel sneeze!
    if (hz.cat?.active && st.catSneezeCharge > 0.08 && st.catSneezingTimer <= 0) {
      if (dist(nx, ny, hz.cat.x, hz.cat.y - 0.02) < 0.16) {
        st.catSneezeCharge = 0;
        this.audio.playBoop(true);
        this._spawnCallout(hz.cat.x, hz.cat.y - 0.13, "BOOP! SOOTHED", "#7ee0a8");
        this._spawnSparkles(hz.cat.x, hz.cat.y - 0.04, "#f4d48c", 10);
        return;
      }
    }

    // 2) Tap Champagne Cork to stop fizz!
    if (hz.champagne?.active && st.champagneFizz > 0.08 && st.champagneEruptTimer <= 0) {
      if (dist(nx, ny, hz.champagne.x, hz.champagne.y - 0.08) < 0.17) {
        st.champagneFizz = Math.max(0, st.champagneFizz - 0.65);
        this.audio.playBoop(false);
        this._spawnCallout(hz.champagne.x, hz.champagne.y - 0.2, "CORKED!", "#7ee0a8");
        this._spawnSparkles(hz.champagne.x, hz.champagne.y - 0.12, "#f4d48c", 8);
        return;
      }
    }

    // 3) Tap Brass "Watch the Birdie!" (or Madame Velvet's face!) to cancel blink!
    if (hz.blink?.active && (st.blinkCharge > 0.08 || st.eyesClosedTimer > 0)) {
      const hitBirdie = dist(nx, ny, 0.86, 0.14) < 0.13;
      const hitFace = dist(nx, ny, 0.5, 0.44) < 0.17;
      if (hitBirdie || hitFace) {
        st.blinkCharge = 0;
        st.eyesClosedTimer = 0;
        st.birdieBounce = 1.0;
        this.audio.playBoop(true);
        this._spawnCallout(0.5, 0.34, "CHEEP! WIDE AWAKE!", "#f4d48c");
        this._spawnSparkles(0.86, 0.14, "#f4d48c", 10);
        return;
      }
    }

    // 4) Tap Baby Pip / brass rattle to restore angelic smile!
    if (hz.baby?.active && (st.babyFuss > 0.08 || st.babyCryTimer > 0)) {
      if (dist(nx, ny, hz.baby.x, hz.baby.y - 0.02) < 0.18) {
        st.babyFuss = 0;
        st.babyCryTimer = 0;
        this.audio.playBoop(true);
        this._spawnCallout(hz.baby.x, hz.baby.y - 0.16, "GIGGLE!", "#7ee0a8");
        this._spawnSparkles(hz.baby.x, hz.baby.y - 0.05, "#f4d48c", 10);
        return;
      }
    }

    // 5) Generous tap-flick fallback on intruders (makes mouse & frantic tapping feel awesome!)
    for (const intr of st.intruders) {
      if (intr.dismissed) continue;
      if (dist(nx, ny, intr.x, intr.y) < 0.15) {
        const pushDir = intr.x < 0.5 ? -1 : 1;
        this._dismissIntruder(intr, pushDir * 1.4, -0.5);
        return;
      }
    }
  }

  _checkSwipeIntruders(nx, ny, vx, vy, speed) {
    if (speed < 5) return;
    const st = this.state;
    for (const intr of st.intruders) {
      if (intr.dismissed) continue;
      if (dist(nx, ny, intr.x, intr.y) < 0.16) {
        const mag = Math.max(1, speed);
        this._dismissIntruder(intr, (vx / mag) * 1.8, (vy / mag) * 1.4 - 0.3);
      }
    }
  }

  _dismissIntruder(intr, dvx, dvy) {
    intr.dismissed = true;
    intr.vx = dvx;
    intr.vy = dvy;
    intr.spin = (dvx >= 0 ? 1 : -1) * 11;
    this.audio.playFlick();

    const words = {
      pigeon: "SHOO!",
      bee: "SWAT!",
      rival: "BACKSTAGE!",
      ghost: "BANISHED!",
    };
    const col = intr.type === "ghost" ? "#a8f0dc" : "#f4d48c";
    this._spawnCallout(intr.x, intr.y - 0.08, words[intr.type] || "GONE!", col);
    this._spawnSparkles(intr.x, intr.y, col, 12);
  }

  // ---------------- FIXED-STEP SIMULATION ----------------
  update(dt) {
    this.animTime += dt;
    this._updateFX(dt);

    if (this.mode === "title") {
      // Gentle comical preview animation behind the studio signboard
      const t = this.animTime;
      this.state.toupeeLift = Math.max(0, Math.sin(t * 2.1) * 0.45);
      this.state.toupeeTilt = this.state.toupeeLift * 0.42;
      return;
    }

    if (this.mode === "flash") {
      this.flashTimer += dt;
      this.flashAlpha = Math.max(0, 1 - this.flashTimer / 0.65);
      if (this.flashTimer >= 0.65) {
        this._finishDevelopment();
      }
      return;
    }

    if (this.mode !== "exposing") return;

    this.elapsed += dt;
    const t = this.elapsed;

    // Mechanical exposure clock tick every 0.5s
    const halfSec = Math.floor(t * 2);
    if (halfSec > this.lastHalfSec && t < EXPOSURE_DURATION) {
      this.lastHalfSec = halfSec;
      const rem = EXPOSURE_DURATION - t;
      this.audio.playTick(halfSec % 2 === 0, rem <= 3.05);
    }

    // Update all active hazards & compute instantaneous blur rate
    const alertMsg = this._stepHazards(dt, t);

    // Sample REAL optical long-exposure plate at ~12 Hz (~120 equal-weight frames across 10s!)
    this.sampleTimer += dt;
    if (this.sampleTimer >= 1 / 12) {
      this.sampleTimer -= 1 / 12;
      this.plate.captureFrame((c, w, h) => this._renderStudioScene(c, w, h, true));
    }

    if (this.callbacks.onLiveUpdate) {
      this.callbacks.onLiveUpdate({
        elapsed: this.elapsed,
        remaining: Math.max(0, EXPOSURE_DURATION - this.elapsed),
        clarity: Math.round(this.clarity),
        alertMsg,
      });
    }

    // 10.00 SECONDS COMPLETE -> MAGNESIUM FLASH EXPLOSION!
    if (this.elapsed >= EXPOSURE_DURATION) {
      this.elapsed = EXPOSURE_DURATION;
      this.plate.captureFrame((c, w, h) => this._renderStudioScene(c, w, h, true));
      this._triggerMagnesiumFlash();
    }
  }

  _stepHazards(dt, t) {
    const hz = this.commission.hazards;
    const st = this.state;
    const activePointers = Array.from(this.pointers.values()).map((p) => ({
      nx: (p.x - VF_X) / VF_W,
      ny: (p.y - VF_Y) / VF_H,
    }));

    const isHoldingNear = (tx, ty, rad) =>
      activePointers.some((pt) => dist(pt.nx, pt.ny, tx, ty) < rad);

    let alertMsg = "";
    let blurRate = 0;

    // 1) LORD PEMBERTON'S TOUPEE + STUDIO DRAFTS
    if (hz.toupee?.active) {
      const duke = this.commission.subjects.find((s) => s.type === "duke") || { x: 0.42, y: 0.72, scale: 0.98 };
      const wigX = duke.x + st.toupeeLift * st.gustDir * 0.05;
      const wigY = duke.y - 0.285 * duke.scale - st.toupeeLift * 0.14;

      let activeGust = null;
      hz.toupee.gusts.forEach((g, idx) => {
        if (t >= g.start && t <= g.end) {
          activeGust = g;
          if (!st.gustSoundPlayed.has(idx)) {
            st.gustSoundPlayed.add(idx);
            this.audio.playWind();
          }
        }
      });

      st.gustActive = !!activeGust;
      if (activeGust) {
        st.gustDir = activeGust.dir;
        if (Math.random() < 0.32) {
          this.windStreaks.push({
            x: activeGust.dir > 0 ? -0.1 : 1.1,
            y: 0.12 + Math.random() * 0.35,
            dir: activeGust.dir,
            len: 0.16 + Math.random() * 0.18,
            life: 0.55,
          });
        }
      }

      const wasHeld = st.toupeeHeld;
      st.toupeeHeld = isHoldingNear(wigX, wigY, 0.19);
      if (st.toupeeHeld && !wasHeld) this.audio.playSteady();

      if (st.toupeeHeld) {
        st.toupeeLift = Math.max(0, st.toupeeLift - dt * 2.6);
      } else if (activeGust) {
        st.toupeeLift = Math.min(1, st.toupeeLift + dt * 0.85 * activeGust.strength);
      } else {
        st.toupeeLift = Math.max(0, st.toupeeLift - dt * 0.55);
      }
      st.toupeeTilt = st.toupeeLift * 0.58 * st.gustDir + Math.sin(t * 14) * st.toupeeLift * 0.08;

      if (st.toupeeLift > 0.15) {
        const pen = st.toupeeLift * 9.5 * dt;
        blurRate += pen;
        this.blurPenalty.toupee += pen;
        if (!alertMsg) alertMsg = "HOLD THE TOUPEE DOWN!";
      }
    }

    // 2) PERSIAN CAT SNEEZE
    if (hz.cat?.active) {
      hz.cat.sneezes.forEach((sTime, idx) => {
        if (t >= sTime && !st.catTriggersDone.has(idx)) {
          st.catTriggersDone.add(idx);
          st.catSneezeCharge = Math.max(st.catSneezeCharge, 0.12);
        }
      });

      if (st.catSneezingTimer > 0) {
        st.catSneezingTimer = Math.max(0, st.catSneezingTimer - dt);
        const pen = 15.0 * dt;
        blurRate += pen;
        this.blurPenalty.cat += pen;
        if (!alertMsg) alertMsg = "ACHOO!! FUR BLUR!";
      } else if (st.catSneezeCharge > 0) {
        st.catSneezeCharge += dt * 0.54;
        if (st.catSneezeCharge >= 1) {
          st.catSneezeCharge = 0;
          st.catSneezingTimer = 1.15;
          this.shake = Math.max(this.shake, 9);
          this.audio.playDisasterPop();
          this._spawnCallout(hz.cat.x, hz.cat.y - 0.14, "ACHOO!!", "#ff7e74");
          this._spawnSparkles(hz.cat.x, hz.cat.y - 0.04, "#fff4d9", 18);
        } else if (!alertMsg) {
          alertMsg = "TAP THE CAT BEFORE IT SNEEZES!";
        }
      }
    }

    // 3) ROYAL WEDDING CAKE TILT
    if (hz.cake?.active) {
      let activeTilt = null;
      for (const tl of hz.cake.tilts) {
        if (t >= tl.start && t <= tl.end) activeTilt = tl;
      }
      const cakeTopX = hz.cake.x + Math.sin(st.cakeAngle) * 0.24;
      const cakeTopY = hz.cake.y - 0.1;
      const wasHeld = st.cakeHeld;
      st.cakeHeld = isHoldingNear(cakeTopX, cakeTopY, 0.22) || isHoldingNear(hz.cake.x, hz.cake.y, 0.2);
      if (st.cakeHeld && !wasHeld) this.audio.playSteady();

      if (st.cakeHeld) {
        st.cakeAngle *= Math.pow(0.05, dt);
        if (Math.abs(st.cakeAngle) < 0.015) st.cakeAngle = 0;
      } else if (activeTilt) {
        st.cakeAngle = clamp(st.cakeAngle + activeTilt.dir * activeTilt.force * 0.36 * dt, -0.58, 0.58);
      } else {
        st.cakeAngle *= Math.pow(0.45, dt);
      }

      const tiltMag = Math.abs(st.cakeAngle);
      if (tiltMag > 0.08) {
        const pen = (tiltMag / 0.55) * 11.5 * dt;
        blurRate += pen;
        this.blurPenalty.cake += pen;
        if (!alertMsg) alertMsg = "HOLD THE WEDDING CAKE UPRIGHT!";
      }
    }

    // 4) FIZZING CHAMPAGNE BOTTLE
    if (hz.champagne?.active) {
      hz.champagne.fizzes.forEach((ft, idx) => {
        if (t >= ft && !st.champagneTriggersDone.has(idx)) {
          st.champagneTriggersDone.add(idx);
          st.champagneFizz = Math.max(st.champagneFizz, 0.15);
        }
      });

      const holdingCork = isHoldingNear(hz.champagne.x, hz.champagne.y - 0.08, 0.17);
      if (st.champagneEruptTimer > 0) {
        st.champagneEruptTimer = Math.max(0, st.champagneEruptTimer - dt);
        const pen = 14.5 * dt;
        blurRate += pen;
        this.blurPenalty.champagne += pen;
        if (!alertMsg) alertMsg = "CHAMPAGNE ERUPTION!";
      } else if (st.champagneFizz > 0) {
        if (holdingCork) {
          st.champagneFizz = Math.max(0, st.champagneFizz - dt * 1.9);
        } else {
          st.champagneFizz += dt * 0.54;
          if (st.champagneFizz >= 1) {
            st.champagneFizz = 0;
            st.champagneEruptTimer = 1.2;
            this.shake = Math.max(this.shake, 8);
            this.audio.playDisasterPop();
            this._spawnCallout(hz.champagne.x, hz.champagne.y - 0.22, "POP!! FOAM!", "#fff3cc");
          } else if (!alertMsg) {
            alertMsg = "TAP / HOLD THE CHAMPAGNE CORK!";
          }
        }
      }
    }

    // 5) MADAME VELVET'S SLIPPING OPERA HAT
    if (hz.divaHat?.active) {
      let activeSlip = null;
      for (const sl of hz.divaHat.slips) {
        if (t >= sl.start && t <= sl.end) activeSlip = sl;
      }
      const hatX = 0.5 + st.hatSlip * 0.12;
      const hatY = 0.405 + Math.abs(st.hatSlip) * 0.045;
      const wasHeld = st.hatHeld;
      st.hatHeld = isHoldingNear(hatX, hatY, 0.2);
      if (st.hatHeld && !wasHeld) this.audio.playSteady();

      if (st.hatHeld) {
        st.hatSlip *= Math.pow(0.04, dt);
        if (Math.abs(st.hatSlip) < 0.02) st.hatSlip = 0;
      } else if (activeSlip) {
        st.hatSlip = clamp(st.hatSlip + activeSlip.dir * activeSlip.force * 0.72 * dt, -1, 1);
      } else {
        st.hatSlip *= Math.pow(0.4, dt);
      }

      if (Math.abs(st.hatSlip) > 0.15) {
        const pen = Math.abs(st.hatSlip) * 10.0 * dt;
        blurRate += pen;
        this.blurPenalty.divaHat += pen;
        if (!alertMsg) alertMsg = "HOLD HER OPERA HAT STRAIGHT!";
      }
    }

    // 6) MADAME VELVET BLINK & BRASS BIRDIE
    if (hz.blink?.active) {
      if (st.birdieBounce > 0) st.birdieBounce = Math.max(0, st.birdieBounce - dt * 3.5);
      hz.blink.blinks.forEach((bt, idx) => {
        if (t >= bt && !st.blinkTriggersDone.has(idx)) {
          st.blinkTriggersDone.add(idx);
          st.blinkCharge = Math.max(st.blinkCharge, 0.15);
        }
      });
      if (st.eyesClosedTimer > 0) {
        st.eyesClosedTimer = Math.max(0, st.eyesClosedTimer - dt);
        const pen = 11.0 * dt;
        blurRate += pen;
        this.blurPenalty.blink += pen;
        if (!alertMsg) alertMsg = "SHE BLINKED! TAP THE BIRDIE!";
      } else if (st.blinkCharge > 0) {
        st.blinkCharge += dt * 0.56;
        if (st.blinkCharge >= 1) {
          st.blinkCharge = 0;
          st.eyesClosedTimer = 1.35;
          this._spawnCallout(0.5, 0.44, "BLINKED!", "#ff8e84");
        } else if (!alertMsg) {
          alertMsg = "TAP THE BRASS BIRDIE — DON'T BLINK!";
        }
      }
    }

    // 7) GREAT-UNCLE BARNABY SNOOZING
    if (hz.uncle?.active) {
      let activeNod = null;
      for (const nd of hz.uncle.nods) {
        if (t >= nd.start && t <= nd.end) activeNod = nd;
      }
      const ux = hz.uncle.x + Math.sin(st.uncleTilt) * 0.12;
      const uy = hz.uncle.y - 0.08;
      const wasHeld = st.uncleHeld;
      st.uncleHeld = isHoldingNear(ux, uy, 0.21);
      if (st.uncleHeld && !wasHeld) this.audio.playSteady();

      if (st.uncleHeld) {
        st.uncleTilt *= Math.pow(0.05, dt);
        if (Math.abs(st.uncleTilt) < 0.015) st.uncleTilt = 0;
      } else if (activeNod) {
        st.uncleTilt = clamp(st.uncleTilt + activeNod.dir * activeNod.force * 0.42 * dt, -0.62, 0.62);
      } else {
        st.uncleTilt *= Math.pow(0.45, dt);
      }

      if (Math.abs(st.uncleTilt) > 0.1) {
        const pen = (Math.abs(st.uncleTilt) / 0.6) * 11.0 * dt;
        blurRate += pen;
        this.blurPenalty.uncle += pen;
        if (!alertMsg) alertMsg = "PROP UNCLE BARNABY UPRIGHT!";
      }
    }

    // 8) BABY PIP FUSSING
    if (hz.baby?.active) {
      hz.baby.fusses.forEach((ft, idx) => {
        if (t >= ft && !st.babyTriggersDone.has(idx)) {
          st.babyTriggersDone.add(idx);
          st.babyFuss = Math.max(st.babyFuss, 0.15);
        }
      });
      if (st.babyCryTimer > 0) {
        st.babyCryTimer = Math.max(0, st.babyCryTimer - dt);
        const pen = 13.0 * dt;
        blurRate += pen;
        this.blurPenalty.baby += pen;
        if (!alertMsg) alertMsg = "BABY CRYING! TAP THE RATTLE!";
      } else if (st.babyFuss > 0) {
        st.babyFuss += dt * 0.54;
        if (st.babyFuss >= 1) {
          st.babyFuss = 0;
          st.babyCryTimer = 1.25;
          this.audio.playDisasterPop();
          this._spawnCallout(hz.baby.x, hz.baby.y - 0.15, "WAAAH!!", "#ff8e84");
        } else if (!alertMsg) {
          alertMsg = "TAP BABY PIP'S RATTLE!";
        }
      }
    }

    // 9) HAUNTED SÉANCE FLOATING CRYSTAL BALL
    if (hz.crystalBall?.active) {
      let activeLev = null;
      for (const lv of hz.crystalBall.levitates) {
        if (t >= lv.start && t <= lv.end) activeLev = lv;
      }
      const ox = hz.crystalBall.x;
      const oy = hz.crystalBall.y - 0.04 - st.orbFloat * 0.24;
      const wasHeld = st.orbHeld;
      st.orbHeld = isHoldingNear(ox, oy, 0.19);
      if (st.orbHeld && !wasHeld) this.audio.playSteady();

      if (st.orbHeld) {
        st.orbFloat = Math.max(0, st.orbFloat - dt * 2.4);
      } else if (activeLev) {
        st.orbFloat = Math.min(1, st.orbFloat + dt * 0.78 * activeLev.force);
      } else {
        st.orbFloat = Math.max(0, st.orbFloat - dt * 0.5);
      }

      if (st.orbFloat > 0.14) {
        const pen = st.orbFloat * 10.5 * dt;
        blurRate += pen;
        this.blurPenalty.crystalBall += pen;
        if (!alertMsg) alertMsg = "HOLD THE CRYSTAL BALL DOWN!";
      }
    }

    // 10) SPAWN & UPDATE INTRUDERS (Pigeons, Bees, Stage Rivals, Victorian Ghosts)
    this._stepIntruders(dt, t, (type, pen, msg) => {
      blurRate += pen;
      this.blurPenalty[type] = (this.blurPenalty[type] || 0) + pen;
      if (!alertMsg) alertMsg = msg;
    });

    // Haunted Finale camera shudder in final 2 seconds!
    if (this.commission.isFinale && t > 8.0) {
      this.shake = Math.max(this.shake, 2.2);
    }

    this.clarity = clamp(this.clarity - blurRate * 0.74, 5, 100);
    return alertMsg || "SHUTTER OPEN — KEEP EVERYONE STILL!";
  }

  _stepIntruders(dt, t, onBlur) {
    const hz = this.commission.hazards;
    const st = this.state;

    const spawnList = [
      { key: "pigeons", type: "pigeon" },
      { key: "bees", type: "bee" },
      { key: "rivals", type: "rival" },
      { key: "ghosts", type: "ghost" },
    ];

    for (const def of spawnList) {
      const arr = hz[def.key];
      if (!arr) continue;
      arr.forEach((item, idx) => {
        const uid = `${def.key}_${idx}`;
        if (t >= item.time && !st.spawnedIntruders.has(uid)) {
          st.spawnedIntruders.add(uid);
          if (def.type === "rival") {
            const fromLeft = item.side === "left";
            st.intruders.push({
              type: "rival",
              x: fromLeft ? -0.06 : 1.06,
              y: item.y,
              targetX: fromLeft ? 0.16 : 0.84,
              fromLeft,
              vx: 0,
              vy: 0,
              age: 0,
              duration: item.duration || 2.5,
              dismissed: false,
              rot: 0,
              spin: 0,
            });
          } else {
            const fromLeft = !!item.fromLeft;
            if (def.type === "ghost") this.audio.playGhostWail();
            st.intruders.push({
              type: def.type,
              x: fromLeft ? -0.08 : 1.08,
              y: item.y,
              baseY: item.y,
              fromLeft,
              vx: (fromLeft ? 1 : -1) * (item.speed || 0.34),
              vy: 0,
              age: 0,
              dismissed: false,
              rot: 0,
              spin: 0,
            });
          }
        }
      });
    }

    for (let i = st.intruders.length - 1; i >= 0; i--) {
      const intr = st.intruders[i];
      intr.age += dt;

      if (intr.dismissed) {
        intr.x += intr.vx * dt;
        intr.y += intr.vy * dt;
        intr.rot += intr.spin * dt;
        if (intr.x < -0.3 || intr.x > 1.3 || intr.y < -0.3 || intr.y > 1.3) {
          st.intruders.splice(i, 1);
        }
        continue;
      }

      if (intr.type === "rival") {
        // Peek out from theater curtain, linger cheekily, then retreat
        if (intr.age < 0.45) {
          intr.x += (intr.targetX - intr.x) * Math.min(1, dt * 8);
        } else if (intr.age > intr.duration) {
          const outX = intr.fromLeft ? -0.18 : 1.18;
          intr.x += (outX - intr.x) * Math.min(1, dt * 6);
          if (Math.abs(intr.x - outX) < 0.03) {
            st.intruders.splice(i, 1);
            continue;
          }
        }
        if (intr.x > 0.02 && intr.x < 0.98) {
          onBlur("rival", 9.5 * dt, "SWIPE THE JEALOUS RIVAL AWAY!");
        }
      } else {
        intr.x += intr.vx * dt;
        const amp = intr.type === "bee" ? 0.065 : intr.type === "ghost" ? 0.05 : 0.04;
        const freq = intr.type === "bee" ? 7.5 : intr.type === "ghost" ? 3.5 : 5.0;
        intr.y = intr.baseY + Math.sin(intr.age * freq) * amp;

        if (intr.x > 0.04 && intr.x < 0.96) {
          const msgMap = {
            pigeon: "SWIPE THE PIGEON OUT OF FRAME!",
            bee: "SWAT THE BUZZING BEE!",
            ghost: "SWIPE THE GHOST AWAY!",
          };
          onBlur(intr.type, 10.5 * dt, msgMap[intr.type]);
        }

        if ((intr.fromLeft && intr.x > 1.18) || (!intr.fromLeft && intr.x < -0.18)) {
          st.intruders.splice(i, 1);
        }
      }
    }
  }

  _triggerMagnesiumFlash() {
    this.mode = "flash";
    this.flashTimer = 0;
    this.flashAlpha = 1.0;
    this.shake = 12;
    this.pointers.clear();
    this.audio.playMagnesiumFlash();

    // Billowing vintage magnesium flash smoke puffs!
    for (let i = 0; i < 16; i++) {
      this.smokePuffs.push({
        x: 0.2 + Math.random() * 0.6,
        y: 0.1 + Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -0.08 - Math.random() * 0.14,
        r: 28 + Math.random() * 52,
        alpha: 0.65,
      });
    }
  }

  _finishDevelopment() {
    this.mode = "developed";
    const clarity = Math.round(this.clarity);
    const stars = clarity >= 85 ? 3 : clarity >= 62 ? 2 : 1;
    const isMasterpiece = clarity >= 91;

    // Select specific hilarious quote reacting to whichever chaos actually blurred the shot!
    const q = this.commission.quotes;
    let quote = q.perfect;
    if (clarity >= 88) {
      quote = q.perfect;
    } else if (clarity >= 72) {
      quote = q.good;
    } else {
      // Find biggest culprit
      let worstKey = null;
      let worstVal = 2.0;
      for (const [k, v] of Object.entries(this.blurPenalty)) {
        if (v > worstVal && q[k]) {
          worstVal = v;
          worstKey = k;
        }
      }
      if (clarity < 42) quote = q.disaster;
      else if (worstKey) quote = q[worstKey];
      else quote = q.disaster;
    }

    // Develop the ACTUAL linear-accumulated 1924 long-exposure glass plate!
    const dataUrl = this.plate.developToDataURL(this.commission.code);

    const record = {
      id: this.commission.id,
      code: this.commission.code,
      client: this.commission.client,
      dataUrl,
      clarity,
      stars,
      isMasterpiece,
      quote,
    };

    this.gallery[this.commission.id] = record;

    const prev = this.savedStats[this.commission.id];
    if (!prev || clarity > prev.clarity) {
      this.savedStats[this.commission.id] = { clarity, stars };
      this._saveStats();
    }

    this.audio.playDevelopResult(stars);

    if (this.callbacks.onPhotoDeveloped) {
      this.callbacks.onPhotoDeveloped(record, this.commissionIndex === COMMISSIONS.length - 1);
    }
    this._emitHUD();
  }

  // ---------------- CLEAN STUDIO SCENE RENDERER (USED FOR BOTH LIVE VIEW & REAL FILM PLATE!) ----------------
  _renderStudioScene(ctx, w, h, forFilm) {
    const comm = this.commission;
    const hz = comm.hazards;
    const st = this.state;

    // 1. Hand-painted Nano Banana 3 Studio Backdrop
    const bgImg = this.assets[comm.bg];
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, w, h);
    } else {
      ctx.fillStyle = "#3a281d";
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle candlelight flicker in Haunted Séance
    if (comm.isFinale) {
      const flick = 0.04 + Math.sin(this.animTime * 11) * 0.03;
      ctx.fillStyle = `rgba(240, 175, 76, ${flick.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Main Static/Posed Subjects (Lord Pemberton, Madame Velvet)
    for (const s of comm.subjects) {
      const img = this.assets[`subj_${s.type}`];
      if (!img) continue;
      const drawH = h * 0.64 * s.scale;
      const drawW = (img.width / img.height) * drawH;
      const dx = s.x * w - drawW * 0.5;
      const dy = s.y * h - drawH * 0.5;
      ctx.drawImage(img, dx, dy, drawW, drawH);

      // Madame Velvet eyelids when blinking!
      if (s.type === "diva" && hz.blink?.active) {
        const closeAmt = st.eyesClosedTimer > 0 ? 1 : Math.min(0.85, st.blinkCharge * 0.85);
        if (closeAmt > 0.12) {
          this._drawDivaEyelids(ctx, s.x * w, dy + drawH * 0.242, drawW, closeAmt);
        }
      }
    }

    // 3. Great-Uncle Barnaby (Commission 04 — pivots behind the draped parlor table!)
    if (hz.uncle?.active) {
      const img = this.assets.subj_uncle;
      if (img) {
        const drawH = h * 0.58 * hz.uncle.scale;
        const drawW = (img.width / img.height) * drawH;
        const px = hz.uncle.x * w;
        const py = hz.uncle.y * h + drawH * 0.36;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(st.uncleTilt);
        ctx.drawImage(img, -drawW * 0.5, -drawH * 0.86, drawW, drawH);
        ctx.restore();
      }
    }

    // Foreground Draped Parlor / Séance Table (grounds Uncle Barnaby & Lord Pemberton cleanly!)
    if (comm.hasParlorTable) {
      drawDrapedParlorTable(ctx, w, h, !!comm.isFinale);
    }

    // 4. Royal Wedding Cake (Commission 02 — pivots around silver pedestal base when tilting!)
    if (hz.cake?.active) {
      const img = this.assets.subj_cake;
      if (img) {
        const drawH = h * 0.68 * hz.cake.scale;
        const drawW = (img.width / img.height) * drawH;
        const px = hz.cake.x * w;
        const py = hz.cake.y * h + drawH * 0.42;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(st.cakeAngle);
        ctx.drawImage(img, -drawW * 0.5, -drawH * 0.92, drawW, drawH);
        ctx.restore();
      }
    }

    // 5. Champagne Ice Bucket on Mahogany Pedestal Stand (Commission 02)
    if (hz.champagne?.active) {
      const sc = w / 648;
      const bx = hz.champagne.x * w;
      const by = hz.champagne.y * h;
      drawPedestalStand(ctx, bx, by + 54 * sc, h + 12, 118 * sc);
      drawChampagneBucket(
        ctx,
        bx,
        by,
        sc * 1.08,
        st.champagneFizz,
        st.champagneEruptTimer > 0,
        this.animTime
      );
    }

    // 6. Lord Pemberton's Flapping Powdered Toupee (aligned cleanly ABOVE eyebrows & monocle!)
    if (hz.toupee?.active) {
      const wig = this.assets.prop_toupee;
      const duke = comm.subjects.find((s) => s.type === "duke") || { x: 0.42, y: 0.72, scale: 0.98 };
      if (wig) {
        const drawH = h * 0.215 * duke.scale;
        const drawW = (wig.width / wig.height) * drawH;
        const baseX = duke.x * w - w * 0.008;
        const baseY = duke.y * h - h * 0.285 * duke.scale;
        const liftPx = st.toupeeLift * h * 0.16;
        const driftX = st.toupeeLift * st.gustDir * w * 0.06;

        ctx.save();
        ctx.translate(baseX + driftX, baseY - liftPx);
        ctx.rotate(st.toupeeTilt);
        ctx.drawImage(wig, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        ctx.restore();
      }
    }

    // 7. Madame Velvet's Slipping Peacock Opera Hat (seated snugly on her dark wavy bob!)
    if (hz.divaHat?.active) {
      const sc = w / 648;
      const diva = comm.subjects.find((s) => s.type === "diva") || { x: 0.5, y: 0.72, scale: 1.0 };
      const hx = (diva.x + st.hatSlip * 0.13) * w;
      const hy = (diva.y - 0.305 * diva.scale + Math.abs(st.hatSlip) * 0.045) * h;
      drawDivaOperaHat(ctx, hx, hy, sc * 1.04, st.hatSlip * 0.58, this.animTime * 4.2);
    }

    // 8. Baby Pip seated cleanly on the Parlor Table (Commission 04)
    if (hz.baby?.active) {
      const img = this.assets.subj_baby;
      if (img) {
        const drawH = h * 0.42 * hz.baby.scale;
        const drawW = (img.width / img.height) * drawH;
        const fuss = st.babyCryTimer > 0 ? 1 : st.babyFuss;
        const jitterX = fuss > 0.08 ? Math.sin(this.animTime * 38) * fuss * w * 0.028 : 0;
        const jitterY = fuss > 0.08 ? Math.cos(this.animTime * 31) * fuss * h * 0.015 : 0;
        const bx = hz.baby.x * w + jitterX;
        const by = hz.baby.y * h + jitterY;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(fuss > 0.08 ? Math.sin(this.animTime * 24) * fuss * 0.16 : 0);
        ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        // Tear drops when crying!
        if (st.babyCryTimer > 0) {
          ctx.fillStyle = "rgba(128, 210, 245, 0.85)";
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.arc(side * drawW * 0.24, -drawH * 0.08 + ((this.animTime * 60) % 24), 5 * (w / 648), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
    }

    // 9. Fluffy Persian Cat on Velvet Cushion (with mahogany pedestal on Plate 01!)
    if (hz.cat?.active) {
      const img = this.assets.subj_cat;
      if (img) {
        const drawH = h * 0.5 * hz.cat.scale;
        const drawW = (img.width / img.height) * drawH;
        const cx = hz.cat.x * w;
        const cy = hz.cat.y * h;
        const sneez = st.catSneezingTimer > 0;
        const chg = st.catSneezeCharge;

        if (hz.cat.hasPedestal) {
          drawPedestalStand(ctx, cx, cy + drawH * 0.36, h + 12, drawW * 0.85);
        }

        ctx.save();
        ctx.translate(cx, cy);
        if (sneez) {
          // Explosive sneeze shake & stretch!
          const sx = 1 + Math.sin(this.animTime * 48) * 0.18;
          const sy = 1 - Math.sin(this.animTime * 48) * 0.14;
          ctx.translate(Math.sin(this.animTime * 55) * w * 0.035, -Math.abs(Math.sin(this.animTime * 26)) * h * 0.03);
          ctx.scale(sx, sy);
        } else if (chg > 0) {
          // Inhaling puff-up!
          const puff = 1 + chg * 0.12;
          ctx.translate(Math.sin(this.animTime * 36) * chg * 4, -chg * 6);
          ctx.scale(puff, puff);
        }
        ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        ctx.restore();
      }
    }

    // 10. Haunted Séance Levitating Crystal Ball on Parlor Table (Commission 05)
    if (hz.crystalBall?.active) {
      const sc = w / 648;
      drawCrystalBall(
        ctx,
        hz.crystalBall.x * w,
        hz.crystalBall.y * h,
        sc * 1.05,
        st.orbFloat * h * 0.24,
        this.animTime
      );
    }

    // 11. Intruders (Pigeons, Bees, Stage Rivals, Victorian Ghosts!)
    const sc = w / 648;
    for (const intr of st.intruders) {
      const ix = intr.x * w;
      const iy = intr.y * h;
      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(intr.rot || 0);
      if (intr.type === "pigeon") {
        drawPigeon(ctx, 0, 0, sc * 1.25, intr.age * 16, intr.fromLeft);
      } else if (intr.type === "bee") {
        drawBee(ctx, 0, 0, sc * 1.15, intr.age * 12, intr.fromLeft);
      } else if (intr.type === "rival") {
        drawStageRival(ctx, 0, 0, sc * 1.35, intr.fromLeft, intr.age);
      } else if (intr.type === "ghost") {
        drawVictorianGhost(ctx, 0, 0, sc * 1.35, intr.age, intr.fromLeft);
      }
      ctx.restore();
    }

    // 12. Subtle wind curl lines (visible live, excluded from film plate so only actual moving subjects blur!)
    if (!forFilm) {
      for (const ws of this.windStreaks) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 248, 228, ${(ws.life * 0.85).toFixed(2)})`;
        ctx.lineWidth = 3 * sc;
        ctx.lineCap = "round";
        const x1 = ws.x * w;
        const y1 = ws.y * h;
        const x2 = x1 + ws.dir * ws.len * w;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) * 0.5, y1 - 14 * sc, x2, y1);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  _drawDivaEyelids(ctx, cx, cy, divaW, closeAmt) {
    ctx.save();
    ctx.fillStyle = "#dfb39c";
    ctx.strokeStyle = "#2b1c15";
    ctx.lineWidth = 2;
    const eyeGap = divaW * 0.088;
    const ew = divaW * 0.068;
    const eh = divaW * 0.036 * closeAmt;
    for (const side of [-1, 1]) {
      const ex = cx + side * eyeGap;
      ctx.beginPath();
      ctx.ellipse(ex, cy, ew, Math.max(2, eh), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------------- MAIN VIEWFINDER & CAMERA BODY RENDER ----------------
  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Handcrafted 1924 Mahogany & Leather Camera Body
    ctx.fillStyle = "#20140e";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle vertical mahogany grain bands
    ctx.fillStyle = "rgba(255, 224, 178, 0.025)";
    for (let x = 0; x < LOGICAL_W; x += 28) {
      ctx.fillRect(x, 0, 12, LOGICAL_H);
    }

    // Brass decorative corner rivets on camera chassis
    ctx.strokeStyle = "rgba(216, 169, 86, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, LOGICAL_W - 24, LOGICAL_H - 24);

    // Camera micro-shake during sneezes / flash / haunted finale
    const sx = this.shake > 0.1 ? (Math.random() - 0.5) * 2 * this.shake : 0;
    const sy = this.shake > 0.1 ? (Math.random() - 0.5) * 2 * this.shake : 0;

    // 2. Optical Ground-Glass Viewfinder
    ctx.save();
    ctx.translate(VF_X + sx, VF_Y + sy);

    // Deep recessed brass bevel shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
    ctx.fillRect(-8, -6, VF_W + 16, VF_H + 16);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VF_W, VF_H);
    ctx.clip();

    // Draw the live 1920s studio scene inside the viewfinder!
    this._renderStudioScene(ctx, VF_W, VF_H, false);

    // Subtle live warm ground-glass exposure wash while shutter is open!
    if (this.mode === "exposing") {
      const expRatio = this.elapsed / EXPOSURE_DURATION;
      ctx.fillStyle = `rgba(242, 198, 112, ${(0.04 + expRatio * 0.09).toFixed(3)})`;
      ctx.fillRect(0, 0, VF_W, VF_H);
    }

    // Optical lens vignette inside viewfinder
    const vig = ctx.createRadialGradient(VF_W * 0.5, VF_H * 0.5, VF_W * 0.32, VF_W * 0.5, VF_H * 0.5, VF_H * 0.66);
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(18, 10, 6, 0.45)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VF_W, VF_H);

    // Etched Brass Viewfinder Rule-of-Thirds Reticle & Corner Crop Marks
    this._drawViewfinderReticle(ctx);

    // Interactive Diegetic Action Prompts (HOLD / TAP / SWIPE / BIRDIE) while exposing!
    if (this.mode === "exposing") {
      this._drawInteractiveCues(ctx);
    }

    // Touch swipe golden ribbon trails & active hold brass rings
    this._drawTouchFeedback(ctx);

    // Particles, callouts & magnesium smoke puffs
    this._drawOverlayFX(ctx);

    // Blinding Magnesium Flash Powder burst inside viewfinder!
    if (this.flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255, 250, 234, ${this.flashAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, VF_W, VF_H);
    }

    ctx.restore(); // end viewfinder clip

    // Ornate Brass Viewfinder Frame Bezel
    ctx.strokeStyle = this.mode === "exposing" ? "#f2cf84" : "#c29242";
    ctx.lineWidth = 4;
    ctx.strokeRect(-2, -2, VF_W + 4, VF_H + 4);

    // Corner brass screws
    ctx.fillStyle = "#f2cf84";
    for (const [bx, by] of [
      [-2, -2],
      [VF_W + 2, -2],
      [-2, VF_H + 2],
      [VF_W + 2, VF_H + 2],
    ]) {
      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#2b1b11";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.restore(); // end viewfinder translate

    // 3. Top Center Mechanical Brass 10.00s Exposure Dial
    if (this.mode !== "title") {
      this._drawTopExposureDial(ctx);
    }

    ctx.restore();
  }

  _drawViewfinderReticle(ctx) {
    ctx.save();
    ctx.strokeStyle = "rgba(245, 224, 172, 0.24)";
    ctx.lineWidth = 1.2;

    // Subtle rule-of-thirds lines
    ctx.beginPath();
    ctx.moveTo(VF_W / 3, 24);
    ctx.lineTo(VF_W / 3, VF_H - 24);
    ctx.moveTo((VF_W * 2) / 3, 24);
    ctx.lineTo((VF_W * 2) / 3, VF_H - 24);
    ctx.moveTo(24, VF_H / 3);
    ctx.lineTo(VF_W - 24, VF_H / 3);
    ctx.moveTo(24, (VF_H * 2) / 3);
    ctx.lineTo(VF_W - 24, (VF_H * 2) / 3);
    ctx.stroke();

    // Crisp corner L-brackets
    ctx.strokeStyle = this.mode === "exposing" ? "rgba(248, 215, 134, 0.85)" : "rgba(245, 224, 172, 0.55)";
    ctx.lineWidth = 3;
    const m = 20;
    const len = 34;
    for (const [cx, cy, sx, sy] of [
      [m, m, 1, 1],
      [VF_W - m, m, -1, 1],
      [m, VF_H - m, 1, -1],
      [VF_W - m, VF_H - m, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * len);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * len, cy);
      ctx.stroke();
    }

    // Live "● EXPOSING" ruby darkroom indicator lamp in top-left of viewfinder
    if (this.mode === "exposing") {
      const pulse = 0.55 + 0.45 * Math.sin(this.animTime * 9);
      ctx.fillStyle = `rgba(220, 56, 46, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(40, 42, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '800 13px "SF Mono", Menlo, monospace';
      ctx.fillStyle = "#fff1d0";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("EXPOSING PLATE", 54, 43);
    }

    ctx.restore();
  }

  _drawInteractiveCues(ctx) {
    const hz = this.commission.hazards;
    const st = this.state;

    const drawBadge = (nx, ny, label, bg = "#b8332a", ringR = 52) => {
      const x = nx * VF_W;
      const y = ny * VF_H;
      const pulse = 1 + Math.sin(this.animTime * 11) * 0.08;
      ctx.save();
      ctx.translate(x, y);

      // Pulsing dashed target ring
      ctx.strokeStyle = "#ffe5a0";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Clean vintage label pill above target
      ctx.font = '800 14px "SF Mono", Menlo, monospace';
      const tw = ctx.measureText(label).width + 20;
      ctx.fillStyle = bg;
      ctx.strokeStyle = "#f7dc9b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-tw * 0.5, -ringR - 26, tw, 26, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fff7e2";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 0, -ringR - 13);
      ctx.restore();
    };

    // Toupee cue
    if (hz.toupee?.active && (st.toupeeLift > 0.1 || st.gustActive)) {
      const duke = this.commission.subjects.find((s) => s.type === "duke") || { x: 0.42, y: 0.72, scale: 0.98 };
      drawBadge(
        duke.x + st.toupeeLift * st.gustDir * 0.05,
        duke.y - 0.285 * duke.scale - st.toupeeLift * 0.14,
        st.toupeeHeld ? "STEADY!" : "HOLD WIG!",
        st.toupeeHeld ? "#267d57" : "#b8332a",
        56
      );
    }

    // Persian Cat sneeze cue
    if (hz.cat?.active && st.catSneezeCharge > 0.08 && st.catSneezingTimer <= 0) {
      drawBadge(hz.cat.x, hz.cat.y - 0.02, "TAP CAT! AAAH...", "#c95f1e", 52);
    }

    // Cake tilt cue
    if (hz.cake?.active && Math.abs(st.cakeAngle) > 0.07) {
      const cx = hz.cake.x + Math.sin(st.cakeAngle) * 0.22;
      drawBadge(cx, hz.cake.y - 0.1, st.cakeHeld ? "BALANCED!" : "HOLD CAKE!", st.cakeHeld ? "#267d57" : "#b8332a", 62);
    }

    // Champagne fizz cue
    if (hz.champagne?.active && st.champagneFizz > 0.08 && st.champagneEruptTimer <= 0) {
      drawBadge(hz.champagne.x, hz.champagne.y - 0.1, "TAP CORK!", "#c95f1e", 48);
    }

    // Diva hat slip cue
    if (hz.divaHat?.active && Math.abs(st.hatSlip) > 0.12) {
      drawBadge(0.5 + st.hatSlip * 0.12, 0.405 + Math.abs(st.hatSlip) * 0.045, st.hatHeld ? "POISED!" : "HOLD HAT!", st.hatHeld ? "#267d57" : "#b8332a", 58);
    }

    // Brass "Watch the Birdie!" mechanical squeaker in Commission 03
    if (hz.blink?.active) {
      const urgent = st.blinkCharge > 0.08 || st.eyesClosedTimer > 0;
      drawBrassBirdie(ctx, 0.86 * VF_W, 0.14 * VF_H, 1.15, urgent, st.birdieBounce);
      if (urgent) {
        drawBadge(0.86, 0.14, "TAP BIRDIE!", "#b8332a", 46);
      }
    }

    // Uncle Barnaby snooze cue
    if (hz.uncle?.active && Math.abs(st.uncleTilt) > 0.08) {
      drawBadge(
        hz.uncle.x + Math.sin(st.uncleTilt) * 0.12,
        hz.uncle.y - 0.08,
        st.uncleHeld ? "AWAKE!" : "HOLD UNCLE!",
        st.uncleHeld ? "#267d57" : "#b8332a",
        60
      );
    }

    // Baby Pip fuss cue
    if (hz.baby?.active && (st.babyFuss > 0.08 || st.babyCryTimer > 0)) {
      drawBadge(hz.baby.x, hz.baby.y - 0.02, "TAP RATTLE!", "#c95f1e", 52);
    }

    // Floating Crystal Ball cue
    if (hz.crystalBall?.active && st.orbFloat > 0.1) {
      drawBadge(
        hz.crystalBall.x,
        hz.crystalBall.y - 0.04 - st.orbFloat * 0.24,
        st.orbHeld ? "GROUNDED!" : "HOLD ORB!",
        st.orbHeld ? "#267d57" : "#6c3682",
        52
      );
    }

    // Swipe cue on active intruders
    for (const intr of st.intruders) {
      if (intr.dismissed) continue;
      if (intr.x > 0.05 && intr.x < 0.95) {
        drawBadge(intr.x, intr.y, "SWIPE!", "#b8332a", 48);
      }
    }
  }

  _drawTouchFeedback(ctx) {
    // Golden swipe slash ribbons
    for (const tr of this.swipeTrails) {
      ctx.save();
      ctx.strokeStyle = `rgba(247, 220, 155, ${(tr.life / 0.22).toFixed(2)})`;
      ctx.lineWidth = 6 * (tr.life / 0.22);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tr.x1 - VF_X, tr.y1 - VF_Y);
      ctx.lineTo(tr.x2 - VF_X, tr.y2 - VF_Y);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle brass touch ring under held fingers
    for (const p of this.pointers.values()) {
      const px = p.x - VF_X;
      const py = p.y - VF_Y;
      ctx.save();
      ctx.strokeStyle = "rgba(242, 207, 132, 0.85)";
      ctx.fillStyle = "rgba(242, 207, 132, 0.16)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawOverlayFX(ctx) {
    // Sparkles
    for (const pt of this.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x * VF_W, pt.y * VF_H, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Magnesium flash billowing smoke puffs
    for (const sm of this.smokePuffs) {
      ctx.save();
      ctx.globalAlpha = clamp(sm.alpha, 0, 1);
      const grad = ctx.createRadialGradient(sm.x * VF_W, sm.y * VF_H, 4, sm.x * VF_W, sm.y * VF_H, sm.r);
      grad.addColorStop(0, "rgba(255, 250, 238, 0.78)");
      grad.addColorStop(1, "rgba(255, 250, 238, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sm.x * VF_W, sm.y * VF_H, sm.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating comedy callouts
    for (const c of this.callouts) {
      ctx.save();
      ctx.globalAlpha = clamp(c.life / c.maxLife, 0, 1);
      ctx.font = '900 18px "Avenir Next", "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(24, 15, 10, 0.92)";
      ctx.strokeText(c.text, c.x * VF_W, c.y * VF_H);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, c.x * VF_W, c.y * VF_H);
      ctx.restore();
    }
  }

  _drawTopExposureDial(ctx) {
    const cx = LOGICAL_W * 0.5;
    const cy = 78;
    const r = 56;
    const remaining = this.mode === "exposing" ? Math.max(0, EXPOSURE_DURATION - this.elapsed) : this.mode === "ready" ? 10.0 : 0.0;
    const urgent = this.mode === "exposing" && remaining <= 3.0;

    ctx.save();
    ctx.translate(cx, cy);

    // Shadow
    ctx.beginPath();
    ctx.arc(0, 3, r + 6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
    ctx.fill();

    // Brass camera shutter dial bezel
    const grad = ctx.createLinearGradient(-r, -r, r, r);
    grad.addColorStop(0, "#f5d690");
    grad.addColorStop(0.5, "#b58230");
    grad.addColorStop(1, "#e7bc6c");
    ctx.beginPath();
    ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Inner enamel face
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = urgent ? "#2c1310" : "#18100c";
    ctx.fill();

    // 10-second calibration notches
    for (let i = 0; i < 40; i++) {
      const a = -Math.PI / 2 + (i / 40) * Math.PI * 2;
      const major = i % 4 === 0;
      ctx.strokeStyle = major ? "rgba(242, 207, 132, 0.82)" : "rgba(242, 207, 132, 0.25)";
      ctx.lineWidth = major ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - (major ? 10 : 5)), Math.sin(a) * (r - (major ? 10 : 5)));
      ctx.lineTo(Math.cos(a) * (r - 2), Math.sin(a) * (r - 2));
      ctx.stroke();
    }

    // Exposure progress sweep arc
    const prog = clamp(remaining / EXPOSURE_DURATION, 0, 1);
    ctx.beginPath();
    ctx.arc(0, 0, r - 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
    ctx.strokeStyle = urgent ? "#ef5447" : "#eab95e";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.stroke();

    // Tabular seconds readout
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 26px "SF Mono", Menlo, Consolas, monospace';
    ctx.fillStyle = urgent ? "#ff7b70" : "#f5ebd6";
    ctx.fillText(remaining.toFixed(2), 0, -2);

    ctx.font = '700 9px "SF Mono", Menlo, monospace';
    ctx.fillStyle = urgent ? "#ff988f" : "rgba(216, 169, 86, 0.9)";
    ctx.fillText(this.mode === "exposing" ? (urgent ? "FLASH SOON!" : "EXPOSING") : "SHUTTER", 0, 20);

    ctx.restore();
  }

  _spawnSparkles(nx, ny, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.08 + Math.random() * 0.26;
      this.particles.push({
        x: nx,
        y: ny,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        r: 3 + Math.random() * 4.5,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
      });
    }
  }

  _spawnCallout(nx, ny, text, color) {
    this.callouts.push({
      x: clamp(nx, 0.2, 0.8),
      y: clamp(ny, 0.12, 0.88),
      text,
      color,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  _updateFX(dt) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 24);

    for (let i = this.swipeTrails.length - 1; i >= 0; i--) {
      this.swipeTrails[i].life -= dt;
      if (this.swipeTrails[i].life <= 0) this.swipeTrails.splice(i, 1);
    }

    for (let i = this.windStreaks.length - 1; i >= 0; i--) {
      const ws = this.windStreaks[i];
      ws.x += ws.dir * 1.8 * dt;
      ws.life -= dt;
      if (ws.life <= 0) this.windStreaks.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.y -= 0.07 * dt;
      c.life -= dt;
      if (c.life <= 0) this.callouts.splice(i, 1);
    }

    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.r += 24 * dt;
      s.alpha -= dt * 0.75;
      if (s.alpha <= 0) this.smokePuffs.splice(i, 1);
    }
  }

  _emitHUD() {
    if (this.callbacks.onHUDUpdate) {
      this.callbacks.onHUDUpdate(this);
    }
  }
}
