/**
 * HTML5 Canvas 2D Renderer for G0617: Herbarium Quadrupole.
 * Pre-renders static botanical glass tubes per level for 60fps mobile & desktop performance,
 * and draws dynamic glowing ions, quadrupole flora control points, tide currents, and spores.
 */
class HerbariumRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;

    this.staticCanvas = document.createElement('canvas');
    this.staticCanvas.width = this.width;
    this.staticCanvas.height = this.height;
    this.staticCtx = this.staticCanvas.getContext('2d');

    this.theme = (typeof window.getHerbariumTheme === 'function')
      ? window.getHerbariumTheme('emerald')
      : null;

    this.ambientMotes = Array.from({ length: 38 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 1.1 + Math.random() * 2.4,
      speedY: -6 - Math.random() * 14,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.38
    }));
  }

  setTheme(theme) {
    if (!theme) return;
    this.theme = theme;
  }

  _palette() {
    if (this.theme && this.theme.canvas) return this.theme.canvas;
    return window.getHerbariumTheme('emerald').canvas;
  }

  _tint(template, alpha) {
    return template.replace('{a}', alpha.toFixed(3));
  }

  /**
   * Pre-bake static greenhouse backdrop and winding botanical glass conduits for the given level.
   */
  bakeLevel(level) {
    const sctx = this.staticCtx;
    const pal = this._palette();
    sctx.clearRect(0, 0, this.width, this.height);

    // Deep conservatory background gradient
    const bg = sctx.createRadialGradient(
      this.width * 0.5, this.height * 0.44, 40,
      this.width * 0.5, this.height * 0.5, 640
    );
    bg.addColorStop(0, pal.bgCenter);
    bg.addColorStop(0.58, pal.bgMid);
    bg.addColorStop(1, pal.bgEdge);
    sctx.fillStyle = bg;
    sctx.fillRect(0, 0, this.width, this.height);

    // Soft conservatory skylight pool glow
    const floorGlow = sctx.createRadialGradient(
      this.width * 0.5, this.height * 0.92, 20,
      this.width * 0.5, this.height * 0.92, 420
    );
    floorGlow.addColorStop(0, pal.floorGlow);
    floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sctx.fillStyle = floorGlow;
    sctx.fillRect(0, 0, this.width, this.height);

    // Victorian glasshouse arched dome framing
    this._drawGlasshouseArches(sctx, pal);

    // Layered botanical fern and vine silhouettes around conservatory edges
    this._drawBotanicalSilhouettes(sctx, pal);

    // Soft diagonal sunbeam shafts from upper skylight
    this._drawSunbeams(sctx, pal);

    // Subtle botanical leaf-vein grid lines
    sctx.strokeStyle = pal.gridLine;
    sctx.lineWidth = 1;
    for (let x = 40; x < this.width; x += 40) {
      sctx.beginPath();
      sctx.moveTo(x, 0);
      sctx.lineTo(x, this.height);
      sctx.stroke();
    }
    for (let y = 40; y < this.height; y += 40) {
      sctx.beginPath();
      sctx.moveTo(0, y);
      sctx.lineTo(this.width, y);
      sctx.stroke();
    }

    // Subtle quadrupole axis lines connecting N-S and W-E flora points
    sctx.save();
    sctx.setLineDash([6, 10]);
    sctx.strokeStyle = pal.axisLine;
    sctx.lineWidth = 1.5;
    sctx.beginPath();
    sctx.moveTo(this.width / 2, 34);
    sctx.lineTo(this.width / 2, this.height - 34);
    sctx.moveTo(34, this.height / 2);
    sctx.lineTo(this.width - 34, this.height / 2);
    sctx.stroke();
    sctx.restore();

    // Draw layered botanical glass tubes (union of paths + chambers)
    const drawAllShapes = (inflate, fillOrStroke, color, shadowColor = null, shadowBlur = 0) => {
      sctx.save();
      if (shadowColor) {
        sctx.shadowColor = shadowColor;
        sctx.shadowBlur = shadowBlur;
      }
      sctx.lineCap = 'round';
      sctx.lineJoin = 'round';

      for (const path of level.paths) {
        sctx.beginPath();
        path.points.forEach((pt, idx) => {
          if (idx === 0) sctx.moveTo(pt.x, pt.y);
          else sctx.lineTo(pt.x, pt.y);
        });
        sctx.strokeStyle = color;
        sctx.lineWidth = (path.radius + inflate) * 2;
        sctx.stroke();
      }

      for (const ch of level.chambers) {
        sctx.beginPath();
        sctx.arc(ch.x, ch.y, ch.r + inflate, 0, Math.PI * 2);
        sctx.fillStyle = color;
        sctx.fill();
      }
      sctx.restore();
    };

    // Layer 1: Dark mossy outer vine casing
    drawAllShapes(11, 'stroke', pal.tubeOuter, pal.tubeOuterGlow, 20);
    // Layer 2: Bioluminescent glass rim
    drawAllShapes(4, 'stroke', pal.tubeRim);
    // Layer 3: Inner luminous rim highlight
    drawAllShapes(1.5, 'stroke', pal.tubeRimBright);
    // Layer 4: Translucent sap interior
    drawAllShapes(0, 'stroke', pal.tubeInterior);
    // Layer 5: Soft central lumen channel highlight
    drawAllShapes(-11, 'stroke', pal.tubeLumen);
    // Layer 6: Subtle glass specular highlight sheen
    sctx.save();
    sctx.globalCompositeOperation = 'screen';
    sctx.translate(-3, -3);
    drawAllShapes(-18, 'stroke', pal.tubeSpecular);
    sctx.restore();

    // Draw subtle decorative start pad
    sctx.save();
    sctx.beginPath();
    sctx.arc(level.start.x, level.start.y, 20, 0, Math.PI * 2);
    sctx.strokeStyle = pal.startPad;
    sctx.lineWidth = 2;
    sctx.setLineDash([4, 4]);
    sctx.stroke();
    sctx.restore();
  }

  _drawGlasshouseArches(ctx, pal) {
    const cx = this.width * 0.5;
    ctx.save();
    ctx.strokeStyle = pal.archStroke;
    ctx.lineWidth = 1.6;

    // Outer vaulted conservatory arch
    ctx.beginPath();
    ctx.moveTo(48, this.height);
    ctx.lineTo(48, 220);
    ctx.quadraticCurveTo(cx, -120, this.width - 48, 220);
    ctx.lineTo(this.width - 48, this.height);
    ctx.stroke();

    // Inner ribbed glass arch
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = pal.archHighlight;
    ctx.beginPath();
    ctx.moveTo(145, this.height);
    ctx.lineTo(145, 250);
    ctx.quadraticCurveTo(cx, -30, this.width - 145, 250);
    ctx.lineTo(this.width - 145, this.height);
    ctx.stroke();

    // Radial dome ribs from skylight crown
    const ribCount = 7;
    for (let i = 0; i < ribCount; i++) {
      const t = i / (ribCount - 1);
      const tx = 48 + t * (this.width - 96);
      ctx.beginPath();
      ctx.moveTo(cx, -10);
      ctx.quadraticCurveTo((cx + tx) * 0.5, 110, tx, this.height);
      ctx.stroke();
    }

    // Horizontal mullion ring
    ctx.beginPath();
    ctx.ellipse(cx, 190, this.width * 0.45, 36, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  _drawBotanicalSilhouettes(ctx, pal) {
    ctx.save();

    const drawFernCluster = (baseX, baseY, scaleX, scaleY, color) => {
      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.scale(scaleX, scaleY);
      ctx.fillStyle = color;
      ctx.strokeStyle = pal.vineStroke;
      ctx.lineWidth = 2;

      // Stem
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(32, -120, 78, -230);
      ctx.stroke();

      // Frond leaflets
      const pairs = [
        { x: 16, y: -55, rx: 28, ry: 9, ang: -0.45 },
        { x: 26, y: -92, rx: 32, ry: 9, ang: -0.35 },
        { x: 38, y: -128, rx: 27, ry: 8, ang: -0.3 },
        { x: 52, y: -162, rx: 22, ry: 7, ang: -0.25 },
        { x: 64, y: -194, rx: 16, ry: 6, ang: -0.2 }
      ];
      for (const p of pairs) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.ang);
        ctx.beginPath();
        ctx.ellipse(-p.rx * 0.85, -4, p.rx, p.ry, -0.3, 0, Math.PI * 2);
        ctx.ellipse(p.rx * 0.85, 6, p.rx * 0.9, p.ry * 0.9, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };

    // Far foliage silhouettes
    drawFernCluster(18, this.height + 10, 1.05, 1.05, pal.foliageFar);
    drawFernCluster(this.width - 18, this.height + 10, -1.05, 1.05, pal.foliageFar);
    drawFernCluster(110, this.height + 24, 0.8, 0.72, pal.foliageNear);
    drawFernCluster(this.width - 110, this.height + 24, -0.8, 0.72, pal.foliageNear);

    // Subtle hanging corner vines
    ctx.strokeStyle = pal.vineStroke;
    ctx.lineWidth = 1.6;
    const drawVine = (startX, dir) => {
      ctx.beginPath();
      ctx.moveTo(startX, -10);
      ctx.bezierCurveTo(startX + dir * 24, 60, startX - dir * 18, 120, startX + dir * 16, 178);
      ctx.stroke();

      ctx.fillStyle = pal.foliageNear;
      for (let i = 1; i <= 5; i++) {
        const ly = i * 32;
        const lx = startX + (i % 2 === 0 ? dir * 10 : -dir * 8);
        ctx.beginPath();
        ctx.ellipse(lx, ly, 11, 5, dir * (i % 2 === 0 ? 0.5 : -0.5), 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawVine(88, 1);
    drawVine(this.width - 88, -1);

    ctx.restore();
  }

  _drawSunbeams(ctx, pal) {
    ctx.save();
    const beams = [
      { x: 160, w: 120, spread: 190 },
      { x: 430, w: 145, spread: 210 },
      { x: 690, w: 110, spread: 170 }
    ];
    for (const b of beams) {
      const grad = ctx.createLinearGradient(b.x, 0, b.x + b.spread, this.height);
      grad.addColorStop(0, pal.sunbeam);
      grad.addColorStop(0.75, pal.sunbeam);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(b.x, 0);
      ctx.lineTo(b.x + b.w, 0);
      ctx.lineTo(b.x + b.w + b.spread, this.height);
      ctx.lineTo(b.x + b.spread * 0.65, this.height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  render(state, timeSec, dt) {
    const ctx = this.ctx;
    const { level, ion, activeDirs, tideInfo, collectibles, relays, spores, particles, trail, unlockedGoal } = state;

    // 1. Static pre-rendered conservatory & glass conduit
    ctx.drawImage(this.staticCanvas, 0, 0);

    // 2. Ambient floating pollen motes
    this.updateAndDrawMotes(ctx, timeSec, dt);

    // 3. Tide current zones & streamlines (when level has tide)
    if (level.tide) {
      this.drawTideCurrents(ctx, level, tideInfo, timeSec);
    }

    // 4. Spore patrol tracks (faint dotted guides so players can read strategy)
    this.drawSporeTracks(ctx, level.spores);

    // 5. Four directional Flora Control Points on compass edges + field ripples
    this.drawFloraControlPoints(ctx, activeDirs, ion, timeSec);

    // 6. Brambles (static thorn hazards)
    for (const b of level.brambles) {
      this.drawBramble(ctx, b, timeSec);
    }

    // 7. Quadrupole Relays (Level 3, 9, 10)
    for (const r of relays) {
      this.drawRelay(ctx, r, timeSec);
    }

    // 8. Collectibles (Dew Pearls / Pollen Cores / Amber / Heart Seeds)
    for (const c of collectibles) {
      if (!c.collected) {
        this.drawCollectible(ctx, c, timeSec);
      }
    }

    // 9. Destination Bloom
    this.drawDestination(ctx, level.goal, unlockedGoal, state.remainingCount, timeSec);

    // 10. Moving Spore Contamination Obstacles
    for (const sp of spores) {
      this.drawSpore(ctx, sp, timeSec);
    }

    // 11. Ion luminous trail & glowing drifting Ion
    this.drawTrail(ctx, trail);
    this.drawIon(ctx, ion, timeSec, state.invulnTimer > 0);

    // 12. Particle bursts
    this.drawParticles(ctx, particles);
  }

  updateAndDrawMotes(ctx, timeSec, dt) {
    const pal = this._palette();
    const shape = (this.theme && this.theme.particleType) || 'pollen';
    ctx.save();
    for (const m of this.ambientMotes) {
      m.y += m.speedY * dt;
      m.x += Math.sin(timeSec * 0.9 + m.drift) * 6 * dt;
      if (m.y < -8) {
        m.y = this.height + 8;
        m.x = Math.random() * this.width;
      }
      const color = this._tint(pal.moteColor, m.alpha);
      ctx.save();
      ctx.translate(m.x, m.y);
      if (shape === 'petal' || shape === 'leaf') {
        ctx.rotate(timeSec * 0.8 + m.drift);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(0, 0, m.r * 1.9, m.r * 0.95, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === 'bubble') {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, m.r * 1.35, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape === 'frost') {
        ctx.rotate(Math.PI / 4 + timeSec * 0.4);
        ctx.fillStyle = color;
        ctx.fillRect(-m.r, -m.r, m.r * 2, m.r * 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, m.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  drawTideCurrents(ctx, level, tideInfo, timeSec) {
    const pal = this._palette();
    const { phaseFactor, isFlood, isSlack } = tideInfo;
    const absStrength = Math.abs(phaseFactor);
    if (absStrength < 0.05) return;

    ctx.save();
    // Clip streamlines inside tube interior by drawing arrows near paths/zones
    for (const zone of level.tide.zones) {
      const dirX = zone.flood.x * (phaseFactor >= 0 ? 1 : -1);
      const dirY = zone.flood.y * (phaseFactor >= 0 ? 1 : -1);
      const angle = Math.atan2(dirY, dirX);

      const tint = isSlack
        ? pal.slackTint
        : isFlood
          ? this._tint(pal.floodTint, 0.18 + absStrength * 0.25)
          : this._tint(pal.ebbTint, 0.18 + absStrength * 0.25);

      // Subtle zone divider if multi-zone
      if (level.tide.zones.length > 1) {
        ctx.strokeStyle = pal.zoneBorder;
        ctx.lineWidth = 1;
        ctx.strokeRect(zone.x + 2, zone.y + 2, zone.w - 4, zone.h - 4);
      }

      const step = 95;
      const offset = (timeSec * 52 * absStrength) % step;

      ctx.strokeStyle = tint;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';

      for (let gx = zone.x + 65; gx < zone.x + zone.w - 45; gx += step) {
        for (let gy = zone.y + 65; gy < zone.y + zone.h - 45; gy += step) {
          const px = gx + Math.cos(angle) * offset * 0.6;
          const py = gy + Math.sin(angle) * offset * 0.6;
          // Only draw current chevrons inside or near the tube lumen
          if (levelSDF(level, px, py) <= 4) {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.moveTo(-10, 0);
            ctx.lineTo(8, 0);
            ctx.moveTo(2, -5);
            ctx.lineTo(8, 0);
            ctx.lineTo(2, 5);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    }
    ctx.restore();
  }

  drawSporeTracks(ctx, spores) {
    const pal = this._palette();
    ctx.save();
    ctx.setLineDash([4, 7]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = pal.sporeTrack;

    for (const sp of spores) {
      if (sp.type === 'patrol') {
        ctx.beginPath();
        ctx.moveTo(sp.ax, sp.ay);
        ctx.lineTo(sp.bx, sp.by);
        ctx.stroke();
      } else if (sp.type === 'orbit') {
        ctx.beginPath();
        ctx.ellipse(sp.cx, sp.cy, sp.rx, sp.ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawFloraControlPoints(ctx, activeDirs, ion, timeSec) {
    const pal = this._palette();
    const nodes = [
      { key: 'up', x: this.width / 2, y: 24, angle: Math.PI / 2, label: 'N • AUXIN' },
      { key: 'right', x: this.width - 26, y: this.height / 2, angle: Math.PI, label: 'E • PHLOEM' },
      { key: 'down', x: this.width / 2, y: this.height - 24, angle: -Math.PI / 2, label: 'S • RHIZOME' },
      { key: 'left', x: 26, y: this.height / 2, angle: 0, label: 'W • STOMA' }
    ];

    for (const n of nodes) {
      const active = Boolean(activeDirs[n.key]);
      ctx.save();

      // Bio-field beam toward ion when active
      if (active) {
        const grad = ctx.createLinearGradient(n.x, n.y, ion.x, ion.y);
        grad.addColorStop(0, pal.floraBeam);
        grad.addColorStop(1, pal.floraBeamEnd);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -timeSec * 80;
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(ion.x, ion.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Flora bloom petals
      ctx.translate(n.x, n.y);
      const pulse = active ? 1.25 + Math.sin(timeSec * 14) * 0.08 : 1 + Math.sin(timeSec * 2.2) * 0.04;
      ctx.scale(pulse, pulse);

      ctx.shadowColor = active ? pal.floraActive : pal.floraIdle;
      ctx.shadowBlur = active ? 20 : 8;

      const petalCount = 6;
      for (let p = 0; p < petalCount; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI * 2) / petalCount + timeSec * (active ? 1.4 : 0.25));
        ctx.beginPath();
        ctx.ellipse(0, -10, 4.5, 8.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = active ? pal.floraActive : pal.floraIdle;
        ctx.fill();
        ctx.restore();
      }

      // Center pistil
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = active ? pal.floraPistilActive : pal.floraPistilIdle;
      ctx.fill();
      ctx.restore();

      // Subtle directional label
      ctx.save();
      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = active ? pal.floraLabelActive : pal.floraLabelIdle;
      const lx = n.key === 'left' ? 42 : n.key === 'right' ? this.width - 42 : n.x;
      const ly = n.key === 'up' ? 48 : n.key === 'down' ? this.height - 42 : n.y + 27;
      ctx.fillText(n.label, lx, ly);
      ctx.restore();
    }
  }

  drawBramble(ctx, b, timeSec) {
    const pal = this._palette();
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(timeSec * 0.4);
    ctx.shadowColor = pal.brambleGlow;
    ctx.shadowBlur = 10;

    const spikes = 8;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? b.r + 5 : b.r * 0.58;
      const a = (i * Math.PI) / spikes;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = pal.brambleFill;
    ctx.fill();
    ctx.strokeStyle = pal.brambleStroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, b.r * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = pal.brambleCenter;
    ctx.fill();
    ctx.restore();
  }

  drawRelay(ctx, r, timeSec) {
    const pal = this._palette();
    ctx.save();
    ctx.translate(r.x, r.y);
    const active = r.activated;
    const ringR = r.r + (active ? 3 : Math.sin(timeSec * 4) * 1.5);

    ctx.shadowColor = active ? pal.relayActive : pal.relayIdle;
    ctx.shadowBlur = active ? 20 : 12;

    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.fillStyle = active ? 'rgba(34, 197, 94, 0.24)' : 'rgba(251, 191, 36, 0.16)';
    ctx.fill();
    ctx.strokeStyle = active ? pal.relayActive : pal.relayIdle;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.font = '800 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? '#ecfdf5' : '#fef3c7';
    ctx.fillText(active ? '✓' : r.dir, 0, 1);
    ctx.restore();
  }

  drawCollectible(ctx, c, timeSec) {
    const pal = this._palette();
    ctx.save();
    const bob = Math.sin(timeSec * 3.5 + c.x * 0.02) * 3;
    ctx.translate(c.x, c.y + bob);

    ctx.shadowColor = pal.collectGlow;
    ctx.shadowBlur = 18;

    // Outer halo
    ctx.beginPath();
    ctx.arc(0, 0, c.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
    ctx.fill();

    // Inner glowing pollen gem
    ctx.rotate(timeSec * 1.4);
    ctx.beginPath();
    ctx.moveTo(0, -c.r * 0.68);
    ctx.lineTo(c.r * 0.56, 0);
    ctx.lineTo(0, c.r * 0.68);
    ctx.lineTo(-c.r * 0.56, 0);
    ctx.closePath();
    ctx.fillStyle = pal.collectFill;
    ctx.fill();
    ctx.strokeStyle = pal.collectStroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  drawDestination(ctx, goal, unlocked, remaining, timeSec) {
    const pal = this._palette();
    ctx.save();
    ctx.translate(goal.x, goal.y);

    if (unlocked) {
      ctx.shadowColor = pal.goalGlow;
      ctx.shadowBlur = 28;

      // Rotating blooming petals
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4 + timeSec * 0.9);
        ctx.beginPath();
        ctx.ellipse(0, -goal.r * 0.62, 7, 13, 0, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? pal.goalPetalA : pal.goalPetalB;
        ctx.fill();
        ctx.restore();
      }

      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, goal.r * 0.72);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, pal.goalCoreMid);
      grad.addColorStop(1, pal.goalCoreEdge);
      ctx.beginPath();
      ctx.arc(0, 0, goal.r * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    } else {
      // Locked conservatory seal
      ctx.shadowColor = 'rgba(251, 191, 36, 0.45)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, goal.r, 0, Math.PI * 2);
      ctx.fillStyle = pal.goalLockedFill;
      ctx.fill();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = pal.goalLockedStroke;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '800 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = pal.goalLockedText;
      ctx.fillText(`🔒 ${remaining}`, 0, 1);
    }

    ctx.restore();
  }

  drawSpore(ctx, sp, timeSec) {
    const pal = this._palette();
    ctx.save();
    ctx.translate(sp.x, sp.y);

    // Warning halo
    const pulse = 1 + Math.sin(timeSec * 6 + sp.phase) * 0.12;
    ctx.beginPath();
    ctx.arc(0, 0, sp.r * 1.48 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = pal.sporeHalo;
    ctx.fill();

    // Spinning toxic cilia
    ctx.shadowColor = pal.sporeGlow;
    ctx.shadowBlur = 14;
    ctx.rotate(timeSec * 2.6 + sp.phase);
    const arms = 10;
    ctx.strokeStyle = pal.sporeCilia;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < arms; i++) {
      const a = (i * Math.PI * 2) / arms;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (sp.r * 0.6), Math.sin(a) * (sp.r * 0.6));
      ctx.lineTo(Math.cos(a) * (sp.r + 4), Math.sin(a) * (sp.r + 4));
      ctx.stroke();
    }

    // Spore core
    const grad = ctx.createRadialGradient(-3, -3, 1, 0, 0, sp.r);
    grad.addColorStop(0, pal.sporeCoreA);
    grad.addColorStop(0.45, pal.sporeCoreB);
    grad.addColorStop(1, pal.sporeCoreC);
    ctx.beginPath();
    ctx.arc(0, 0, sp.r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.restore();
  }

  drawTrail(ctx, trail) {
    if (trail.length < 2) return;
    const pal = this._palette();
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < trail.length; i++) {
      const p0 = trail[i - 1];
      const p1 = trail[i];
      const ratio = i / trail.length;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.strokeStyle = this._tint(pal.trailColor, ratio * 0.48);
      ctx.lineWidth = ratio * 11;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawIon(ctx, ion, timeSec, isInvuln) {
    if (isInvuln && Math.floor(timeSec * 16) % 2 === 0) {
      // Blink feedback while recovering
      ctx.save();
      ctx.globalAlpha = 0.45;
      this._drawIonBody(ctx, ion, timeSec);
      ctx.restore();
      return;
    }
    this._drawIonBody(ctx, ion, timeSec);
  }

  _drawIonBody(ctx, ion, timeSec) {
    const pal = this._palette();
    ctx.save();
    ctx.translate(ion.x, ion.y);

    // Outer bioluminescent aura
    ctx.shadowColor = pal.ionGlow;
    ctx.shadowBlur = 24;

    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, ION_RADIUS * 2.1);
    halo.addColorStop(0, pal.ionHaloA);
    halo.addColorStop(0.5, pal.ionHaloB);
    halo.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.beginPath();
    ctx.arc(0, 0, ION_RADIUS * 2.1, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();

    // Glowing ion sphere
    const core = ctx.createRadialGradient(-3, -3, 1, 0, 0, ION_RADIUS);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.55, pal.ionCoreMid);
    core.addColorStop(1, pal.ionCoreEdge);
    ctx.beginPath();
    ctx.arc(0, 0, ION_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = core;
    ctx.fill();

    // Orbiting mini electron speck
    const ex = Math.cos(timeSec * 5.2) * (ION_RADIUS + 5);
    const ey = Math.sin(timeSec * 5.2) * (ION_RADIUS + 5);
    ctx.beginPath();
    ctx.arc(ex, ey, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = pal.ionOrbit;
    ctx.fill();

    ctx.restore();
  }

  drawParticles(ctx, particles) {
    ctx.save();
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.restore();
  }
}

window.HerbariumRenderer = HerbariumRenderer;
