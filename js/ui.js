// Wiederverwendbare Oberflächen-Bausteine: Fenster (Sheets), Hinweise, Info-Symbole, Kurszeilen.

import { el, icon, fmtMoney, fmtPrice, fmtPct, fmtStamp, fmtQty, fmtClock, toneOf, setKids, addKids } from './util.js';
import { HELP } from './help.js';
import { LEX_BY_ID, HELP_TO_LEX, HELP_RELATED, entryBody, catTitle } from './lexicon.js';
import * as api from './api.js';
import * as market from './market.js';
import { typeLabel, isCrypto, cryptoCode, displaySym } from './symbols.js';
import { coinSvg, etfIssuer, hueOf } from './coins.js';
import { game } from './store.js';
import { levState } from './lev.js';
import { etfAbout, RISK_LEVELS, COST_LEVELS, COST_RANGES } from './etfs.js';

// ---------------- Sheets / Dialoge ----------------
let openCount = 0;
export function openSheet({ title, content, onClose, className = '' } = {}) {
  const prevFocus = document.activeElement;
  const titleId = `sheet-title-${Math.random().toString(36).slice(2, 8)}`;
  const body = el('div', { class: 'sheet-body' });
  const titleEl = el('h2', { class: 'sheet-title', id: titleId, text: title || '' });
  const closeBtn = el('button', { class: 'icon-btn sheet-close', type: 'button', 'aria-label': 'Schließen' }, icon('close', { size: 20 }));
  const sheet = el('div', { class: `sheet ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
    el('div', { class: 'sheet-grip', 'aria-hidden': 'true' }),
    el('div', { class: 'sheet-head' }, titleEl, closeBtn),
    body,
  );
  const backdrop = el('div', { class: 'sheet-backdrop' }, sheet);
  if (content) addKids(body, content);
  let closed = false;
  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') trapFocus(e, sheet);
  };
  function close() {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    backdrop.classList.add('closing');
    setTimeout(() => backdrop.remove(), 160);
    openCount = Math.max(0, openCount - 1);
    if (!openCount) document.documentElement.classList.remove('modal-open');
    onClose?.();
    if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
  }
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  document.addEventListener('keydown', onKey);
  addKids(document.body, backdrop);
  openCount++;
  document.documentElement.classList.add('modal-open');
  requestAnimationFrame(() => {
    const first = sheet.querySelector('[autofocus]') || closeBtn;
    first.focus({ preventScroll: true });
  });
  return { close, body, sheet, setTitle: (t) => { titleEl.textContent = t; } };
}

function trapFocus(e, root) {
  const f = [...root.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter((n) => !n.disabled && n.offsetParent !== null);
  if (!f.length) return;
  const first = f[0];
  const last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

export function confirmDialog({ title, text, confirm = 'OK', cancel = 'Abbrechen', danger = false, extra = null }) {
  return new Promise((resolve) => {
    let result = false;
    const content = el('div', { class: 'stack' },
      ...(Array.isArray(text) ? text : [text]).filter(Boolean).map((t) => el('p', { class: 'muted', text: t })),
      extra,
      el('div', { class: 'btn-row' },
        el('button', { class: 'btn btn-secondary', type: 'button', onclick: () => s.close() }, cancel),
        el('button', {
          class: `btn ${danger ? 'btn-danger' : 'btn-primary'}`, type: 'button',
          onclick: () => { result = true; s.close(); },
        }, confirm),
      ),
    );
    const s = openSheet({ title, content, className: 'sheet-small', onClose: () => resolve(result) });
  });
}

// ---------------- Info-Symbol ----------------
// Erklärung im Fenster: Begriffe mit Lexikon-Eintrag zeigen den Eintrag (ausführlich ↔ „Einfach erklärt“),
// App-eigene Erklärungen den Hilfetext mit Verweisen ins Lexikon. „Siehe auch“ wechselt im selben Fenster.
export function showHelp(topic) {
  const first = HELP_TO_LEX[topic] ? { lex: HELP_TO_LEX[topic] } : LEX_BY_ID[topic] ? { lex: topic } : HELP[topic] ? { help: topic } : null;
  if (!first) return;
  const s = openSheet({ title: '', className: 'sheet-small sheet-lex' });
  const back = [];
  let cur = null;
  function show(view, push = true) {
    if (push && cur) back.push(cur);
    cur = view;
    const prev = back[back.length - 1];
    const prevTitle = prev ? (prev.lex ? LEX_BY_ID[prev.lex].title : HELP[prev.help].title) : '';
    const backBtn = prev ? el('button', {
      class: 'link lex-back', type: 'button',
      onclick: () => show(back.pop(), false),
    }, icon('chevron', { size: 16, cls: 'flip' }), ` Zurück zu „${prevTitle}“`) : null;
    if (view.lex) {
      const e = LEX_BY_ID[view.lex];
      s.setTitle(e.title);
      setKids(s.body, el('div', { class: 'stack help-text' },
        el('div', { class: 'lex-meta', text: `Lexikon · ${catTitle(e.cat)}` }),
        entryBody(e, { onSee: (id) => show({ lex: id }) }),
        el('div', { class: 'lex-foot' }, backBtn,
          el('a', { class: 'link lex-open', href: `#/lexikon/${e.id}`, onclick: () => s.close() }, 'Im Lexikon öffnen ', icon('chevron', { size: 16 })))));
    } else {
      const h = HELP[view.help];
      const rel = (HELP_RELATED[view.help] || []).map((id) => LEX_BY_ID[id]).filter(Boolean);
      s.setTitle(h.title);
      setKids(s.body, el('div', { class: 'stack help-text' },
        ...h.body.map((p) => el('p', { text: p })),
        rel.length ? el('div', { class: 'lex-see' }, el('span', { class: 'muted small', text: 'Mehr dazu im Lexikon: ' }),
          ...rel.map((r) => el('button', { class: 'chip chip-link', type: 'button', onclick: () => show({ lex: r.id }) }, r.title))) : null,
        el('div', { class: 'lex-foot' }, backBtn,
          el('a', { class: 'link lex-open', href: '#/lexikon', onclick: () => s.close() }, 'Zum Lexikon ', icon('chevron', { size: 16 })))));
    }
    s.sheet.scrollTop = 0;
  }
  show(first);
}

