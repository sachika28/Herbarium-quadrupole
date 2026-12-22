/**
 * Core Physics & Gameplay Engine for G0617: Herbarium Quadrupole.
 */
class HerbariumGame {
  constructor(canvas, audio, callbacks) {
    this.canvas = canvas;
    this.audio = audio;
    this.callbacks = callbacks;
    this.renderer = new HerbariumRenderer(canvas);

    this.rafId = null;
    this.lastFrameTime = 0;
    this.running = false;
    this.paused = false;

    this.keyDirs = { up: false, down: false, left: false, right: false };
    this.pointerDirs = { up: false, down: false, left: false, right: false };

    this.state = null;
    this.lastTideSign = 1;
    this.theme = (typeof window.getHerbariumTheme === 'function')
      ? window.getHerbariumTheme('emerald')
      : null;
  }

  setTheme(theme) {
    if (!theme) return;
    this.theme = theme;
    this.renderer.setTheme(theme);
    if (this.state && this.state.level) {
      this.renderer.bakeLevel(this.state.level);
      this.renderer.render(this.state, this.state.elapsed, 0);
    }
  }

  loadLevel(levelIndex) {
    const level = LEVELS[levelIndex];
    if (!level) return;

    this.stop();
    this.clearInputs();

    this.renderer.bakeLevel(level);
    this.lastTideSign = 1;

    const collectibles = level.collectibles.map((c) => ({ ...c, collected: false }));
    const relays = level.relays.map((r) => ({ ...r, activated: false }));
    const spores = level.spores.map((s) => ({ ...s, x: s.ax || s.cx, y: s.ay || s.cy }));

    this.state = {
      levelIndex,
      level,
      ion: { x: level.start.x, y: level.start.y, vx: 0, vy: 0 },
      trail: [],
      particles: [],
      collectibles,
      relays,
      spores,
      integrity: 3,
      maxIntegrity: 3,
      invulnTimer: 0,
      elapsed: 0,
      score: 0,
      finished: false,
      unlockedGoal: collectibles.length + relays.length === 0,
      remainingCount: collectibles.length + relays.length,
      totalObjectives: collectibles.length + relays.length,
      activeDirs: { up: false, down: false, left: false, right: false },
      tideInfo: { phaseFactor: 0, isFlood: false, isSlack: true, label: 'CALM' }
    };

    this.paused = false;
    this.running = true;
    this.lastFrameTime = performance.now();

    this.updateObjectivesState(true);
    this.callbacks.onStateUpdate(this.state);
    this.renderer.render(this.state, 0, 0);

    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    if (this.paused) {
      this.clearInputs();
    } else {
      this.lastFrameTime = performance.now();
    }
  }

  clearInputs() {
    this.keyDirs = { up: false, down: false, left: false, right: false };
    this.pointerDirs = { up: false, down: false, left: false, right: false };
    if (this.state) {
      this.state.activeDirs = { up: false, down: false, left: false, right: false };
    }
    this.callbacks.onActiveDirsChange({ up: false, down: false, left: false, right: false });
  }

  setKeyDir(dir, isDown) {
    if (!(dir in this.keyDirs)) return;
    this.keyDirs[dir] = isDown;
    this.syncActiveDirs();
  }

  setPointerDir(dir, isDown) {
    if (!(dir in this.pointerDirs)) return;
    this.pointerDirs[dir] = isDown;
    this.syncActiveDirs();
  }

  syncActiveDirs() {
    const merged = {
      up: this.keyDirs.up || this.pointerDirs.up,
      down: this.keyDirs.down || this.pointerDirs.down,
      left: this.keyDirs.left || this.pointerDirs.left,
      right: this.keyDirs.right || this.pointerDirs.right
    };
    if (this.state) {
      this.state.activeDirs = merged;
    }
    this.callbacks.onActiveDirsChange(merged);
  }

