/* Persistence in localStorage. The game is a single key, so every write is atomic. */
(function (root) {
  'use strict';
  const KEY = { game: 'pogodi3.game', draft: 'pogodi3.draft', packs: 'pogodi3.packs', prefs: 'pogodi3.prefs' };
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

  function loadGame() {
    let raw = null;
    try { raw = localStorage.getItem(KEY.game); } catch (e) { return { game: null }; }
    if (!raw) return { game: null };
    try {
      const game = JSON.parse(raw);
      if (game.schema === root.P3.engine.SCHEMA && !root.P3.engine.checkInvariants(game).length) return { game };
    } catch (e) { /* corrupt record */ }
    return { game: null, corrupt: true };
  }

  /** 'ok' | 'conflict' (another browser tab has moved on) | 'error' */
  function saveGame(next, isNew) {
    try {
      if (!isNew) {
        const cur = read(KEY.game);
        if (cur && (cur.id !== next.id || cur.version !== next.version - 1)) return 'conflict';
      }
      localStorage.setItem(KEY.game, JSON.stringify(next));
      return 'ok';
    } catch (e) { return 'error'; }
  }
  const clearGame = () => { try { localStorage.removeItem(KEY.game); } catch (e) { /* no storage */ } };

  root.P3.storage = {
    loadGame, saveGame, clearGame,
    loadDraft: () => read(KEY.draft), saveDraft: (v) => write(KEY.draft, v),
    loadPacks: () => { const p = read(KEY.packs); return Array.isArray(p) ? p : []; }, savePacks: (v) => write(KEY.packs, v),
    loadPrefs: () => ({ sound: true, vibration: true, ...(read(KEY.prefs) || {}) }), savePrefs: (v) => write(KEY.prefs, v),
  };
})(globalThis);