export function infoBtn(topic) {
  const title = HELP[topic]?.title || LEX_BY_ID[HELP_TO_LEX[topic] || topic]?.title || topic;
  return el('button', {
    class: 'info-btn', type: 'button', 'aria-label': `Erklärung: ${title}`,
    onclick: (e) => { e.preventDefault(); e.stopPropagation(); showHelp(topic); },
  }, 'i');
}

export function labelInfo(text, topic, tag = 'span', cls = '') {
  return el(tag, { class: `with-info ${cls}` }, el('span', { text }), infoBtn(topic));
}

// ---------------- ETF-Porträt ----------------
// Knöpfe zu passenden Lexikon-Einträgen (öffnen die Erklärung im Fenster)
export function lexChips(ids, label = 'Mehr dazu im Lexikon:') {
  const list = (ids || []).map((id) => LEX_BY_ID[id]).filter(Boolean);
  if (!list.length) return null;
  return el('div', { class: 'lex-see' }, el('span', { class: 'muted small', text: label }),
    ...list.map((e) => el('button', { class: 'chip chip-link', type: 'button', onclick: () => showHelp(e.id) }, e.title)));
}
// Eckdaten eines ETFs: [Bezeichnung, Wert, Zusatz]
export function etfFacts(a) {
  return [
    a.idx ? ['Bildet ab', a.idx] : null,
    a.n ? ['Inhalt', a.n] : null,
    a.risk ? ['Schwankung', RISK_LEVELS[a.risk - 1]] : null,
    a.cost ? ['Laufende Kosten', COST_LEVELS[a.cost - 1], COST_RANGES[a.cost - 1]] : null,
  ].filter(Boolean);
}
// Kasten im Kauf-Fenster: Was steckt drin, was ist das Besondere?
export function etfNote(sym, name) {
  const a = etfAbout(sym, name);
  const facts = etfFacts(a);
  return el('section', { class: `etf-note${a.leveraged ? ' etf-note-warn' : ''}`, 'aria-label': `Über ${displaySym(sym)}` },
    el('div', { class: 'etf-note-title' }, a.leveraged ? icon('alert', { size: 18 }) : null,
      el('strong', { text: a.known ? `Das Besondere an ${displaySym(sym)}` : a.leveraged ? 'Achtung: Hebel- oder Short-ETF' : 'Über diesen ETF' })),
    el('p', { class: 'etf-note-what', text: a.what }),
    el('p', { text: a.special }),
    facts.length ? el('ul', { class: 'etf-facts' }, facts.map(([k, v, sub]) => el('li', { title: sub || '' }, el('span', { class: 'k', text: k }), el('span', { class: 'v', text: v })))) : null,
    lexChips(a.see, 'Mehr dazu:'),
  );
}

