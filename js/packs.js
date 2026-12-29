/* Term packs: normalization, deduplication, custom input parsing. No DOM. */
(function (root) {
  'use strict';
  const MAX_TEXT = 60;

  const clean = (t) => String(t == null ? '' : t).normalize('NFC').replace(/[\s\u200b\ufeff]+/g, ' ').trim();
  const norm = (t) => clean(t).toLocaleLowerCase('hr');
  /** Looser key (no diacritics or punctuation), for warnings only, not for merging. */
  const loose = (t) => norm(t).replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');

  /** Merges the selected packs into a list of unique terms. */
  function buildPool(packs, { maxDifficulty = 3 } = {}) {
    const ids = new Set();
    const texts = new Set();
    const names = new Set(); // texts and synonyms of cards already taken
    const out = [];
    for (const pack of packs) {
      for (const c of pack.cards) {
        if (c.active === false || (c.difficulty || 1) > maxDifficulty) continue;
        const key = norm(c.text);
        const aliases = (c.aliases || []).map(norm);
        if (!key || ids.has(c.id) || names.has(key) || aliases.some((a) => texts.has(a))) continue;
        ids.add(c.id);
        texts.add(key);
        names.add(key);
        aliases.forEach((a) => names.add(a));
        out.push({ ...c, packId: pack.id, packVersion: pack.version });
      }
    }
    return out;
  }

  /** One term per line; optionally: "Term | synonym, synonym | short description". */
  function parseLines(text) {
    const res = { cards: [], duplicates: [], similar: [], invalid: [] };
    const seen = new Map();
    const seenLoose = new Map();
    String(text).split(/\r\n|\r|\n/).forEach((raw, i) => {
      const [t, a = '', ...rest] = raw.split('|');
      const term = clean(t);
      const line = i + 1;
      if (!term) { if (clean(raw)) res.invalid.push({ line, text: clean(raw), reason: 'empty' }); return; }
      if (term.length > MAX_TEXT) { res.invalid.push({ line, text: term, reason: 'long' }); return; }
      if (!/[\p{L}\p{N}]/u.test(term)) { res.invalid.push({ line, text: term, reason: 'symbols' }); return; }
      const key = norm(term);
      if (seen.has(key)) { res.duplicates.push({ line, text: term, other: seen.get(key) }); return; }
      const lk = loose(term);
      if (seenLoose.has(lk)) res.similar.push({ line, text: term, other: seenLoose.get(lk) });
      else seenLoose.set(lk, term);
      seen.set(key, term);
      res.cards.push({ text: term, aliases: a.split(',').map(clean).filter(Boolean), explanation: clean(rest.join('|')) });
    });
    return res;
  }

  const cardToLine = (c) => {
    const flat = (t) => clean(t).replace(/\|/g, '/');
    const aliases = (c.aliases || []).map(flat).filter(Boolean).join(', ');
    const expl = flat(c.explanation);
    return flat(c.text) + (aliases || expl ? ` | ${aliases}` : '') + (expl ? ` | ${expl}` : '');
  };

  /** Converts an imported file to { name, text }; throws if the format is not supported. */
  function parseImport(content, fileName) {
    const body = String(content).replace(/^\ufeff/, '');
    if (body.includes('\ufffd')) throw new Error('ENCODING');
    const isJson = /\.json$/i.test(fileName) || /^\s*[[{]/.test(body);
    if (!isJson) return { name: '', text: body.trim() };
    let data;
    try { data = JSON.parse(body); } catch (e) { throw new Error('JSON'); }
    const list = Array.isArray(data) ? data : data && Array.isArray(data.cards) ? data.cards : null;
    if (!list) throw new Error('SHAPE');
    const cards = list
      .map((c) => (typeof c === 'string' ? { text: c } : c))
      .filter((c) => c && typeof c === 'object' && typeof c.text === 'string' && c.active !== false)
      .map((c) => ({ text: c.text, aliases: Array.isArray(c.aliases) ? c.aliases : [], explanation: c.explanation || c.privateExplanation || '' }));
    if (!cards.length) throw new Error('SHAPE');
    return { name: !Array.isArray(data) && typeof data.name === 'string' ? clean(data.name) : '', text: cards.map(cardToLine).join('\n') };
  }

  /** Builds a pack; unchanged terms keep their ID. */
  function makeCustomPack({ previous, name, cards, id }) {
    const old = new Map((previous ? previous.cards : []).map((c) => [norm(c.text), c.id]));
    return {
      id: previous ? previous.id : id(),
      name: clean(name),
      version: previous ? previous.version + 1 : 1,
      custom: true,
      cards: cards.map((c) => ({ ...c, id: old.get(norm(c.text)) || id(), category: 'custom', difficulty: 1 })),
    };
  }

  root.P3 = root.P3 || {};
  root.P3.packs = { MAX_TEXT, clean, norm, buildPool, parseLines, parseImport, cardToLine, makeCustomPack };
})(typeof globalThis !== 'undefined' ? globalThis : self);
