/* UI: renders the screen from state and sends commands to the engine. Never mutates game state directly. */
(function () {
  'use strict';
  const { engine: E, packs: K, T, storage: S, device: D, builtinPacks } = globalThis.P3;
  const L = E.LIMITS;
  const env = D.env;
  const root = document.getElementById('app');
  const dlg = document.getElementById('dialog');
  const toastEl = document.getElementById('toast');
  const COLORS = Object.keys(T.colors);

  let prefs = S.loadPrefs();
  let customPacks = S.loadPacks();
  let draft = null;
  let game = null;
  let pending = null;      // state waiting for a successful write
  let memoryOnly = false;  // the user agreed to play without saving
  let corrupt = false;
  let ui = { screen: 'home' };
  let guardUntil = 0;      // taps before this moment belong to the previous screen
  let lastKey = '';
  let timer = null;
  let lastTick = null;
  D.setPrefs(prefs);

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* ---------- Icons ---------- */
  const SHAPES = {
    rose: '<circle cx="12" cy="12" r="9"/>', blue: '<path d="M12 2.5 22 21H2z"/>', green: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/>',
    amber: '<path d="M12 1.5 22.5 12 12 22.5 1.5 12z"/>', violet: '<path d="m12 1.8 3 6.7 7.3.8-5.4 4.9 1.5 7.2L12 17.8l-6.4 3.6 1.5-7.2L1.7 9.3l7.3-.8z"/>',
    slate: '<path d="M8 2.5h8V8h5.5v8H16v5.5H8V16H2.5V8H8z"/>',
  };
  const badge = (key) => `<span class="badge badge-${key}"><svg viewBox="0 0 24 24" aria-hidden="true">${SHAPES[key]}</svg></span>`;
  const ICON = {
    back: '<path d="M15 5l-7 7 7 7"/>', up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', remove: '<path d="M6 6l12 12M18 6L6 18"/>',
    move: '<path d="M4 8h15l-4-4M20 16H5l4 4"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  };
  const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

  /* ---------- Game setup ---------- */
  const newPlayer = (n) => ({ id: env.id(), name: '', num: n });
  function freeNumber() { const used = allPlayers().map((p) => p.num); let n = 1; while (used.includes(n)) n++; return n; }
  const allPlayers = () => draft.teams.flatMap((t) => t.players);
  function newTeam() {
    const i = COLORS.findIndex((c) => !draft.teams.some((t) => t.colorKey === c));
    return { id: env.id(), name: '', colorKey: COLORS[i], players: [] };
  }
  const teamLabel = (t) => K.clean(t.name) || T.teamNames[COLORS.indexOf(t.colorKey)];
  const playerLabel = (p) => K.clean(p.name) || T.player(p.num);

  function defaultDraft() {
    draft = { deckSize: 40, turnSec: 30, packIds: ['hr-mixed-v1'], maxDifficulty: 3, startTeam: 'random', teams: [] };
    for (let i = 0; i < 2; i++) {
      const t = newTeam();
      draft.teams.push(t);
      for (let j = 0; j < 3; j++) t.players.push(newPlayer(freeNumber()));
    }
    return draft;
  }
  function validDraft(d) {
    return d && Array.isArray(d.packIds) && Number.isInteger(d.deckSize) && Number.isInteger(d.turnSec) && Array.isArray(d.teams)
      && d.teams.length >= L.minTeams && d.teams.length <= L.maxTeams
      && d.teams.every((t) => t && COLORS.includes(t.colorKey) && Array.isArray(t.players) && t.players.every((p) => p && p.id && Number.isInteger(p.num)));
  }
  draft = S.loadDraft();
  if (!validDraft(draft)) defaultDraft();
  const saveDraft = () => S.saveDraft(draft);

  /** Kind of term (film, song…): without it an ambiguous title cannot be explained fairly. */
  const kind = (c) => T.packs.kinds[c.category] || '';
  const packName = (p) => (p.custom ? p.name : T.packs.names[p.id]);
  const allPacks = () => [...builtinPacks, ...customPacks];
  const currentPool = () => K.buildPool(allPacks().filter((p) => draft.packIds.includes(p.id)), { maxDifficulty: draft.maxDifficulty });
  const setupInput = () => ({
    config: { deckSize: draft.deckSize, turnMs: draft.turnSec * 1000, packIds: draft.packIds, maxDifficulty: draft.maxDifficulty },
    teams: draft.teams.map((t) => ({ id: t.id, name: teamLabel(t), colorKey: t.colorKey, players: t.players.map((p) => ({ id: p.id, name: playerLabel(p) })) })),
  });
  const setupErrors = () => { const s = setupInput(); return E.validateSetup(s.config, s.teams, currentPool().length); };

  function draftFromGame(g) {
    let n = 0;
    const known = allPacks().map((p) => p.id);
    const packIds = g.config.packIds.filter((id) => known.includes(id));
    draft = {
      deckSize: g.config.deckSize, turnSec: g.config.turnMs / 1000, packIds, maxDifficulty: g.config.maxDifficulty, startTeam: 'random',
      teams: g.teams.map((t) => ({ id: t.id, name: t.name, colorKey: t.colorKey, players: t.memberIds.map((id) => ({ id, name: E.playerById(g, id).name, num: ++n })) })),
    };
    saveDraft();
  }

  function startGame() {
    const res = E.createGame({ ...setupInput(), cards: currentPool(), startTeam: draft.startTeam }, env);
    if (!res.ok) { go('players'); return; }
    memoryOnly = false;
    commit(res.state, true);
  }

  /* ---------- Commands and saving ---------- */
  function dispatch(cmd) {
    if (pending || !game) return;
    const res = E.apply(game, { ...cmd, expectedVersion: game.version }, env);
    if (res.state !== game) commit(res.state, false);
  }

  /** A new state counts only once it has been written. */
  function commit(next, isNew) {
    if (!memoryOnly) {
      const r = S.saveGame(next, isNew);
      if (r === 'conflict') { stopTimer(); game = null; go('home'); toast(T.otherTab); return; }
      if (r === 'error') {
        pending = { next, isNew };
        ask({ title: T.save.title, text: T.save.text, yes: T.save.retry, no: T.save.skip, sticky: true },
          () => { const p = pending; pending = null; commit(p.next, p.isNew); },
          () => { const p = pending; pending = null; memoryOnly = true; commit(p.next, p.isNew); });
        return;
      }
    }
    if (next.phase === 'aborted') { S.clearGame(); game = null; go('home'); return; }
    const prev = isNew ? null : game;
    game = next;
    ui = { screen: 'game', fix: ui.fix && next.phase === 'turnReview' };
    effects(prev, next);
    render();
  }

  function effects(prev, next) {
    const was = prev && prev.phase;
    if (next.phase === 'turn') {
      if (was !== 'turn') { D.cue('start'); lastTick = null; startTimer(); D.keepAwake(true); } else if (next.scores.length > prev.scores.length) D.cue('correct');
      else D.cue('defer');
    } else if (was === 'turn') {
      stopTimer();
      D.keepAwake(false);
      if (next.phase === 'turnReview') D.cue(next.turn.endReason === 'cleared' ? 'win' : 'end');
    } else if (next.phase === 'finished') D.cue('win');
  }

  /* ---------- Time ---------- */
  function startTimer() { stopTimer(); timer = setInterval(tick, 100); }
  function stopTimer() { clearInterval(timer); timer = null; }
  function tick() {
    if (!game || game.phase !== 'turn') { stopTimer(); return; }
    const left = game.turn.deadline - env.now();
    if (left <= 0) {
      if (!pending) dispatch({ type: 'ExpireTurn', turnId: game.turn.id });
      return;
    }
    paintTimer(left);
    const sec = Math.ceil(left / 1000);
    if (sec <= 5 && sec !== lastTick) { lastTick = sec; D.cue('tick'); }
  }
  function paintTimer(left) {
    const sec = Math.ceil(left / 1000);
    root.querySelectorAll('[data-clock]').forEach((el) => { if (el.textContent !== String(sec)) el.textContent = sec; });
    document.getElementById('level').style.transform = `scaleY(${clamp(left / game.turn.durationMs, 0, 1)})`;
    document.body.classList.toggle('low', sec <= 5);
  }

  /** Call, screen lock or leaving the page: pause the turn and hide private content. */
  function leaveScreen() {
    if (!game || ui.screen !== 'game') return;
    if (game.phase === 'turn') dispatch({ type: 'PauseTurn', turnId: game.turn.id });
    else if (ui.revealed || ui.fix) { ui.revealed = false; ui.fix = false; render(); }
  }
  window.addEventListener('pagehide', leaveScreen);
  document.addEventListener('visibilitychange', () => {
    if (!game || ui.screen !== 'game') return;
    if (document.visibilityState === 'hidden') {
      leaveScreen();
    } else {
      tick();
      if (D.wantsAwake()) D.keepAwake(true);
    }
  });

  /* ---------- Navigation ---------- */
  let guardEntry = false;
  function go(screen, extra = {}) { ui = { screen, ...extra }; render(); }
  function syncHistory() {
    if (ui.screen === 'home' || guardEntry) return;
    try { history.pushState({ p3: 1 }, ''); guardEntry = true; } catch (e) { /* sandboxed frame */ }
  }
  window.addEventListener('popstate', () => {
    guardEntry = false;
    if (dlg.open) { if (!dlg.dataset.sticky) closeDialog(); syncHistory(); return; }
    if (ui.screen === 'home') { history.back(); return; }
    goBack();
    syncHistory();
  });
  function goBack() {
    if (ui.screen === 'game') {
      if (ui.fix) { ui.fix = false; render(); } else if (game.phase === 'finished') go('home');
      else if (game.phase !== 'turn' && !ui.revealed) askQuit();
    } else if (ui.screen === 'players') go('settings');
    else if (ui.screen === 'packEdit') leavePackEdit();
    else if (ui.screen === 'packs' && ui.from) go(ui.from);
    else go('home');
  }

  function resume() {
    if (!(memoryOnly && game)) {
      const r = S.loadGame();
      corrupt = !!r.corrupt;
      game = r.game;
    }
    if (!game) { go('home'); return; }
    ui = { screen: 'game' };
    if (game.phase === 'turn') dispatch({ type: 'RecoverInterruptedTurn' });
    else render();
  }

  /* ---------- Dialog and toast ---------- */
  let onYes = null;
  let onNo = null;
  function ask({ title, text = '', html = '', yes, no, danger, sticky }, yesFn, noFn) {
    onYes = yesFn; onNo = noFn;
    dlg.innerHTML = `<h2 id="dlg-title">${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}${html}
      <div class="stack">${yes ? `<button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-dlg="yes">${esc(yes)}</button>` : ''}
      <button class="btn btn-quiet" data-dlg="no">${esc(no || T.common.cancel)}</button></div>`;
    if (sticky) dlg.dataset.sticky = '1'; else delete dlg.dataset.sticky;
    if (!dlg.open) dlg.showModal();
  }
  function closeDialog(run) {
    const fn = { yes: onYes, no: onNo }[run];
    onYes = onNo = null;
    dlg.close();
    if (fn) fn();
  }
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); if (!dlg.dataset.sticky) closeDialog('no'); });
  dlg.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dlg]');
    if (b) closeDialog(b.dataset.dlg);
    else if (e.target === dlg && !dlg.dataset.sticky) closeDialog('no');
  });
  let toastTimer;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.classList.remove('on'); toastEl.textContent = ''; }, 3800); }
  const askQuit = () => ask({ title: T.quit.title, text: T.quit.text, yes: T.quit.yes, no: T.quit.no, danger: true }, () => dispatch({ type: 'AbortGame' }));

  /* ---------- Screen parts ---------- */
  const top = (title, back = true) => `<header class="top">${back ? `<button class="icon-btn" data-act="back" aria-label="${T.common.back}">${icon('back')}</button>` : ''}<h1 tabindex="-1">${esc(title)}</h1></header>`;
  const seg = (name, value, options, label) => `<div class="seg" role="group" aria-label="${esc(label)}">${options.map(([v, l]) => `<button id="${name}-${v}" data-act="${name}" data-v="${v}" aria-pressed="${v === value}">${esc(l)}</button>`).join('')}</div>`;
  const slider = (id, label, value, unit, lo, hi) => `<section class="field-block"><div class="row"><label for="${id}">${esc(label)}</label><output id="${id}-out" for="${id}" class="big-num">${value}${unit}</output></div>
    <div class="row slide"><button class="icon-btn solid" id="${id}-less" data-act="step" data-for="${id}" data-d="-5" aria-label="${T.common.less}: ${esc(label)}">−</button>
    <input type="range" id="${id}" min="${lo}" max="${hi}" value="${value}" data-unit="${unit}">
    <button class="icon-btn solid" id="${id}-more" data-act="step" data-for="${id}" data-d="5" aria-label="${T.common.more}: ${esc(label)}">+</button></div></section>`;
  const toggle = (id, label, on, note) => `<label class="switch"><span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</span><input type="checkbox" role="switch" id="${id}" ${on ? 'checked' : ''} ${note ? 'disabled' : ''}></label>`;

  function scoreTable(g) {
    const upto = g.round ? g.round.no : 0;
    const rows = E.standings(g);
    return `<table class="scores"><thead><tr><th scope="col">${T.common.team}</th>${[1, 2, 3].map((r) => `<th scope="col"><abbr title="${esc(T.rounds[r].name)}">${r}.</abbr></th>`).join('')}<th scope="col">${T.common.total}</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><th scope="row"><span class="team">${badge(r.team.colorKey)}<span>${esc(r.team.name)}</span></span></th>${r.rounds.map((n, i) => `<td>${i < upto ? n : '–'}</td>`).join('')}<td class="total">${r.total}</td></tr>`).join('')}</tbody></table>`;
  }

  const views = {
    home() {
      const { game: saved, corrupt: bad } = memoryOnly && game ? { game } : S.loadGame();
      if (bad) { corrupt = true; S.clearGame(); }
      const live = saved && saved.phase !== 'finished';
      const main = live ? `<button class="btn btn-primary" data-act="resume">${T.home.resume}<small>${esc(T.home.resumeInfo(saved.round && saved.round.no))}</small></button>` : '';
      return `<div class="home"><h1 class="title" tabindex="-1" aria-label="${T.app}">
          ${[['Pogodi', 1], ['u', 2], ['tri', 3]].map(([w, r]) => `<span class="band band-${r}" aria-hidden="true"><b>${w}</b><i>${T.rounds[r].name}</i></span>`).join('')}</h1>
        <div class="home-menu"><p>${T.home.lead}</p>${corrupt ? `<p class="note warn">${T.home.corrupt}</p>` : ''}
          ${main}<button class="btn ${live ? 'btn-plain' : 'btn-primary'}" data-act="new">${T.home.fresh}</button>
          ${saved && !live ? `<button class="btn btn-plain" data-act="resume">${T.home.result}</button>` : ''}
          <div class="pair"><button class="btn btn-quiet" data-act="go" data-v="rules">${T.home.rules}</button><button class="btn btn-quiet" data-act="go" data-v="packs">${T.home.packs}</button></div>
        </div></div>`;
    },

    settings() {
      const s = T.settings;
      return `${top(s.title)}<main class="page">
        ${slider('deckSize', s.deck, draft.deckSize, '', L.minDeck, L.maxDeck)}<p class="hint" id="deck-hint">${s.estimate(draft.deckSize)}</p>
        ${slider('turnSec', s.time, draft.turnSec, ' s', L.minTurnSec, L.maxTurnSec)}
        <section class="field-block"><div class="row"><h2>${s.packs}</h2><button class="link" data-act="managePacks">${s.manage}</button></div>
          ${allPacks().map((p) => `<label class="check"><input type="checkbox" id="pack-${p.id}" data-pack="${p.id}" ${draft.packIds.includes(p.id) ? 'checked' : ''}><span>${esc(packName(p))}<small>${T.terms(p.cards.length)}</small></span></label>`).join('')}
        </section>
        <section class="field-block"><h2>${s.difficulty}</h2>${seg('difficulty', String(draft.maxDifficulty), [['3', s.all], ['2', s.easier]], s.difficulty)}<p class="hint" id="pool-hint">${s.available(currentPool().length)}</p></section>
        <section class="field-block">${toggle('sound', s.sound, prefs.sound)}${toggle('vibration', s.vibration, prefs.vibration && D.canVibrate, D.canVibrate ? '' : s.noVibration)}</section>
      </main><footer class="bar"><button class="btn btn-primary" data-act="go" data-v="players">${s.next}</button></footer>`;
    },

    players() {
      const p = T.players;
      const total = allPlayers().length;
      return `${top(p.title)}<main class="page">
        <section class="field-block row"><h2>${p.teams}</h2><div class="stepper"><button class="icon-btn solid" id="team-less" data-act="teamCount" data-d="-1" ${draft.teams.length <= L.minTeams ? 'disabled' : ''} aria-label="${T.common.less}: ${p.teams}">−</button><output class="big-num">${draft.teams.length}</output><button class="icon-btn solid" id="team-more" data-act="teamCount" data-d="1" ${draft.teams.length >= L.maxTeams ? 'disabled' : ''} aria-label="${T.common.more}: ${p.teams}">+</button></div></section>
        ${draft.teams.map((t, ti) => `<section class="team-box team-${t.colorKey}"><div class="team-head">${badge(t.colorKey)}<input id="tn-${t.id}" data-team="${t.id}" value="${esc(t.name)}" placeholder="${esc(teamLabel({ ...t, name: '' }))}" maxlength="24" aria-label="${p.teamName}" autocomplete="off"></div>
          <ol>${t.players.map((x, i) => { const n = esc(playerLabel(x)); return `<li><input id="pn-${x.id}" data-player="${x.id}" value="${esc(x.name)}" placeholder="${esc(T.player(x.num))}" maxlength="20" aria-label="${p.playerName}" autocomplete="off" autocapitalize="words" enterkeyhint="next">
            <button class="icon-btn" id="up-${x.id}" data-act="order" data-id="${x.id}" ${i === 0 ? 'disabled' : ''} aria-label="${p.up(n)}">${icon('up')}</button>
            <button class="icon-btn" id="mv-${x.id}" data-act="changeTeam" data-id="${x.id}" aria-label="${p.move(n)}">${icon('move')}</button>
            <button class="icon-btn" id="rm-${x.id}" data-act="removePlayer" data-id="${x.id}" aria-label="${p.remove(n)}">${icon('remove')}</button></li>`; }).join('')}</ol>
          <button class="link" id="add-${t.id}" data-act="addPlayer" data-i="${ti}" ${total >= L.maxPlayers ? 'disabled' : ''}>+ ${p.add}</button></section>`).join('')}
        <p class="hint">${p.hint}</p><button class="btn btn-plain" data-act="shuffleTeams">${p.shuffle}</button>
        <section class="field-block"><label for="starter">${p.starter}</label><select id="starter"><option value="random">${p.random}</option>${draft.teams.map((t) => `<option value="${t.id}" ${draft.startTeam === t.id ? 'selected' : ''}>${esc(teamLabel(t))}</option>`).join('')}</select></section>
      </main><footer class="bar" id="start-bar">${startBar()}</footer>`;
    },

    packs() {
      const p = T.packs;
      const theme = ui.theme || 'all';
      const themes = { aktivnosti: 'Aktivnosti', zanimanja: 'Zanimanja', predmeti: 'Predmeti', hrana: 'Hrana', zivotinje: 'Životinje', sport: 'Sport', obicaji: 'Običaji i baština', zemljopis: 'Zemljopis', osobe: 'Poznate osobe', likovi: 'Likovi', filmovi: 'Filmovi', serije: 'Serije i emisije', pjesme: 'Pjesme', knjige: 'Knjige', umjetnost: 'Umjetnička djela', priroda: 'Priroda', situacije: 'Situacije', kultura: 'Kultura i zabava', mjesta: 'Mjesta', igre: 'Igre', kuca: 'Kuća', svijet: 'Svijet oko nas', maste: 'Bajke i mašta', radnje: 'Radnje' };
      return `${top(p.title)}<main class="page">
        <section class="field-block"><label for="theme">${p.filter}</label><select id="theme"><option value="all">${p.allThemes}</option>${Object.entries(themes).map(([k, v]) => `<option value="${k}" ${k === theme ? 'selected' : ''}>${v}</option>`).join('')}</select></section>
        ${builtinPacks.map((x) => `<section class="pack"><div class="row"><h2>${packName(x)}</h2><b>${T.terms(x.cards.filter((c) => theme === 'all' || c.category === theme).length)}</b></div><p>${p.about[x.id]}</p></section>`).join('')}
        <p class="hint">${p.hidden}</p>
        <h2 class="section-title">${p.own}</h2>
        ${customPacks.length ? customPacks.map((x) => `<section class="pack row"><div><h3>${esc(x.name)}</h3><p>${T.terms(x.cards.length)}</p></div><button class="btn btn-plain small" data-act="editPack" data-id="${x.id}" aria-label="${p.edit}: ${esc(x.name)}">${p.edit}</button></section>`).join('') : `<p>${p.none}</p>`}
      </main><footer class="bar"><button class="btn btn-primary" data-act="editPack">${p.create}</button></footer>`;
    },

    packEdit() {
      const p = T.packs;
      return `${top(ui.id ? p.editTitle : p.newTitle)}<main class="page">
        <section class="field-block"><label for="pack-name">${p.name}</label><input id="pack-name" value="${esc(ui.name)}" placeholder="${p.namePh}" maxlength="40" autocomplete="off"></section>
        <section class="field-block"><label for="pack-text">${p.list}</label><textarea id="pack-text" rows="10" placeholder="${p.listPh}" autocomplete="off">${esc(ui.text)}</textarea><p class="hint">${p.format}</p></section>
        <label class="btn btn-plain file">${p.importBtn}<input type="file" id="pack-file" accept=".txt,.json,text/plain,application/json"></label>
        <div id="pack-report">${packReport()}</div>
        ${ui.id ? `<button class="btn btn-quiet danger-text" data-act="deletePack">${p.remove}</button>` : ''}
      </main><footer class="bar"><button class="btn btn-primary" data-act="savePack" id="save-pack">${p.save(K.parseLines(ui.text).cards.length)}</button></footer>`;
    },

    rules() {
      const r = T.rules;
      const ps = (a) => a.map((x) => `<p>${esc(x)}</p>`).join('');
      return `${top(r.title)}<main class="page prose">${ps(r.intro)}
        ${[1, 2, 3].map((n) => `<section class="rule rule-${n}"><h2><span>${n}</span>${T.rounds[n].name}</h2><ul>${T.rounds[n].rules.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}
        <h2>${r.turnTitle}</h2>${ps(r.turn)}<h2>${r.scoreTitle}</h2>${ps(r.score)}<h2>${r.privacyTitle}</h2>${ps(r.privacy)}</main>`;
    },

    selection() {
      const a = E.nextSelection(game);
      const s = T.selection;
      const who = E.playerById(game, a.playerId);
      const team = game.teams.find((t) => t.id === who.teamId);
      if (!ui.revealed) {
        const done = game.assignments.filter((x) => x.confirmed).length;
        return `<div class="stage"><p class="kicker">${s.progress(done + 1, game.assignments.length)}</p>
          <div class="who"><p>${s.pass}</p><h1 tabindex="-1" class="name">${esc(who.name)}</h1><p class="team">${badge(team.colorKey)}${esc(team.name)}</p><p class="lead">${s.why}</p></div>
          <div class="stack"><button class="btn btn-go" data-act="reveal">${esc(s.ready(who.name))}</button><button class="btn btn-ghost" data-act="quit">${T.handoff.quit}</button></div></div>`;
      }
      ui.picks = ui.picks || [];
      return `<header class="top"><h1 tabindex="-1">${s.title}</h1></header><main class="page"><p>${s.help}</p>
        <ul class="picks">${a.cardIds.map((id) => { const c = game.cards[id]; const on = ui.picks.includes(id); return `<li><button id="pick-${id}" data-act="pick" data-id="${id}" aria-pressed="${on}"><span class="t">${esc(c.text)}</span>${kind(c) || c.explanation ? `<small>${esc([kind(c), c.explanation].filter(Boolean).join(' · '))}</small>` : ''}${on ? `<em>${s.discarded}</em>` : ''}</button></li>`; }).join('')}</ul>
      </main><footer class="bar"><p class="counter" aria-live="polite">${s.counter(ui.picks.length)}</p><button class="btn btn-primary" data-act="confirmPicks" ${ui.picks.length === L.discards ? '' : 'disabled'}>${s.confirm}</button></footer>`;
    },

    handoff() {
      const h = T.handoff;
      const no = game.round.no;
      const team = E.activeTeam(game);
      const who = E.activePlayer(game);
      const ms = E.nextTurnMs(game);
      return `<div class="stage"><div class="kicker row"><p>${h.round(no)}<strong>${T.rounds[no].name}</strong></p>${undoBtn('btn-ghost small')}</div>
        <div class="who">${game.turnCount === 0 ? `<p>${esc(h.starts(team.name))}</p>` : `<p>${h.pass}</p>`}<h1 tabindex="-1" class="name">${esc(who.name)}</h1><p class="team">${badge(team.colorKey)}${esc(team.name)}</p>
          ${game.stalled ? `<div class="panel"><h2>${h.stallTitle}</h2><p>${h.stall}</p><button class="btn btn-plain small" data-act="dismissStall">${h.stallGo}</button></div>` : `<ul class="round-rules">${T.rounds[no].rules.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`}</div>
        <div class="stack"><p class="lead center">${game.carry ? `${h.carry}<br>` : ''}<b>${T.seconds(ms)}</b> · ${h.left(E.remainingInRound(game))}</p>
          <button class="btn btn-go huge" data-act="startTurn">${h.start}</button>
          <div class="pair"><button class="btn btn-ghost" data-act="summary">${h.summary}</button><button class="btn btn-ghost" data-act="quit">${h.quit}</button></div></div></div>`;
    },

    turn() {
      const t = T.turn;
      const no = game.round.no;
      const card = game.cards[game.round.current];
      const sec = Math.ceil(Math.max(0, game.turn.deadline - env.now()) / 1000);
      const clock = `<p class="clock" role="timer" aria-live="off"><span data-clock>${sec}</span><span class="sr"> ${t.seconds}</span></p>`;
      const act = (o, label, cls) => `<button class="btn ${cls}" data-act="resolve" data-o="${o}" data-card="${card.id}" data-turn="${game.turn.id}">${label}</button>`;
      return `<div class="play"><header><div><p><strong>${no}. ${T.rounds[no].name}</strong></p><p class="team">${badge(E.activeTeam(game).colorKey)}${esc(E.activePlayer(game).name)}</p></div><div class="clock-box"><button class="icon-btn pause" data-act="pause" data-turn="${game.turn.id}" aria-label="${t.pause}">${icon('pause')}</button>${clock}</div></header>
        <div class="card" id="card">${kind(card) ? `<p class="kind">${kind(card)}</p>` : ''}<p class="term" id="term" lang="hr">${esc(card.text)}</p>${card.aliases.length ? `<p class="also">${t.also} ${esc(card.aliases.join(', '))}</p>` : ''}</div>
        <p class="reminder">${T.rounds[no].short}</p>
        <div class="actions">${act('correct', t.correct, 'btn-go huge')}${no > 1 ? `<div class="pair">${act('passed', t.pass, 'btn-white')}${act('wrong', t.wrong, 'btn-white')}</div>` : ''}</div>
        <footer><p>${t.progress(E.turnHits(game).length, E.remainingInRound(game))}</p>${act('illegal', t.illegal, 'btn-ghost small')}</footer></div>`;
    },

    paused() {
      const p = T.paused;
      return `<div class="stage"><p class="kicker clock">${Math.ceil(game.turn.pausedMs / 1000)}<span class="sr"> ${T.turn.seconds}</span></p>
        <div class="who"><h1 tabindex="-1" class="name">${p.title}</h1><p class="lead">${p.text}</p><p>${p.holder}</p><p class="team">${badge(E.activeTeam(game).colorKey)}${esc(E.activePlayer(game).name)}</p></div>
        <div class="stack"><button class="btn btn-go huge" data-act="resumeTurn" data-turn="${game.turn.id}">${p.resume}</button><button class="btn btn-ghost" data-act="quit">${T.handoff.quit}</button></div></div>`;
    },

    turnReview() {
      if (ui.fix) return fixView();
      const r = T.review;
      const hits = E.turnHits(game);
      const team = E.activeTeam(game);
      const cleared = E.remainingInRound(game) === 0;
      const why = cleared ? 'cleared' : game.turn.endReason === 'cleared' ? 'over' : game.turn.endReason;
      const last = E.lastUnresolved(game);
      const option = (act, label, help, data = '') => `<div><button class="btn btn-plain" data-act="${act}" ${data}>${label}</button><p class="hint">${help}</p></div>`;
      const options = [
        last && option('grant', r.grantLast, r.grantLastHelp, `data-card="${last}"`),
        E.canReopen(game) && option('reopenTurn', r.reopen(T.seconds(game.turn.remainingMs)), r.reopenHelp),
        E.turnAttempts(game).some((a) => a.outcome !== 'correct') && option('openFix', r.fix, r.fixHelp),
      ].filter(Boolean).join('');
      return `<header class="top"><h1 tabindex="-1">${r.title[why]}</h1></header><main class="page">
        ${r.note[why] ? `<p>${r.note[why]}</p>` : ''}
        <div class="tally"><span class="tally-num">${hits.length}</span><div><p>${r.hits}</p><p class="team">${badge(team.colorKey)}${esc(team.name)}</p></div></div>
        ${hits.length ? `<ul class="hits">${hits.map((e) => { const x = esc(game.cards[e.cardId].text); return `<li><span>${x}</span><button class="link danger-text" data-act="revoke" data-card="${e.cardId}" aria-label="${r.revokeFor(x)}">${r.revoke}</button></li>`; }).join('')}</ul>` : `<p>${r.none}</p>`}
        ${options ? `<div class="options">${options}</div>` : ''}${game.turn.pauses ? `<p class="hint">${r.pauses(game.turn.pauses)}</p>` : ''}
        <h2 class="section-title">${T.common.table}</h2>${scoreTable(game)}
      </main><footer class="bar"><button class="btn btn-primary" data-act="confirmTurn" data-turn="${game.turn.id}">${r.confirm}</button></footer>`;
    },

    roundReview() {
      const r = T.round;
      const no = game.round.no;
      const next = game.teams[(game.activeTeam + 1) % game.teams.length];
      const left = game.carry && T.seconds(game.carry.ms);
      const list = no === 1 ? `<h2 class="section-title">${r.all}</h2><p>${r.allHelp}</p>${game.teams.map((t) => {
        const own = E.roundScores(game, 1).filter((e) => e.teamId === t.id);
        return `<section class="group"><h3 class="team">${badge(t.colorKey)}${esc(t.name)} <span class="muted">${own.length}</span></h3>${own.length ? `<ul>${own.map((e) => { const c = game.cards[e.cardId]; return `<li>${esc(c.text)}${c.explanation ? `<small>${esc(c.explanation)}</small>` : ''}</li>`; }).join('')}</ul>` : `<p>${r.nobody}</p>`}</section>`;
      }).join('')}` : '';
      const foot = game.carry
        ? `<button class="btn btn-primary" data-act="nextRound" data-carry="1">${esc(r.go(left))}</button><button class="btn btn-plain" data-act="nextRound">${esc(r.yield(next.name))}</button>`
        : `<button class="btn btn-primary" data-act="nextRound">${r.next(no + 1)}</button>`;
      return `<header class="top"><h1 tabindex="-1">${r.title(no)}</h1></header><main class="page">${scoreTable(game)}
        ${game.carry ? `<div class="note"><b>${esc(r.carryTitle(E.activePlayer(game).name, left))}</b><p>${r.carryText(no + 1)}</p></div>` : `<p>${esc(r.nextTeam(next.name))}</p>`}
        ${undoBtn('btn-plain')}
        ${list}</main><footer class="bar">${foot}</footer>`;
    },

    finished() {
      const w = E.winners(game);
      const r = T.result;
      return `<div class="stage result"><div class="who"><p>${w.length > 1 ? r.many : r.one}</p><h1 tabindex="-1">${w.map((x) => `<span class="winner">${badge(x.team.colorKey)}<span>${esc(x.team.name)}</span></span>`).join('')}</h1><p class="lead">${T.points(w[0].total)}</p></div>
        <div class="sheet">${scoreTable(game)}</div>
        <div class="stack"><button class="btn btn-go" data-act="again">${r.again}</button>${undoBtn('btn-ghost')}<button class="btn btn-ghost" data-act="go" data-v="home">${r.home}</button></div></div>`;
    },
  };

  const undoBtn = (cls) => (game.undo ? `<button class="btn ${cls}" data-act="reopenReview">${T.review.undo}</button>` : '');

  function fixView() {
    const r = T.review;
    return `${top(r.fix)}<main class="page"><p>${r.fixIntro}</p><ul class="hits fix">${E.turnAttempts(game).map((a) => {
      const c = game.cards[a.cardId];
      const hit = a.outcome === 'correct';
      const b = (v, label) => `<button id="fix-${v ? 'y' : 'n'}-${c.id}" data-act="${v ? 'grant' : 'unhit'}" data-card="${c.id}" aria-pressed="${v === hit}">${label}</button>`;
      return `<li><span>${esc(c.text)}<small>${r.outcomes[a.outcome]}</small></span><div class="seg" role="group" aria-label="${esc(c.text)}">${b(true, r.yes)}${b(false, r.no)}</div></li>`;
    }).join('')}</ul></main><footer class="bar"><button class="btn btn-primary" data-act="back">${r.done}</button></footer>`;
  }

  function startBar() {
    const p = T.players;
    const errors = setupErrors();
    const sizes = draft.teams.map((t) => t.players.length);
    const short = errors.find((e) => e.code === 'NOT_ENOUGH_CARDS');
    const uneven = !errors.length && Math.max(...sizes) !== Math.min(...sizes);
    return `<div aria-live="polite">${errors.map((e) => `<p class="error">${esc(p.errors[e.code](e))}</p>`).join('')}${uneven ? `<p class="hint">${p.uneven}</p>` : ''}</div>
      ${short ? `<div class="pair">${short.maxDeck >= L.minDeck ? `<button class="btn btn-plain small" data-act="shrink" data-n="${short.maxDeck}">${p.shrink(short.maxDeck)}</button>` : ''}<button class="btn btn-plain small" data-act="go" data-v="settings">${p.otherPacks}</button></div>` : ''}
      <button class="btn btn-primary" data-act="start" ${errors.length ? 'disabled' : ''}>${p.start}</button>`;
  }

  function packReport() {
    const p = T.packs;
    const r = K.parseLines(ui.text);
    const part = (title, rows, fmt) => (rows.length ? `<div class="note warn"><b>${title}: ${rows.length}</b><ul>${rows.slice(0, 5).map((x) => `<li>${esc(fmt(x))}</li>`).join('')}${rows.length > 5 ? `<li>${p.moreRows(rows.length - 5)}</li>` : ''}</ul></div>` : '');
    return `<p><b>${p.valid(r.cards.length)}</b></p>${part(p.duplicates, r.duplicates, (x) => p.line(x.line, x.text, x.other))}${part(p.similar, r.similar, (x) => p.line(x.line, x.text, x.other))}${part(p.invalid, r.invalid, (x) => `${p.line(x.line, x.text.slice(0, 40))} – ${p.reasons[x.reason]}`)}`;
  }
  function refreshPack() {
    document.getElementById('pack-report').innerHTML = packReport();
    document.getElementById('save-pack').textContent = T.packs.save(K.parseLines(ui.text).cards.length);
  }
  function leavePackEdit() {
    const back = () => go('packs', { from: ui.from });
    if (!ui.dirty) back(); else ask({ title: T.packs.leaveTitle, text: T.packs.leaveText, yes: T.packs.leaveYes, danger: true }, back);
  }

  /* ---------- Rendering ---------- */
  function render() {
    const phase = ui.screen === 'game' ? game.phase : ui.screen;
    const key = phase + (ui.revealed ? '+' : '') + (ui.fix ? '~' : '') + (phase === 'selection' ? E.nextSelection(game).playerId : '');
    const changed = key !== lastKey;
    const focusId = document.activeElement && document.activeElement.id;
    const field = phase === 'handoff' || phase === 'turn' || phase === 'paused' || phase === 'finished' || (phase === 'selection' && !ui.revealed);
    const body = document.body;
    body.className = `s-${phase}${field ? ' on-field' : ''}`;
    body.dataset.round = field && game.round ? game.round.no : 1;
    if (phase === 'paused') document.getElementById('level').style.transform = `scaleY(${clamp(game.turn.pausedMs / game.turn.durationMs, 0, 1)})`;
    else if (phase !== 'turn') document.getElementById('level').style.transform = '';

    root.innerHTML = views[phase]();
    if (phase === 'turn') { fitTerm(); paintTimer(Math.max(1, game.turn.deadline - env.now())); }

    // A late tap from the previous screen or card must not act on the new one.
    if (ui.screen === 'game' && (changed || phase === 'turn')) guardUntil = performance.now() + (phase === 'turnReview' && !ui.fix ? 700 : 320);
    if (changed) {
      toastEl.classList.remove('on');
      window.scrollTo(0, 0);
      const h = root.querySelector('h1');
      if (h && lastKey) h.focus({ preventScroll: true });
      lastKey = key;
    } else if (focusId) { const el = document.getElementById(focusId); if (el) el.focus({ preventScroll: true }); }
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(body).backgroundColor;
    syncHistory();
  }

  /** Largest font size at which the whole term fits the card without breaking words. */
  function fitTerm() {
    const box = document.getElementById('card');
    const el = document.getElementById('term');
    if (!box || !el) return;
    el.style.overflowWrap = 'normal';
    let lo = 18; let hi = 96;
    const fits = (px) => { el.style.fontSize = `${px}px`; return el.scrollWidth <= el.clientWidth && box.scrollHeight <= box.clientHeight; };
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (fits(mid)) lo = mid; else hi = mid; }
    if (!fits(lo)) el.style.overflowWrap = 'anywhere';
  }
  window.addEventListener('resize', fitTerm);

  /* ---------- Actions ---------- */
  const findPlayer = (id) => { for (const t of draft.teams) { const i = t.players.findIndex((p) => p.id === id); if (i >= 0) return { team: t, i, player: t.players[i] }; } return null; };
  const smallest = (list) => list.reduce((a, b) => (b.players.length < a.players.length ? b : a));
  const largest = (list) => list.reduce((a, b) => (b.players.length > a.players.length ? b : a));
  const changedDraft = () => { saveDraft(); render(); };

  const actions = {
    back: goBack,
    go: (d) => go(d.v),
    resume,
    new() {
      const { game: g } = S.loadGame();
      const prep = () => { corrupt = false; go('settings'); };
      if (g && g.phase !== 'finished') ask({ title: T.home.conflictTitle, text: T.home.conflict, yes: T.home.conflictGo }, prep); else prep();
    },
    managePacks: () => go('packs', { from: 'settings' }),
    step(d) { const el = document.getElementById(d.for); setNumber(el, Number(el.value) + Number(d.d)); saveDraft(); },
    difficulty(d) { draft.maxDifficulty = Number(d.v); changedDraft(); },
    teamCount(d) {
      if (d.d === '1' && draft.teams.length < L.maxTeams) {
        const t = newTeam();
        draft.teams.push(t);
        while (t.players.length < L.minTeamSize) {
          if (allPlayers().length < L.maxPlayers) t.players.push(newPlayer(freeNumber()));
          else t.players.unshift(largest(draft.teams).players.pop());
        }
      } else if (d.d === '-1' && draft.teams.length > L.minTeams) {
        const gone = draft.teams.pop();
        if (draft.startTeam === gone.id) draft.startTeam = 'random';
        // Named players stay; empty seats disappear with the team.
        gone.players.filter((p) => K.clean(p.name)).forEach((p) => smallest(draft.teams).players.push(p));
      }
      changedDraft();
    },
    addPlayer(d) {
      if (allPlayers().length >= L.maxPlayers) return;
      const p = newPlayer(freeNumber());
      draft.teams[d.i].players.push(p);
      changedDraft();
      document.getElementById(`pn-${p.id}`).focus();
    },
    removePlayer(d) { const f = findPlayer(d.id); f.team.players.splice(f.i, 1); changedDraft(); },
    order(d) { const f = findPlayer(d.id); if (f.i > 0) { f.team.players.splice(f.i, 1); f.team.players.splice(f.i - 1, 0, f.player); changedDraft(); } },
    changeTeam(d) { const f = findPlayer(d.id); f.team.players.splice(f.i, 1); draft.teams[(draft.teams.indexOf(f.team) + 1) % draft.teams.length].players.push(f.player); changedDraft(); },
    shuffleTeams() {
      const people = E.shuffle(allPlayers(), env);
      draft.teams.forEach((t) => { t.players = []; });
      people.forEach((p, i) => draft.teams[i % draft.teams.length].players.push(p));
      changedDraft();
    },
    shrink(d) { draft.deckSize = Number(d.n); changedDraft(); },
    start: startGame,
    again() { draftFromGame(game); startGame(); },
    quit: askQuit,

    reveal() { ui.revealed = true; ui.picks = []; render(); },
    pick(d) {
      if (ui.picks.includes(d.id)) ui.picks = ui.picks.filter((x) => x !== d.id);
      else if (ui.picks.length < L.discards) ui.picks.push(d.id);
      else { toast(T.selection.limit); return; }
      render();
    },
    confirmPicks() { dispatch({ type: 'ConfirmCardSelection', playerId: E.nextSelection(game).playerId, discardedCardIds: ui.picks }); },

    summary: () => ask({ title: T.handoff.summary, html: scoreTable(game), no: T.common.close }),
    dismissStall: () => dispatch({ type: 'DismissStall' }),
    startTurn: () => dispatch({ type: 'StartTurn', expectedTeamId: E.activeTeam(game).id, expectedPlayerId: E.activePlayer(game).id }),
    pause: (d) => dispatch({ type: 'PauseTurn', turnId: d.turn }),
    resumeTurn: (d) => dispatch({ type: 'ResumeTurn', turnId: d.turn }),
    reopenTurn: () => dispatch({ type: 'ReopenTurn', turnId: game.turn.id }),
    reopenReview: () => dispatch({ type: 'ReopenReview' }),
    grant: (d) => dispatch({ type: 'GrantProvisionalScore', turnId: game.turn.id, cardId: d.card }),
    unhit: (d) => dispatch({ type: 'RevokeProvisionalScore', turnId: game.turn.id, cardId: d.card }),
    openFix: () => ask({ title: T.review.fixWarnTitle, text: T.review.fixWarn, yes: T.review.fixOpen }, () => { ui.fix = true; render(); }),
    resolve: (d) => dispatch({ type: 'ResolveCard', turnId: d.turn, cardId: d.card, outcome: d.o, actionId: env.id() }),
    revoke(d) {
      const turnId = game.turn.id;
      ask({ title: T.review.revokeTitle(game.cards[d.card].text), text: T.review.revokeText, yes: T.review.revoke, danger: true }, () => dispatch({ type: 'RevokeProvisionalScore', turnId, cardId: d.card }));
    },
    confirmTurn: (d) => dispatch({ type: 'ConfirmTurn', turnId: d.turn }),
    nextRound: (d) => dispatch({ type: 'ContinueRoundTransition', carryRemainingTime: !!d.carry }),

    editPack(d) {
      const p = customPacks.find((x) => x.id === d.id);
      go('packEdit', { from: ui.from, id: p && p.id, name: p ? p.name : '', text: p ? p.cards.map(K.cardToLine).join('\n') : '' });
    },
    savePack() {
      const { cards } = K.parseLines(ui.text);
      if (!K.clean(ui.name)) { toast(T.packs.needName); document.getElementById('pack-name').focus(); return; }
      if (!cards.length) { toast(T.packs.needCards); document.getElementById('pack-text').focus(); return; }
      const previous = customPacks.find((x) => x.id === ui.id);
      const pack = K.makeCustomPack({ previous, name: ui.name, cards, id: env.id });
      const next = previous ? customPacks.map((x) => (x === previous ? pack : x)) : [...customPacks, pack];
      if (!S.savePacks(next)) { toast(T.save.packs); return; }
      customPacks = next;
      if (!previous) { draft.packIds.push(pack.id); saveDraft(); }
      go('packs', { from: ui.from });
    },
    deletePack() {
      const p = customPacks.find((x) => x.id === ui.id);
      ask({ title: T.packs.removeTitle(p.name), text: T.packs.removeText, yes: T.packs.removeYes, danger: true }, () => {
        const next = customPacks.filter((x) => x !== p);
        if (!S.savePacks(next)) { toast(T.save.packs); return; }
        customPacks = next;
        draft.packIds = draft.packIds.filter((x) => x !== p.id);
        saveDraft();
        go('packs', { from: ui.from });
      });
    },
  };

  function setNumber(el, value) {
    const v = clamp(Math.round(value), Number(el.min), Number(el.max));
    el.value = v;
    draft[el.id] = v;
    document.getElementById(`${el.id}-out`).textContent = v + el.dataset.unit;
    document.getElementById('deck-hint').textContent = T.settings.estimate(draft.deckSize);
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled || (ui.screen === 'game' && performance.now() < guardUntil)) return;
    D.unlock();
    actions[b.dataset.act](b.dataset);
  });

  root.addEventListener('input', (e) => {
    const el = e.target;
    if (el.type === 'range') { setNumber(el, Number(el.value)); saveDraft(); }
    else if (el.dataset.team || el.dataset.player) {
      if (el.dataset.team) {
        const t = draft.teams.find((x) => x.id === el.dataset.team);
        t.name = el.value;
        root.querySelector(`#starter option[value="${t.id}"]`).textContent = teamLabel(t);
      } else findPlayer(el.dataset.player).player.name = el.value;
      saveDraft();
      document.getElementById('start-bar').innerHTML = startBar();
    } else if (el.id === 'pack-name') { ui.name = el.value; ui.dirty = true; } else if (el.id === 'pack-text') { ui.text = el.value; ui.dirty = true; refreshPack(); }
  });

  root.addEventListener('change', async (e) => {
    const el = e.target;
    if (el.dataset.pack) {
      draft.packIds = el.checked ? [...draft.packIds, el.dataset.pack] : draft.packIds.filter((x) => x !== el.dataset.pack);
      saveDraft();
      document.getElementById('pool-hint').textContent = T.settings.available(currentPool().length);
    } else if (el.id === 'sound' || el.id === 'vibration') {
      prefs = { ...prefs, [el.id]: el.checked };
      S.savePrefs(prefs); D.setPrefs(prefs); D.unlock();
    } else if (el.id === 'starter') { draft.startTeam = el.value; saveDraft(); } else if (el.id === 'theme') { ui.theme = el.value; render(); } else if (el.id === 'pack-file' && el.files[0]) {
      const target = ui;
      const file = el.files[0];
      try {
        if (file.size > 1048576) throw new Error('SIZE');
        const res = K.parseImport(await file.text(), file.name);
        if (ui !== target) return;
        ui.text = [ui.text.trimEnd(), res.text].filter(Boolean).join('\n');
        if (!K.clean(ui.name)) ui.name = (res.name || file.name.replace(/\.[^.]+$/, '')).slice(0, 40);
        ui.dirty = true;
        render();
        toast(T.packs.imported(res.text.split('\n').filter((l) => l.trim()).length));
      } catch (err) { toast(T.packs.errors[err.message] || T.packs.errors.READ); el.value = ''; }
    }
  });

  // Enter in a name field moves to the next name.
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !(e.target.dataset.player || e.target.dataset.team)) return;
    const all = [...root.querySelectorAll('[data-team],[data-player]')];
    const next = all[all.indexOf(e.target) + 1];
    if (next) next.focus(); else e.target.blur();
  });

  render();

  try {
    if (window.top === window && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
  } catch (e) { /* not supported by the browser */ }
})();