// ---------------- Toasts ----------------
export function toast(text, tone = 'info', ms = 4500) {
  let root = document.getElementById('toasts');
  if (!root) {
    root = el('div', { id: 'toasts', class: 'toasts', 'aria-live': 'polite' });
    addKids(document.body, root);
  }
  const ic = tone === 'success' ? 'check' : tone === 'error' ? 'alert' : 'bolt';
  const t = el('div', { class: `toast toast-${tone}`, role: tone === 'error' ? 'alert' : 'status' }, icon(ic, { size: 18 }), el('span', { text }));
  addKids(root, t);
  setTimeout(() => {
    t.classList.add('out');
    setTimeout(() => t.remove(), 250);
  }, ms);
}

// ---------------- Börsenstatus ----------------
export function marketPill({ long = false } = {}) {
  const node = el('div', { class: 'mkt', role: 'status' });
  node.dataset.mkt = long ? 'long' : 'short';
  updateMarketPill(node);
  return node;
}

export function updateMarketPill(node) {
  const s = market.statusInfo();
  node.className = `mkt mkt-${s.tone}`;
  const long = node.dataset.mkt === 'long';
  setKids(node, 
    el('span', { class: 'dot', 'aria-hidden': 'true' }),
    el('span', { class: 'mkt-label', text: long ? s.label : s.short }),
    s.detail ? el('span', { class: 'mkt-detail', text: s.detail }) : null,
  );
  node.title = `US-Börse: ${s.label}${s.detail ? ` – ${s.detail}` : ''} (deutsche Zeit)`;
}

export function updateAllMarketPills() {
  document.querySelectorAll('[data-mkt]').forEach(updateMarketPill);
}

// Krypto hat keine Börsenzeiten
export function cryptoPill() {
  return el('div', { class: 'mkt mkt-crypto', role: 'status', title: 'Kryptowährungen werden rund um die Uhr gehandelt – auch nachts und am Wochenende.' },
    el('span', { class: 'dot', 'aria-hidden': 'true' }),
    el('span', { class: 'mkt-label', text: 'Krypto: rund um die Uhr handelbar' }),
  );
}

// Tagesbeginn bei Krypto: 0:00 Uhr UTC (in Deutschland 1:00 bzw. im Sommer 2:00 Uhr)
export function cryptoDayStart(now = Date.now()) {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}
export function fmtClockStart() {
  return fmtClock(cryptoDayStart(), false);
}
export function changeLabel(sym) {
  return isCrypto(sym) ? `seit ${fmtClock(cryptoDayStart(), false)} Uhr` : 'heute';
}

// ---------------- Kursanzeigen (werden live aktualisiert) ----------------
// Elemente mit data-q (Symbol) und data-k (Art) werden bei neuen Kursen automatisch aktualisiert.
export function qNode(tag, sym, kind, extra = {}) {
  const n = el(tag, { ...extra, dataset: { q: sym, k: kind, ...(extra.dataset || {}) } });
  renderQNode(n);
  return n;
}

