/**
 * UI Controller, Persistence & Input Wiring for G0617: Herbarium Quadrupole.
 */
(() => {
  const STORAGE_KEY = 'g0617_herbarium_progress_v1';

  const DEFAULT_SAVE = {
    unlockedLevel: 1, // 1..10
    muted: false,
    theme: 'emerald',
    ambientEffects: true,
    scores: {}, // levelId -> bestScore
    stars: {}   // levelId -> bestStars (1..3)
  };

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SAVE, scores: {}, stars: {} };
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, Math.min(LEVELS.length, Number(parsed.unlockedLevel) || 1)),
        muted: Boolean(parsed.muted),
        theme: typeof parsed.theme === 'string' && window.HERBARIUM_THEMES && window.HERBARIUM_THEMES[parsed.theme]
          ? parsed.theme
          : 'emerald',
        ambientEffects: parsed.ambientEffects !== false,
        scores: parsed.scores && typeof parsed.scores === 'object' ? parsed.scores : {},
        stars: parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {}
      };
    } catch {
      return { ...DEFAULT_SAVE, scores: {}, stars: {} };
    }
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mins = String(Math.floor(s / 60)).padStart(2, '0');
    const rem = String(s % 60).padStart(2, '0');
    return `${mins}:${rem}`;
  }

  // DOM References
  const screens = {
    menu: document.getElementById('screen-menu'),
    levels: document.getElementById('screen-levels'),
    game: document.getElementById('screen-game')
  };

  const modals = {
    help: document.getElementById('modal-help'),
    theme: document.getElementById('modal-theme'),
    pause: document.getElementById('modal-pause'),
    complete: document.getElementById('modal-complete'),
    failed: document.getElementById('modal-failed'),
    victory: document.getElementById('modal-victory')
  };

  const el = {
    ambientParticles: document.getElementById('ambient-particles'),
    menuUnlockedCount: document.getElementById('menu-unlocked-count'),
    menuTotalScore: document.getElementById('menu-total-score'),
    menuTotalStars: document.getElementById('menu-total-stars'),
    btnPlayContinue: document.getElementById('btn-play-continue'),
    btnPlayLabel: document.getElementById('btn-play-label'),
    btnLevelSelect: document.getElementById('btn-level-select'),
    btnHowToPlay: document.getElementById('btn-how-to-play'),
    btnMenuTheme: document.getElementById('btn-menu-theme'),
    menuThemeIcon: document.getElementById('menu-theme-icon'),
    btnMenuMute: document.getElementById('btn-menu-mute'),
    menuMuteIcon: document.getElementById('menu-mute-icon'),
    menuMuteLabel: document.getElementById('menu-mute-label'),

    levelsGrid: document.getElementById('levels-grid'),
    btnLevelsBack: document.getElementById('btn-levels-back'),
    btnLevelsTheme: document.getElementById('btn-levels-theme'),
    levelsThemeIcon: document.getElementById('levels-theme-icon'),
    btnLevelsMute: document.getElementById('btn-levels-mute'),
    levelsMuteIcon: document.getElementById('levels-mute-icon'),
    btnResetProgress: document.getElementById('btn-reset-progress'),

    hudLevelNum: document.getElementById('hud-level-num'),
    hudLevelName: document.getElementById('hud-level-name'),
    hudObjectiveText: document.getElementById('hud-objective-text'),
    hudProgressFill: document.getElementById('hud-progress-fill'),
    hudTideDot: document.getElementById('hud-tide-dot'),
    hudTideText: document.getElementById('hud-tide-text'),
    hudIntegrity: document.getElementById('hud-integrity'),
    hudScore: document.getElementById('hud-score'),
    hudTimer: document.getElementById('hud-timer'),
    hudMuteIcon: document.getElementById('hud-mute-icon'),
    hudThemeIcon: document.getElementById('hud-theme-icon'),

    btnHudMenu: document.getElementById('btn-hud-menu'),
    btnHudLevels: document.getElementById('btn-hud-levels'),
    btnHudPause: document.getElementById('btn-hud-pause'),
    btnHudRestart: document.getElementById('btn-hud-restart'),
    btnHudTheme: document.getElementById('btn-hud-theme'),
    btnHudMute: document.getElementById('btn-hud-mute'),

    btnPauseResume: document.getElementById('btn-pause-resume'),
    btnPauseTheme: document.getElementById('btn-pause-theme'),
    btnPauseRestart: document.getElementById('btn-pause-restart'),
    btnPauseLevels: document.getElementById('btn-pause-levels'),
    btnPauseMenu: document.getElementById('btn-pause-menu'),

    themeGrid: document.getElementById('theme-grid'),
    btnThemeClose: document.getElementById('btn-theme-close'),
    btnThemeDone: document.getElementById('btn-theme-done'),
    btnToggleAmbient: document.getElementById('btn-toggle-ambient'),

    briefTag: document.getElementById('brief-tag'),
    briefText: document.getElementById('brief-text'),
    stageToast: document.getElementById('stage-toast'),

    btnHelpClose: document.getElementById('btn-help-close'),
    btnHelpOk: document.getElementById('btn-help-ok'),

    completeBadge: document.getElementById('complete-badge'),
    completeTitle: document.getElementById('complete-title'),
    completeSubtitle: document.getElementById('complete-subtitle'),
    completeStars: document.getElementById('complete-stars'),
    completeTime: document.getElementById('complete-time'),
    completeScore: document.getElementById('complete-score'),
    completeIntegrity: document.getElementById('complete-integrity'),
    btnNextLevel: document.getElementById('btn-next-level'),
    btnCompleteRestart: document.getElementById('btn-complete-restart'),
    btnCompleteLevels: document.getElementById('btn-complete-levels'),
    btnCompleteMenu: document.getElementById('btn-complete-menu'),

    btnFailRestart: document.getElementById('btn-fail-restart'),
    btnFailLevels: document.getElementById('btn-fail-levels'),
    btnFailMenu: document.getElementById('btn-fail-menu'),

    victoryTime: document.getElementById('victory-time'),
    victoryTotalScore: document.getElementById('victory-total-score'),
    victoryTotalStars: document.getElementById('victory-total-stars'),
    btnVictoryLevels: document.getElementById('btn-victory-levels'),
    btnVictoryReplay: document.getElementById('btn-victory-replay'),
    btnVictoryMenu: document.getElementById('btn-victory-menu')
  };

  const floraButtons = Array.from(document.querySelectorAll('.flora-btn[data-dir]'));
  const canvas = document.getElementById('game-canvas');

  let progress = loadProgress();
  let currentLevelIndex = 0;
  let toastTimeout = null;
  let activeScreen = 'menu';

  const audio = new HerbariumAudio();
  audio.setMuted(progress.muted);

  const game = new HerbariumGame(canvas, audio, {
    onStateUpdate: updateHUD,
    onActiveDirsChange: syncFloraButtonsUI,
    onToast: showToast,
    onLevelComplete: handleLevelComplete,
    onLevelFail: handleLevelFail
  });

  function spawnAmbientParticles(theme) {
    if (!el.ambientParticles) return;
    const shape = (theme && theme.particleType) || 'pollen';
    el.ambientParticles.innerHTML = '';
    const count = 22;
    for (let i = 0; i < count; i++) {
      const node = document.createElement('span');
      const size = shape === 'petal' || shape === 'leaf'
        ? 8 + Math.random() * 8
        : 4 + Math.random() * 6;
      node.className = `ambient-particle shape-${shape}`;
      node.style.width = `${size}px`;
      node.style.height = `${shape === 'petal' || shape === 'leaf' ? size * 0.65 : size}px`;
      node.style.left = `${Math.random() * 100}%`;
      node.style.animationDuration = `${12 + Math.random() * 16}s`;
      node.style.animationDelay = `${-Math.random() * 20}s`;
      node.style.setProperty('--drift-x', `${(Math.random() - 0.5) * 140}px`);
      el.ambientParticles.appendChild(node);
    }
  }

  function applyAmbientSetting() {
    document.body.classList.toggle('ambient-reduced', !progress.ambientEffects);
    if (el.btnToggleAmbient) {
      el.btnToggleAmbient.textContent = progress.ambientEffects ? 'On' : 'Off';
      el.btnToggleAmbient.setAttribute('aria-pressed', String(progress.ambientEffects));
    }
  }

  function renderThemeGrid() {
    if (!el.themeGrid || typeof window.listHerbariumThemes !== 'function') return;
    const themes = window.listHerbariumThemes();
    el.themeGrid.innerHTML = '';

    for (const theme of themes) {
      const active = theme.id === progress.theme;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `theme-card${active ? ' active' : ''}`;
      card.setAttribute('role', 'listitem');
      card.dataset.themeId = theme.id;

      const swatchesHtml = theme.swatches
        .map((hex) => `<span class="theme-swatch" style="background:${hex}"></span>`)
        .join('');

      card.innerHTML = `
        <div class="theme-card-top">
          <span class="theme-card-title"><span>${theme.icon}</span><span>${theme.name}</span></span>
          <span class="theme-active-badge">Active</span>
        </div>
        <p class="theme-card-tagline">${theme.tagline}</p>
        <div class="theme-swatches">${swatchesHtml}</div>
      `;

      card.addEventListener('click', () => {
        setTheme(theme.id, true);
      });
      el.themeGrid.appendChild(card);
    }
  }

  function setTheme(themeId, announce = false) {
    if (typeof window.applyHerbariumTheme !== 'function') return;
    const theme = window.applyHerbariumTheme(themeId);
    progress.theme = theme.id;
    saveProgress(progress);

    game.setTheme(theme);
    spawnAmbientParticles(theme);
    if (el.menuThemeIcon) el.menuThemeIcon.textContent = theme.icon;
    if (el.levelsThemeIcon) el.levelsThemeIcon.textContent = theme.icon;
    if (el.hudThemeIcon) el.hudThemeIcon.textContent = theme.icon;
    renderThemeGrid();

    if (announce && activeScreen === 'game') {
      showToast(`${theme.icon} Theme: ${theme.name}`);
    }
  }

  function cycleTheme() {
    if (typeof window.nextHerbariumThemeId !== 'function') return;
    const nextId = window.nextHerbariumThemeId(progress.theme);
    setTheme(nextId, true);
  }

  function openThemeModal() {
    renderThemeGrid();
    applyAmbientSetting();
    if (activeScreen === 'game' && game.state && !game.state.finished && !game.paused) {
      game.setPaused(true);
    }
    modals.theme.classList.remove('hidden');
  }

  function closeThemeModal() {
    modals.theme.classList.add('hidden');
    if (activeScreen === 'game' && modals.pause.classList.contains('hidden') && !isBlockingModalOpen()) {
      game.setPaused(false);
    }
  }

  function showToast(msg) {
    el.stageToast.textContent = msg;
    el.stageToast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      el.stageToast.classList.remove('show');
    }, 2200);
  }

  function closeAllModals() {
    Object.values(modals).forEach((m) => m.classList.add('hidden'));
  }

  function isBlockingModalOpen() {
    return (
      !modals.complete.classList.contains('hidden') ||
      !modals.failed.classList.contains('hidden') ||
      !modals.victory.classList.contains('hidden') ||
      !modals.help.classList.contains('hidden') ||
      !modals.theme.classList.contains('hidden')
    );
  }

  function pauseGame() {
    if (activeScreen !== 'game' || !game.state || game.state.finished) return;
    if (isBlockingModalOpen()) return;
    if (!game.paused) {
      game.setPaused(true);
    }
    modals.pause.classList.remove('hidden');
  }

  function resumeGame() {
    if (activeScreen !== 'game') return;
    modals.pause.classList.add('hidden');
    if (game.paused) {
      game.setPaused(false);
    }
  }

  function togglePause() {
    if (!modals.pause.classList.contains('hidden')) {
      resumeGame();
    } else {
      pauseGame();
    }
  }

  function switchScreen(name) {
    closeAllModals();
    activeScreen = name;
    Object.entries(screens).forEach(([k, node]) => {
      node.classList.toggle('active', k === name);
    });

    if (name !== 'game') {
      game.stop();
    }
    if (name === 'menu') {
      refreshMenuStats();
    } else if (name === 'levels') {
      renderLevelsGrid();
    }
  }

  function getTotals() {
    let totalScore = 0;
    let totalStars = 0;
    for (const lvl of LEVELS) {
      totalScore += Number(progress.scores[lvl.id] || 0);
      totalStars += Number(progress.stars[lvl.id] || 0);
    }
    return { totalScore, totalStars };
  }

  function refreshMenuStats() {
    const { totalScore, totalStars } = getTotals();
    el.menuUnlockedCount.textContent = `${progress.unlockedLevel} / ${LEVELS.length}`;
    el.menuTotalScore.textContent = totalScore.toLocaleString();
    el.menuTotalStars.textContent = `${totalStars} / ${LEVELS.length * 3}`;

    const nextLvl = Math.min(progress.unlockedLevel, LEVELS.length);
    el.btnPlayLabel.textContent = nextLvl === 1 && !progress.scores[1]
      ? 'Start Level 1'
      : `Continue Level ${nextLvl}`;
  }

  function refreshMuteUI() {
    const muted = audio.isMuted();
    const icon = muted ? '🔇' : '🔊';
    el.menuMuteIcon.textContent = icon;
    el.menuMuteLabel.textContent = muted ? 'Sound: Off' : 'Sound: On';
    el.btnMenuMute.setAttribute('aria-pressed', String(muted));
    el.levelsMuteIcon.textContent = icon;
    el.hudMuteIcon.textContent = icon;
  }

  function toggleMute() {
    audio.setMuted(!audio.isMuted());
    progress.muted = audio.isMuted();
    saveProgress(progress);
    refreshMuteUI();
  }

  function renderLevelsGrid() {
    el.levelsGrid.innerHTML = '';
    for (let i = 0; i < LEVELS.length; i++) {
      const lvl = LEVELS[i];
      const unlocked = lvl.id <= progress.unlockedLevel;
      const bestScore = progress.scores[lvl.id] || 0;
      const bestStars = progress.stars[lvl.id] || 0;
      const completed = bestStars > 0;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card${unlocked ? '' : ' locked'}${completed ? ' completed' : ''}`;
      card.setAttribute('role', 'listitem');
      card.disabled = !unlocked;
      card.dataset.levelId = String(lvl.id);

      const starHtml = [1, 2, 3]
        .map((n) => `<span class="${n <= bestStars ? '' : 'dim'}">★</span>`)
        .join('');

      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-num-pill">Level ${lvl.id}</span>
          <span class="level-stars-mini" aria-label="${bestStars} of 3 stars">${unlocked ? starHtml : '🔒'}</span>
        </div>
        <div>
          <div class="level-card-title">${lvl.name}</div>
          <p class="level-card-desc">${lvl.description}</p>
        </div>
        <div class="level-card-foot">
          <span>${bestScore > 0 ? `Best: ${bestScore.toLocaleString()}` : lvl.tag}</span>
          <span class="level-play-tag">${unlocked ? (completed ? 'Replay ▶' : 'Play ▶') : 'Locked'}</span>
        </div>
      `;

      if (unlocked) {
        card.addEventListener('click', () => startLevel(i));
      }
      el.levelsGrid.appendChild(card);
    }
  }

  function startLevel(index) {
    currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = LEVELS[currentLevelIndex];

    switchScreen('game');
    el.hudLevelNum.textContent = `Level ${lvl.id} / ${LEVELS.length}`;
    el.hudLevelName.textContent = lvl.name;
    el.briefTag.textContent = lvl.tag;
    el.briefText.textContent = lvl.brief;
    el.stageToast.classList.remove('show');

    game.loadLevel(currentLevelIndex);
  }

  function updateHUD(st) {
    if (!st) return;
    const done = st.totalObjectives - st.remainingCount;
    const pct = st.totalObjectives > 0
      ? Math.round((done / st.totalObjectives) * 100)
      : (st.unlockedGoal ? 100 : 0);

    el.hudObjectiveText.textContent = st.unlockedGoal
      ? 'Reach Exit!'
      : `${done} / ${st.totalObjectives}`;
    el.hudProgressFill.style.width = `${pct}%`;

    // Tide display
    el.hudTideDot.classList.remove('flood', 'ebb');
    if (!st.level.tide) {
      el.hudTideText.textContent = 'CALM';
    } else {
      el.hudTideText.textContent = st.tideInfo.label;
      if (!st.tideInfo.isSlack) {
        el.hudTideDot.classList.add(st.tideInfo.isFlood ? 'flood' : 'ebb');
      }
    }

    // Integrity bio-cells
    const cells = el.hudIntegrity.children;
    for (let i = 0; i < cells.length; i++) {
      cells[i].classList.toggle('active', i < st.integrity);
    }

    el.hudScore.textContent = st.score.toLocaleString();
    el.hudTimer.textContent = formatTime(st.elapsed);
  }

  function syncFloraButtonsUI(activeDirs) {
    for (const btn of floraButtons) {
      const dir = btn.dataset.dir;
      btn.classList.toggle('active', Boolean(activeDirs[dir]));
    }
  }

  function handleLevelComplete(result) {
    const lvl = result.level;
    const prevBestScore = progress.scores[lvl.id] || 0;
    const prevBestStars = progress.stars[lvl.id] || 0;

    progress.scores[lvl.id] = Math.max(prevBestScore, result.score);
    progress.stars[lvl.id] = Math.max(prevBestStars, result.stars);
    if (lvl.id >= progress.unlockedLevel && lvl.id < LEVELS.length) {
      progress.unlockedLevel = lvl.id + 1;
    }
    saveProgress(progress);

    if (lvl.id === LEVELS.length) {
      // Final Victory Screen after Level 10!
      const { totalScore, totalStars } = getTotals();
      el.victoryTime.textContent = formatTime(result.elapsed);
      el.victoryTotalScore.textContent = totalScore.toLocaleString();
      el.victoryTotalStars.textContent = `${totalStars} / ${LEVELS.length * 3} ★`;
      modals.victory.classList.remove('hidden');
      return;
    }

    el.completeBadge.textContent = `LEVEL ${lvl.id} CLEARED`;
    el.completeTitle.textContent = `Level ${lvl.id} Complete!`;
    el.completeSubtitle.textContent = `${lvl.name} stabilized. Level ${lvl.id + 1} is now unlocked.`;
    el.completeTime.textContent = formatTime(result.elapsed);
    el.completeScore.textContent = result.score.toLocaleString();
    el.completeIntegrity.textContent = `${result.integrity} / ${result.maxIntegrity}`;

    const starEls = el.completeStars.querySelectorAll('.star');
    starEls.forEach((s, idx) => s.classList.toggle('lit', idx < result.stars));

    modals.complete.classList.remove('hidden');
  }

  function handleLevelFail() {
    modals.failed.classList.remove('hidden');
  }

  // ==================== BUTTON & MODAL LISTENERS ====================
  el.btnPlayContinue.addEventListener('click', () => {
    audio.init();
    const targetIdx = Math.min(progress.unlockedLevel - 1, LEVELS.length - 1);
    startLevel(targetIdx);
  });

  el.btnLevelSelect.addEventListener('click', () => switchScreen('levels'));
  el.btnLevelsBack.addEventListener('click', () => switchScreen('menu'));
  el.btnMenuMute.addEventListener('click', toggleMute);
  el.btnLevelsMute.addEventListener('click', toggleMute);
  el.btnHudMute.addEventListener('click', toggleMute);

  el.btnMenuTheme.addEventListener('click', openThemeModal);
  el.btnLevelsTheme.addEventListener('click', openThemeModal);
  el.btnHudTheme.addEventListener('click', openThemeModal);
  el.btnPauseTheme.addEventListener('click', () => {
    modals.pause.classList.add('hidden');
    openThemeModal();
  });
  el.btnThemeClose.addEventListener('click', closeThemeModal);
  el.btnThemeDone.addEventListener('click', closeThemeModal);
  el.btnToggleAmbient.addEventListener('click', () => {
    progress.ambientEffects = !progress.ambientEffects;
    saveProgress(progress);
    applyAmbientSetting();
  });

  el.btnHowToPlay.addEventListener('click', () => {
    modals.help.classList.remove('hidden');
  });
  el.btnHelpClose.addEventListener('click', () => modals.help.classList.add('hidden'));
  el.btnHelpOk.addEventListener('click', () => modals.help.classList.add('hidden'));

  el.btnResetProgress.addEventListener('click', () => {
    if (window.confirm('Reset all unlocked levels, scores, and stars?')) {
      progress = {
        unlockedLevel: 1,
        muted: audio.isMuted(),
        theme: progress.theme,
        ambientEffects: progress.ambientEffects,
        scores: {},
        stars: {}
      };
      saveProgress(progress);
      renderLevelsGrid();
      refreshMenuStats();
    }
  });

  el.btnHudMenu.addEventListener('click', () => switchScreen('menu'));
  el.btnHudLevels.addEventListener('click', () => switchScreen('levels'));
  el.btnHudPause.addEventListener('click', togglePause);
  el.btnHudRestart.addEventListener('click', () => startLevel(currentLevelIndex));

  el.btnPauseResume.addEventListener('click', resumeGame);
  el.btnPauseRestart.addEventListener('click', () => startLevel(currentLevelIndex));
  el.btnPauseLevels.addEventListener('click', () => switchScreen('levels'));
  el.btnPauseMenu.addEventListener('click', () => switchScreen('menu'));

  el.btnNextLevel.addEventListener('click', () => {
    if (currentLevelIndex + 1 < LEVELS.length) {
      startLevel(currentLevelIndex + 1);
    }
  });
  el.btnCompleteRestart.addEventListener('click', () => startLevel(currentLevelIndex));
  el.btnCompleteLevels.addEventListener('click', () => switchScreen('levels'));
  el.btnCompleteMenu.addEventListener('click', () => switchScreen('menu'));

  el.btnFailRestart.addEventListener('click', () => startLevel(currentLevelIndex));
  el.btnFailLevels.addEventListener('click', () => switchScreen('levels'));
  el.btnFailMenu.addEventListener('click', () => switchScreen('menu'));

  el.btnVictoryLevels.addEventListener('click', () => switchScreen('levels'));
  el.btnVictoryReplay.addEventListener('click', () => startLevel(LEVELS.length - 1));
  el.btnVictoryMenu.addEventListener('click', () => switchScreen('menu'));

  // ==================== KEYBOARD CONTROLS ====================
  const KEY_TO_DIR = {
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right'
  };

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyM') {
      toggleMute();
      return;
    }

    if (e.code === 'KeyT') {
      cycleTheme();
      return;
    }

    if (e.code === 'Escape' && !modals.theme.classList.contains('hidden')) {
      e.preventDefault();
      closeThemeModal();
      return;
    }

    if (activeScreen !== 'game') return;

    if (e.code === 'KeyP' || e.code === 'Escape') {
      e.preventDefault();
      togglePause();
      return;
    }

    if (game.paused || isBlockingModalOpen()) return;

    const dir = KEY_TO_DIR[e.code];
    if (dir) {
      e.preventDefault();
      audio.init();
      game.setKeyDir(dir, true);
      return;
    }

    if (e.code === 'KeyR') {
      e.preventDefault();
      startLevel(currentLevelIndex);
    }
  });

  window.addEventListener('keyup', (e) => {
    const dir = KEY_TO_DIR[e.code];
    if (dir) {
      game.setKeyDir(dir, false);
    }
  });

  window.addEventListener('blur', () => {
    game.clearInputs();
    pauseGame();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      game.clearInputs();
      pauseGame();
    }
  });

  // ==================== MOUSE & TOUCH FLORA BUTTONS ====================
  for (const btn of floraButtons) {
    const dir = btn.dataset.dir;
    const press = (e) => {
      e.preventDefault();
      audio.init();
      game.setPointerDir(dir, true);
    };
    const release = (e) => {
      e.preventDefault();
      game.setPointerDir(dir, false);
    };

    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
  }

  // Expose debug/test hook safely for automated inspection if needed
  window.__herbariumApp = {
    getState: () => game.state,
    startLevel: (idx) => startLevel(idx),
    getProgress: () => progress,
    setTheme: (id) => setTheme(id, false),
    cycleTheme,
    listThemes: () => (window.listHerbariumThemes ? window.listHerbariumThemes() : [])
  };

  // Initialize UI on load
  applyAmbientSetting();
  setTheme(progress.theme, false);
  refreshMuteUI();
  refreshMenuStats();
})();
