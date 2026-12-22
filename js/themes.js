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

  window.HERBARIUM_THEME_ORDER = THEME_ORDER;
  window.HERBARIUM_THEMES = THEMES;
  window.registerHerbariumTheme = registerTheme;
})();