export function updateQuoteNodes(syms) {
  for (const sym of syms) {
    document.querySelectorAll(`[data-q="${CSS.escape(sym)}"]`).forEach(renderQNode);
  }
}

function renderQNode(n) {
  const sym = n.dataset.q;
  const k = n.dataset.k;
  const q = api.getQuote(sym);
  const err = api.quoteError(sym);
  switch (k) {
    case 'price': {
      n.textContent = q ? fmtPrice(q.price) : err ? 'Kein Kurs' : '…';
      n.classList.toggle('muted', !q);
      if (q && n.dataset.last && +n.dataset.last !== q.price) {
        n.classList.remove('tick-up', 'tick-down');
        void n.offsetWidth;
        n.classList.add(q.price > +n.dataset.last ? 'tick-up' : 'tick-down');
      }
      if (q) n.dataset.last = String(q.price);
      break;
    }
    case 'chg': {
      const c = api.changeOf(q);
      const tone = c ? toneOf(c.abs) : 'flat';
      n.className = `chg chg-${tone}`;
      n.textContent = c ? `${tone === 'up' ? '▲' : tone === 'down' ? '▼' : ''} ${fmtPct(c.pct)}`.trim() : '–';
      n.setAttribute('aria-label', c ? `${isCrypto(sym) ? changeLabel(sym) : 'Heute'} ${fmtPct(c.pct)}` : 'Keine Tagesveränderung');
      break;
    }
    case 'chgabs': {
      const c = api.changeOf(q);
      const tone = c ? toneOf(c.abs) : 'flat';
      n.className = `chg-line tone-${tone}`;
      n.textContent = c ? `${tone === 'up' ? '▲' : tone === 'down' ? '▼' : ''} ${fmtPrice(c.abs, { sign: true, ref: q.price })} (${fmtPct(c.pct)}) ${changeLabel(sym)}` : '';
      break;
    }
    case 'stamp': {
      setKids(n, ...stampParts(q, err));
      break;
    }
    case 'posval': {
      const qty = +n.dataset.qty;
      n.textContent = q ? fmtMoney(qty * q.price) : '–';
      break;
    }
    case 'pospnl': {
      const qty = +n.dataset.qty;
      const cost = +n.dataset.cost;
      if (!q) { n.textContent = '–'; n.className = 'chg chg-flat'; break; }
      const pnl = qty * q.price - cost;
      const pct = cost > 0 ? pnl / cost : 0;
      const tone = toneOf(pnl, 0.005);
      n.className = `chg chg-${tone}`;
      n.textContent = `${tone === 'up' ? '▲' : tone === 'down' ? '▼' : ''} ${fmtPct(pct)}`.trim();
      n.setAttribute('aria-label', `Gewinn/Verlust ${fmtPct(pct)}`);
      break;
    }
    case 'pospnlabs': {
      const qty = +n.dataset.qty;
      const cost = +n.dataset.cost;
      if (!q) { n.textContent = '–'; break; }
      const pnl = qty * q.price - cost;
      n.className = `num tone-${toneOf(pnl, 0.005)}`;
      n.textContent = fmtMoney(pnl, { sign: true });
      break;
    }
    case 'levval': {
      const p = game?.lev?.find((x) => x.id === n.dataset.lev);
      if (!p || !q) { n.textContent = p ? fmtMoney(p.margin) : '–'; break; }
      n.textContent = fmtMoney(Math.max(0, levState(p, q.price).equity));
      break;
    }
    case 'levpnl': {
      const p = game?.lev?.find((x) => x.id === n.dataset.lev);
      if (!p || !q) { n.textContent = '–'; n.className = 'chg chg-flat'; break; }
      const st = levState(p, q.price);
      const tone = toneOf(st.pnl - st.fin, 0.005);
      n.className = `chg chg-${tone}`;
      n.textContent = `${tone === 'up' ? '▲' : tone === 'down' ? '▼' : ''} ${fmtPct(st.pct)}`.trim();
      n.setAttribute('aria-label', `Gewinn/Verlust bezogen auf den Einsatz ${fmtPct(st.pct)}`);
      break;
    }
    case 'levpnlabs': {
      const p = game?.lev?.find((x) => x.id === n.dataset.lev);
      if (!p || !q) { n.textContent = '–'; break; }
      const st = levState(p, q.price);
      n.className = `num tone-${toneOf(st.pnl - st.fin, 0.005)}`;
      n.textContent = fmtMoney(st.pnl - st.fin, { sign: true });
      break;
    }
    default:
      break;
  }
}

