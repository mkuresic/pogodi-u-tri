/* Clock, randomness, sound, vibration and screen. */
(function (root) {
  'use strict';
  // performance.now() stops on some devices while they sleep. A forward jump of the wall clock
  // is added and a backward one ignored, so time can never be extended.
  let lastMono = performance.now();
  let lastWall = Date.now();
  let slept = 0;
  function now() {
    const m = performance.now();
    const w = Date.now();
    const gap = (w - lastWall) - (m - lastMono);
    if (gap > 1500) slept += gap;
    lastMono = m; lastWall = w;
    return m + slept;
  }
  function randInt(n) {
    const buf = new Uint32Array(1);
    const limit = Math.floor(4294967296 / n) * n;
    do crypto.getRandomValues(buf); while (buf[0] >= limit);
    return buf[0] % n;
  }
  function id() {
    const b = crypto.getRandomValues(new Uint8Array(12));
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  }

  let ctx = null;
  let prefs = { sound: true, vibration: true };
  function unlock() {
    if (!prefs.sound) return;
    try {
      ctx = ctx || new (root.AudioContext || root.webkitAudioContext)();
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch (e) { ctx = null; }
  }
  function tone(freq, at, len, type = 'triangle', vol = 0.2, to = freq) {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + len + 0.02);
  }
  const CUES = {
    start: [() => { tone(330, 0, 0.12); tone(495, 0.1, 0.18); }, 40],
    correct: [() => { tone(660, 0, 0.09); tone(990, 0.07, 0.16); }, 30],
    defer: [() => tone(300, 0, 0.14, 'triangle', 0.16, 200), 20],
    tick: [() => tone(880, 0, 0.05, 'square', 0.05), 25],
    end: [() => { tone(260, 0, 0.28, 'sawtooth', 0.16, 180); tone(180, 0.24, 0.5, 'sawtooth', 0.16, 90); }, [180, 80, 260]],
    win: [() => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3)), [60, 60, 60, 60, 200]],
  };
  function cue(name) {
    const [play, buzz] = CUES[name];
    if (prefs.sound && ctx && ctx.state === 'running') { try { play(); } catch (e) { /* sound is not essential */ } }
    if (prefs.vibration && navigator.vibrate) { try { navigator.vibrate(buzz); } catch (e) { /* same */ } }
  }

  let lock = null;
  let wantLock = false;
  async function keepAwake(on) {
    wantLock = on;
    try {
      if (on && !lock && navigator.wakeLock && document.visibilityState === 'visible') {
        const l = await navigator.wakeLock.request('screen');
        if (!wantLock) { l.release(); return; }
        lock = l;
        l.addEventListener('release', () => { if (lock === l) lock = null; });
      } else if (!on && lock) { const l = lock; lock = null; await l.release(); }
    } catch (e) { /* e.g. battery saver */ }
  }

  root.P3.device = {
    env: { now, utc: () => Date.now(), randInt, id }, cue, unlock, keepAwake, wantsAwake: () => wantLock,
    canVibrate: typeof navigator.vibrate === 'function', setPrefs: (p) => { prefs = p; },
  };
})(globalThis);