  loop(timestamp) {
    if (!this.running) return;
    const rawDt = (timestamp - this.lastFrameTime) / 1000;
    this.lastFrameTime = timestamp;
    const dt = Math.min(rawDt, 0.05);

    if (!this.paused && this.state && !this.state.finished) {
      this.update(dt);
    }

    if (this.state) {
      this.renderer.render(this.state, this.state.elapsed, this.paused ? 0 : dt);
      this.callbacks.onStateUpdate(this.state);
    }

    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  update(dt) {
    const st = this.state;
    const level = st.level;
    st.elapsed += dt;

    if (st.invulnTimer > 0) {
      st.invulnTimer = Math.max(0, st.invulnTimer - dt);
    }

    // 1. Quadrupole Flora Control Thrust
    let ax = 0;
    let ay = 0;
    const THRUST = 640;
    const dirs = st.activeDirs;

    if (dirs.up) { ay -= 1; this.audio.playFloraPulse('up'); }
    if (dirs.down) { ay += 1; this.audio.playFloraPulse('down'); }
    if (dirs.left) { ax -= 1; this.audio.playFloraPulse('left'); }
    if (dirs.right) { ax += 1; this.audio.playFloraPulse('right'); }

    if (ax !== 0 && ay !== 0) {
      const inv = 1 / Math.SQRT2;
      ax *= inv;
      ay *= inv;
    }
    ax *= THRUST;
    ay *= THRUST;

    // 2. Tide Current (Ebb & Flood)
    if (level.tide) {
      const omega = (Math.PI * 2) / level.tide.period;
      const rawWave = Math.sin(st.elapsed * omega);
      // Slight steepening for crisp Flood / Ebb feel with smooth reversal
      const phaseFactor = Math.tanh(rawWave * 1.65);
      const isSlack = Math.abs(phaseFactor) < 0.22;
      const isFlood = phaseFactor >= 0;

      const sign = isFlood ? 1 : -1;
      if (!isSlack && sign !== this.lastTideSign) {
        this.lastTideSign = sign;
        this.audio.playTideShift(isFlood);
        this.callbacks.onToast(isFlood ? '≈ Flood Tide Surging!' : '≈ Ebb Tide Reversing!');
      }

      st.tideInfo = {
        phaseFactor,
        isFlood,
        isSlack,
        label: isSlack ? 'SLACK' : isFlood ? 'FLOOD' : 'EBB'
      };

      // Apply zone current force to ion
      for (const z of level.tide.zones) {
        if (
          st.ion.x >= z.x &&
          st.ion.x <= z.x + z.w &&
          st.ion.y >= z.y &&
          st.ion.y <= z.y + z.h
        ) {
          ax += z.flood.x * phaseFactor * level.tide.strength;
          ay += z.flood.y * phaseFactor * level.tide.strength;
        }
      }
    }

    // 3. Integrate Ion Velocity & Fluid Drag
    const DRAG = 3.25;
    st.ion.vx += ax * dt;
    st.ion.vy += ay * dt;
    const damp = Math.exp(-DRAG * dt);
    st.ion.vx *= damp;
    st.ion.vy *= damp;

    // Clamp max velocity for safe collision steps
    const speed = Math.hypot(st.ion.vx, st.ion.vy);
    const MAX_SPEED = 290;
    if (speed > MAX_SPEED) {
      st.ion.vx = (st.ion.vx / speed) * MAX_SPEED;
      st.ion.vy = (st.ion.vy / speed) * MAX_SPEED;
    }

    st.ion.x += st.ion.vx * dt;
    st.ion.y += st.ion.vy * dt;

    // 4. SDF Tube Wall Collision (Smooth Botanical Conduit Containment)
    const sdf = levelSDF(level, st.ion.x, st.ion.y);
    if (sdf > -ION_RADIUS) {
      const n = levelInwardNormal(level, st.ion.x, st.ion.y);
      const penetration = sdf + ION_RADIUS;
      st.ion.x += n.x * penetration;
      st.ion.y += n.y * penetration;

      const vn = st.ion.vx * n.x + st.ion.vy * n.y;
      if (vn < 0) {
        st.ion.vx -= 1.25 * vn * n.x;
        st.ion.vy -= 1.25 * vn * n.y;
        if (Math.abs(vn) > 75) {
          this.audio.playWallTap();
          const wallColor = this.theme ? this.theme.canvas.wallParticle : '#6ee7b7';
          this.spawnParticles(st.ion.x - n.x * ION_RADIUS, st.ion.y - n.y * ION_RADIUS, wallColor, 4, 55);
        }
      }
    }

    // 5. Update Luminous Trail
    st.trail.push({ x: st.ion.x, y: st.ion.y });
    if (st.trail.length > 22) {
      st.trail.shift();
    }

    // 6. Update Moving Spore Contamination Obstacles
    for (const sp of st.spores) {
      if (sp.type === 'patrol') {
        const t = 0.5 + 0.5 * Math.sin(st.elapsed * sp.speed + sp.phase);
        sp.x = sp.ax + (sp.bx - sp.ax) * t;
        sp.y = sp.ay + (sp.by - sp.ay) * t;
      } else if (sp.type === 'orbit') {
        const ang = st.elapsed * sp.speed + sp.phase;
        sp.x = sp.cx + Math.cos(ang) * sp.rx;
        sp.y = sp.cy + Math.sin(ang) * sp.ry;
      }
    }

    // 7. Check Collectibles
    for (const c of st.collectibles) {
      if (!c.collected) {
        const d = Math.hypot(st.ion.x - c.x, st.ion.y - c.y);
        if (d <= ION_RADIUS + c.r) {
          c.collected = true;
          st.score += 250;
          this.audio.playCollect();
          const collectColor = this.theme ? this.theme.canvas.collectParticle : '#fde68a';
          this.spawnParticles(c.x, c.y, collectColor, 16, 130);
          this.updateObjectivesState(false);
        }
      }
    }

    // 8. Check Quadrupole Relays
    for (const r of st.relays) {
      if (!r.activated) {
        const d = Math.hypot(st.ion.x - r.x, st.ion.y - r.y);
        if (d <= ION_RADIUS + r.r) {
          r.activated = true;
          st.score += 300;
          this.audio.playRelaySync();
          const relayColor = this.theme ? this.theme.canvas.relayParticle : '#4ade80';
          this.spawnParticles(r.x, r.y, relayColor, 18, 140);
          this.callbacks.onToast(`✦ ${r.label} Relay Synchronized!`);
          this.updateObjectivesState(false);
        }
      }
    }

    // 9. Check Spore & Bramble Hazards
    if (st.invulnTimer <= 0) {
      let hazardHit = null;
      for (const sp of st.spores) {
        if (Math.hypot(st.ion.x - sp.x, st.ion.y - sp.y) < ION_RADIUS + sp.r - 2) {
          hazardHit = sp;
          break;
        }
      }
      if (!hazardHit) {
        for (const br of level.brambles) {
          if (Math.hypot(st.ion.x - br.x, st.ion.y - br.y) < ION_RADIUS + br.r) {
            hazardHit = br;
            break;
          }
        }
      }

      if (hazardHit) {
        this.handleContamination(hazardHit);
      }
    }

    // 10. Update Particle Effects
    for (let i = st.particles.length - 1; i >= 0; i--) {
      const p = st.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        st.particles.splice(i, 1);
      }
    }

    // 11. Check Destination Bloom Victory
    if (!st.finished && st.unlockedGoal) {
      const distGoal = Math.hypot(st.ion.x - level.goal.x, st.ion.y - level.goal.y);
      if (distGoal <= level.goal.r * 0.85) {
        this.completeLevel();
      }
    }
  }

