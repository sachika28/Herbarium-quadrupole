/**
 * Theme Registry & Palette System for G0617: Herbarium Quadrupole.
 * Centralizes UI CSS tokens and Canvas 2D conservatory colors for every theme.
 */
(() => {
  const THEME_ORDER = [];
  const THEMES = {};

  function registerTheme(theme) {
    THEMES[theme.id] = theme;
    THEME_ORDER.push(theme.id);
  }

  registerTheme({
    id: 'emerald',
    name: 'Emerald Conservatory',
    icon: '🌿',
    tagline: 'Bioluminescent glasshouse drenched in soft moss & jade light.',
    particleType: 'pollen',
    swatches: ['#05140d', '#10b981', '#5eead4', '#fbbf24'],
    canvas: {
      bgCenter: '#0d3522',
      bgMid: '#071d12',
      bgEdge: '#030c07',
      gridLine: 'rgba(110, 231, 183, 0.055)',
      axisLine: 'rgba(94, 234, 212, 0.11)',
      archStroke: 'rgba(110, 231, 183, 0.14)',
      archHighlight: 'rgba(167, 243, 208, 0.08)',
      foliageFar: 'rgba(8, 38, 24, 0.58)',
      foliageNear: 'rgba(16, 62, 39, 0.48)',
      vineStroke: 'rgba(52, 211, 153, 0.18)',
      sunbeam: 'rgba(167, 243, 208, 0.06)',
      floorGlow: 'rgba(16, 185, 129, 0.12)',
      tubeOuter: '#04140c',
      tubeOuterGlow: 'rgba(16, 185, 129, 0.28)',
      tubeRim: '#257953',
      tubeRimBright: '#4ade80',
      tubeInterior: '#0c2b1c',
      tubeLumen: '#123e28',
      tubeSpecular: 'rgba(209, 250, 229, 0.22)',
      startPad: 'rgba(94, 234, 212, 0.42)',
      moteColor: 'rgba(167, 243, 208, {a})',
      floraBeam: 'rgba(110, 231, 183, 0.45)',
      floraBeamEnd: 'rgba(94, 234, 212, 0.04)',
      floraActive: '#6ee7b7',
      floraIdle: 'rgba(52, 211, 153, 0.45)',
      floraPistilActive: '#fef3c7',
      floraPistilIdle: '#a7f3d0',
      floraLabelActive: '#a7f3d0',
      floraLabelIdle: 'rgba(153, 203, 179, 0.58)',
      floodTint: 'rgba(56, 189, 248, {a})',
      ebbTint: 'rgba(251, 191, 36, {a})',
      slackTint: 'rgba(167, 243, 208, 0.14)',
      zoneBorder: 'rgba(110, 231, 183, 0.12)',
      sporeTrack: 'rgba(251, 113, 133, 0.24)',
      sporeHalo: 'rgba(225, 29, 72, 0.18)',
      sporeGlow: '#fb7185',
      sporeCilia: '#fda4af',
      sporeCoreA: '#fecdd3',
      sporeCoreB: '#fb7185',
      sporeCoreC: '#9f1239',
      brambleGlow: '#f97316',
      brambleFill: '#7c2d12',
      brambleStroke: '#fb923c',
      brambleCenter: '#fdba74',
      relayActive: '#4ade80',
      relayIdle: '#fbbf24',
      collectGlow: '#fbbf24',
      collectFill: '#fde68a',
      collectStroke: '#f59e0b',
      goalGlow: '#4ade80',
      goalPetalA: 'rgba(74, 222, 128, 0.7)',
      goalPetalB: 'rgba(94, 234, 212, 0.7)',
      goalCoreMid: '#6ee7b7',
      goalCoreEdge: 'rgba(16, 185, 129, 0.15)',
      goalLockedFill: 'rgba(15, 46, 32, 0.85)',
      goalLockedStroke: '#fbbf24',
      goalLockedText: '#fde68a',
      ionGlow: '#5eead4',
      ionHaloA: 'rgba(167, 243, 208, 0.72)',
      ionHaloB: 'rgba(45, 212, 191, 0.25)',
      ionCoreMid: '#5eead4',
      ionCoreEdge: '#059669',
      ionOrbit: '#fef3c7',
      trailColor: 'rgba(94, 234, 212, {a})',
      wallParticle: '#6ee7b7',
      collectParticle: '#fde68a',
      relayParticle: '#4ade80',
      sporeParticle: '#fb7185'
    }
  });

  window.HERBARIUM_THEME_ORDER = THEME_ORDER;
  window.HERBARIUM_THEMES = THEMES;
  window.registerHerbariumTheme = registerTheme;
})();