export function stampParts(q, err) {
  if (!q) {
    if (err) return [el('span', { class: 'stamp-err', text: err.code === 'nodata' ? 'Kein Kurs verfügbar' : 'Kurs nicht abrufbar' })];
    return [el('span', { text: 'Kurs wird geladen …' })];
  }
  const isLive = q.source === 'live' && Date.now() - (q.liveAt || 0) < 90e3;
  const parts = [];
  if (isLive) parts.push(el('span', { class: 'live-dot', 'aria-hidden': 'true' }), el('span', { class: 'live-txt', text: 'Live' }), ' · ');
  parts.push(el('span', { text: `${isLive ? '' : 'Stand '}${fmtStamp(q.t)}` }));
  if (q.restored) parts.push(el('span', { class: 'muted', text: ' (gespeichert)' }));
  return parts;
}

// ---------------- Logos / Avatare ----------------
// Krypto: Münze (Bitcoin golden mit ₿ …), ETF: Abzeichen in der Farbe des Anbieters,
// Aktie: Firmenlogo von Finnhub – bis es geladen ist (oder falls es keins gibt) ein farbiges Kürzel.
export function avatar(sym, type) {
  const crypto = type === 'crypto' || isCrypto(sym);
  if (crypto) {
    const box = el('div', { class: 'avatar avatar-coin', 'aria-hidden': 'true' });
    box.append(coinSvg(sym));
    return box;
  }
  const short = sym.replace(/[^A-Z0-9]/g, '').slice(0, 4);
  if (type === 'etf') {
    const iss = etfIssuer(sym);
    const box = el('div', { class: `avatar avatar-etf ${iss ? `etf-${iss.id}` : ''}`, 'aria-hidden': 'true', title: iss ? `ETF von ${iss.name}` : 'ETF' },
      el('span', { class: 'etf-sym', text: short }), el('span', { class: 'etf-tag', text: 'ETF' }));
    if (iss) box.style.setProperty('--etf', iss.color);
    else box.style.setProperty('--h', String(hueOf(sym)));
    return box;
  }
  const box = el('div', { class: 'avatar avatar-stock', 'aria-hidden': 'true', dataset: { logo: sym } });
  box.style.setProperty('--h', String(hueOf(sym)));
  fillLogo(box, sym);
  return box;
}
function fillLogo(box, sym) {
  const prof = api.getProfile(sym);
  const letters = el('span', { class: 'avatar-letters', text: sym.replace(/[^A-Z0-9]/g, '').slice(0, 4) });
  box.classList.toggle('long-sym', sym.length > 3);
  if (prof?.logo) {
    const img = el('img', { src: prof.logo, alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' });
    img.addEventListener('load', () => box.classList.add('has-logo'));
    img.addEventListener('error', () => { box.classList.remove('has-logo'); img.replaceWith(letters); });
    setKids(box, img);
  } else {
    setKids(box, letters);
  }
}
// Aktien auf dem Bildschirm, deren Logo noch fehlt (für das Nachladen in app.js)
export function wantedLogos() {
  const out = new Set();
  for (const n of document.querySelectorAll('.avatar[data-logo]')) if (!api.getProfile(n.dataset.logo)) out.add(n.dataset.logo);
  return [...out];
}
export function refreshLogos(sym) {
  for (const n of document.querySelectorAll(`.avatar[data-logo="${CSS.escape(sym)}"]`)) fillLogo(n, sym);
}

export function levBadge(p) {
  return el('span', { class: `badge badge-${p.dir}`, text: `${p.dir === 'short' ? 'Short' : 'Long'} ${p.lev}×` });
}

// Zeile für eine Hebel-/Short-Position (Kapital der Position + Ergebnis bezogen auf den Einsatz)
export function levRow(p) {
  return el('a', { class: 'row lev-row', href: `#/aktie/${encodeURIComponent(p.sym)}`, dataset: { watch: p.sym } },
    avatar(p.sym, p.type),
    el('div', { class: 'row-main' },
      el('div', { class: 'row-title', text: p.name }),
      el('div', { class: 'row-sub' }, levBadge(p), el('span', { class: 'sym', text: displaySym(p.sym) }), el('span', { text: ` · Einsatz ${fmtMoney(p.margin)}` }),
        p.pendingClose ? el('span', { class: 'badge', text: 'Schließen vorgemerkt' }) : null)),
    el('div', { class: 'row-end' },
      qNode('div', p.sym, 'levval', { class: 'price num', dataset: { lev: p.id } }),
      qNode('div', p.sym, 'levpnl', { dataset: { lev: p.id } }),
      qNode('div', p.sym, 'stamp', { class: 'stamp' })),
  );
}

export function typeBadge(type) {
  return el('span', { class: `badge ${type === 'etf' ? 'badge-etf' : type === 'crypto' ? 'badge-crypto' : ''}`, text: typeLabel(type) });
}

// Zeile für einen Wert in Listen (Kurs + Tagesveränderung + Stand)
export function quoteRow({ sym, name, type }) {
  return el('a', { class: 'row', href: `#/aktie/${encodeURIComponent(sym)}`, dataset: { watch: sym } },
    avatar(sym, type),
    el('div', { class: 'row-main' },
      el('div', { class: 'row-title', text: name }),
      el('div', { class: 'row-sub' }, el('span', { class: 'sym', text: displaySym(sym) }), type === 'etf' || type === 'crypto' ? typeBadge(type) : null),
    ),
    el('div', { class: 'row-end' },
      qNode('div', sym, 'price', { class: 'price num' }),
      qNode('div', sym, 'chg'),
      qNode('div', sym, 'stamp', { class: 'stamp' }),
    ),
  );
}

// Zeile für eine Position im Depot
export function positionRow(sym, p) {
  return el('a', { class: 'row', href: `#/aktie/${encodeURIComponent(sym)}`, dataset: { watch: sym } },
    avatar(sym, p.type),
    el('div', { class: 'row-main' },
      el('div', { class: 'row-title', text: p.name }),
      el('div', { class: 'row-sub' }, el('span', { class: 'sym', text: displaySym(sym) }), el('span', { text: ` · ${fmtQty(p.qty)} ${isCrypto(sym) ? cryptoCode(sym) : 'Stk.'}` })),
    ),
    el('div', { class: 'row-end' },
      qNode('div', sym, 'posval', { class: 'price num', dataset: { qty: p.qty } }),
      qNode('div', sym, 'pospnl', { dataset: { qty: p.qty, cost: p.cost } }),
      qNode('div', sym, 'stamp', { class: 'stamp' }),
    ),
  );
}

export function emptyState(title, text, action) {
  return el('div', { class: 'empty' },
    el('div', { class: 'empty-title', text: title }),
    text ? el('p', { class: 'muted', text }) : null,
    action || null,
  );
}

export function segmented(options, value, onChange, { label, wrap: multiLine = false } = {}) {
  const wrap = el('div', { class: `seg-ctl${multiLine ? ' seg-wrap' : ''}`, role: 'group', 'aria-label': label || '' });
  for (const o of options) {
    const b = el('button', {
      type: 'button', 'aria-pressed': String(o.value === value),
      onclick: () => {
        wrap.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
        onChange(o.value);
      },
    }, o.label);
    addKids(wrap, b);
  }
  return wrap;
}

export function toggle({ checked, onChange, label }) {
  const input = el('input', { type: 'checkbox', role: 'switch', checked, 'aria-label': label, onchange: (e) => onChange(e.target.checked) });
  return el('label', { class: 'switch' }, input, el('span', { class: 'switch-ui', 'aria-hidden': 'true' }));
}