  updateObjectivesState(silent) {
    const st = this.state;
    const remCollect = st.collectibles.filter((c) => !c.collected).length;
    const remRelays = st.relays.filter((r) => !r.activated).length;
    const wasUnlocked = st.unlockedGoal;

    st.remainingCount = remCollect + remRelays;
    st.unlockedGoal = st.remainingCount === 0;

    if (!silent && !wasUnlocked && st.unlockedGoal) {
      this.audio.playGateOpen();
      const gateColor = this.theme ? this.theme.canvas.wallParticle : '#6ee7b7';
      this.spawnParticles(st.level.goal.x, st.level.goal.y, gateColor, 24, 150);
      this.callbacks.onToast(`✿ ${st.level.goal.label} Unlocked! Glide to the Destination!`);
    }
  }

  handleContamination(hazard) {
    const st = this.state;
    st.integrity -= 1;
    st.invulnTimer = 1.45;
    st.score = Math.max(0, st.score - 100);

    this.audio.playSporeHit();
    const sporeColor = this.theme ? this.theme.canvas.sporeParticle : '#fb7185';
    this.spawnParticles(st.ion.x, st.ion.y, sporeColor, 22, 165);

    // Knock ion away from hazard while keeping it inside tube
    const dx = st.ion.x - hazard.x;
    const dy = st.ion.y - hazard.y;
    const len = Math.hypot(dx, dy) || 1;
    st.ion.vx = (dx / len) * 195;
    st.ion.vy = (dy / len) * 195;

    if (st.integrity <= 0) {
      st.finished = true;
      this.clearInputs();
      this.callbacks.onLevelFail(st);
    } else {
      this.callbacks.onToast(`✹ Spore Contact! Integrity: ${st.integrity}/${st.maxIntegrity}`);
    }
  }

  completeLevel() {
    const st = this.state;
    st.finished = true;
    this.clearInputs();

    const par = st.level.parTime;
    const timeBonus = Math.max(0, Math.round((par * 2 - st.elapsed) * 15));
    const integrityBonus = st.integrity * 200;
    const baseClear = 500 + st.level.id * 100;
    const finalScore = st.score + baseClear + timeBonus + integrityBonus;
    st.score = finalScore;

    // Star calculation (1 to 3 stars)
    let stars = 1;
    if (st.integrity >= 2 && st.elapsed <= par * 1.45) stars = 2;
    if (st.integrity === 3 && st.elapsed <= par * 1.05) stars = 3;

    this.spawnParticles(st.level.goal.x, st.level.goal.y, '#fde68a', 34, 190);

    if (st.level.id === LEVELS.length) {
      this.audio.playVictory();
    } else {
      this.audio.playLevelComplete();
    }

    this.callbacks.onLevelComplete({
      level: st.level,
      levelIndex: st.levelIndex,
      elapsed: st.elapsed,
      score: finalScore,
      integrity: st.integrity,
      maxIntegrity: st.maxIntegrity,
      stars
    });
  }

  spawnParticles(x, y, color, count, maxSpeed) {
    if (!this.state) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * maxSpeed;
      const life = 0.35 + Math.random() * 0.45;
      this.state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.8 + Math.random() * 2.8,
        color,
        life,
        maxLife: life
      });
    }
  }
}

window.HerbariumGame = HerbariumGame;
