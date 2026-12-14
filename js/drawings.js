// Zeichenwerkzeuge für den Kurs-Chart (eigene Umsetzung): waagerechte Linien, Trendlinien und
// Markierungen mit Notiz. Funktioniert mit Maus und Finger. Gespeichert pro Wert im Spielstand
// (nur auf diesem Gerät, im Export enthalten). Positionen werden als Zeit + Kurs gespeichert,
// deshalb passen die Zeichnungen in jedem Zeitraum (1T … Gesamt) an die richtige Stelle.

import { el, fmtPrice, fmtPct, fmtDate, fmtDateTime, uid, setKids, addKids, debounce } from './util.js';
import { chartScale } from './charts.js';
import { getDrawings, setDrawings, DRAW_COLORS } from './store.js';
import { confirmDialog, toast, infoBtn } from './ui.js';
import { displaySym } from './symbols.js';
import * as api from './api.js';

const NS = 'http://www.w3.org/2000/svg';
const MAX_PER_SYMBOL = 60;
const COLOR_VAR = { blau: '--series-1', orange: '--series-2', lila: '--series-7', gelb: '--series-4' };
const COLOR_NAME = { blau: 'Blau', orange: 'Orange', lila: 'Lila', gelb: 'Gelb' };
const KIND_NAME = { h: 'Waagerechte Linie', trend: 'Trendlinie', mark: 'Markierung' };
const TOOLS = [
  { mode: 'cursor', label: 'Auswählen', d: 'M6 3.5 18 12l-5.2 1.3 3 6-2.3 1.1-3-6L6 18z' },
  { mode: 'h', label: 'Linie', d: 'M3 12h18M3 9v6M21 9v6' },
  { mode: 'trend', label: 'Trend', d: 'M5 18 19 6M5 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M19 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0' },
  { mode: 'mark', label: 'Markierung', d: 'M12 21s-6-5.3-6-10.5a6 6 0 0 1 12 0C18 15.7 12 21 12 21zM12 8.5v4M12 15.2v.3' },
];
const HINT = {
  cursor: 'Tippe auf eine Zeichnung, um sie zu bearbeiten. Ziehen verschiebt sie.',
  h: 'Tippe in den Chart, um eine waagerechte Linie zu setzen – z. B. bei einer Unterstützung oder einem Widerstand.',
  trend: 'Tippe auf den Startpunkt und dann auf den Endpunkt – oder ziehe die Linie mit Maus oder Finger.',
  mark: 'Tippe auf die Stelle, die du markieren willst. Danach kannst du eine Notiz schreiben.',
};

const colorOf = (d) => `var(${COLOR_VAR[d.color] || COLOR_VAR.blau})`;
const posV = (v) => Math.max(v, 1e-8);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function svgEl(tag, attrs = {}, style = null) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (style) n.setAttribute('style', style);
  return n;
}
function toolIcon(d) {
  const s = svgEl('svg', { viewBox: '0 0 24 24', width: 18, height: 18, 'aria-hidden': 'true', class: 'icon' });
  s.append(svgEl('path', { d }));
  return s;
}
function when(t) {
  return Date.now() - t < 40 * 864e5 ? `${fmtDateTime(t)} Uhr` : fmtDate(t);
}
function shortNote(s, max) {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

export class DrawingLayer {
  constructor(sym) {
    this.sym = sym;
    this.list = structuredClone(getDrawings(sym));
    this.mode = 'cursor';
    this.sel = null;
    this.draft = null;
    this.hoverPt = null;
    this.geom = null;
    this.sc = null;
    this.lastColor = 'blau';
    this.clipId = `dwclip-${uid()}`;
    this.saveSoon = debounce(() => this.save(), 400);

    // Werkzeugleiste
    this.toolBtns = new Map();
    this.clearBtn = el('button', { class: 'tool-btn tool-clear', type: 'button', onclick: () => this.clearAll() }, 'Alle löschen');
    this.toolbar = el('div', { class: 'draw-toolbar', role: 'toolbar', 'aria-label': 'Zeichenwerkzeuge' });
    for (const t of TOOLS) {
      const b = el('button', { class: 'tool-btn', type: 'button', 'aria-pressed': String(t.mode === this.mode), title: t.label, onclick: () => this.setMode(t.mode === this.mode && t.mode !== 'cursor' ? 'cursor' : t.mode) }, toolIcon(t.d), el('span', { text: t.label }));
      this.toolBtns.set(t.mode, b);
      addKids(this.toolbar, b);
    }
    addKids(this.toolbar, infoBtn('zeichnen'), el('span', { class: 'toolbar-gap' }), this.clearBtn);

    // Bearbeiten-Bereich unter dem Chart
    this.panel = el('div', { class: 'draw-panel' });
    this.panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.cancel(); });

    // Zeichenebene über dem Chart
    this.svg = svgEl('svg', { class: 'dw-layer', 'aria-hidden': 'true' });
    this.bindLayer();
    this.renderPanel();
    this.updateToolbar();
  }

  attach(chart) {
    this.chart = chart;
    chart.wrap.insertBefore(this.svg, chart.tip);
    // Tippen auf eine leere Stelle im Chart hebt die Auswahl auf
    chart.canvas.addEventListener('pointerdown', () => { if (this.sel && this.mode === 'cursor') this.select(null); });
    this.onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return;
      if (e.key === 'Escape' && (this.sel || this.draft || this.mode !== 'cursor')) this.cancel();
      if ((e.key === 'Delete' || e.key === 'Backspace') && this.sel) { e.preventDefault(); this.remove(this.sel); }
    };
    document.addEventListener('keydown', this.onKey);
  }

  destroy() {
    document.removeEventListener('keydown', this.onKey);
    this.stopTrack?.();
    this.save();
  }

  save() {
    setDrawings(this.sym, this.list);
    this.onChange?.(this.list.length);
  }

  selected() {
    return this.list.find((d) => d.id === this.sel) || null;
  }

  // ---------- Modi und Auswahl ----------
  setMode(mode) {
    this.mode = mode;
    this.draft = null;
    this.hoverPt = null;
    if (mode !== 'cursor') this.sel = null;
    this.svg.classList.toggle('is-drawing', mode !== 'cursor');
    this.updateToolbar();
    this.render();
    this.renderPanel();
  }

  select(id, { focusNote = false } = {}) {
    this.sel = id;
    this.render();
    this.renderPanel();
    if (focusNote) this.panel.querySelector('input')?.focus();
  }

  cancel() {
    if (this.draft || this.mode !== 'cursor') this.setMode('cursor');
    else if (this.sel) this.select(null);
  }

  remove(id) {
    this.list = this.list.filter((d) => d.id !== id);
    if (this.sel === id) this.sel = null;
    this.save();
    this.render();
    this.renderPanel();
    this.updateToolbar();
  }

  async clearAll() {
    if (!this.list.length) return;
    const ok = await confirmDialog({
      title: 'Alle Zeichnungen löschen?',
      text: `${this.list.length === 1 ? 'Die Zeichnung' : `Alle ${this.list.length} Zeichnungen`} für ${displaySym(this.sym)} werden entfernt. Das lässt sich nicht rückgängig machen.`,
      confirm: 'Löschen',
      danger: true,
    });
    if (!ok) return;
    this.list = [];
    this.sel = null;
    this.save();
    this.render();
    this.renderPanel();
    this.updateToolbar();
  }

  add(item) {
    if (this.list.length >= MAX_PER_SYMBOL) {
      toast(`Höchstens ${MAX_PER_SYMBOL} Zeichnungen pro Wert. Lösche erst eine andere.`, 'warn');
      this.setMode('cursor');
      return;
    }
    const d = { id: uid(), note: '', color: this.lastColor, ...item };
    this.list.push(d);
    this.save();
    this.setMode('cursor');
    this.updateToolbar();
    this.select(d.id, { focusNote: d.kind === 'mark' });
  }

  updateToolbar() {
    for (const [mode, b] of this.toolBtns) b.setAttribute('aria-pressed', String(mode === this.mode));
    this.clearBtn.hidden = !this.list.length;
  }

  // ---------- Zeiger (Maus und Finger) ----------
  local(e) {
    const r = this.svg.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  clamp(p) {
    const r = this.sc.rect;
    return { x: Math.min(r.x + r.w, Math.max(r.x, p.x)), y: Math.min(r.y + r.h, Math.max(r.y, p.y)) };
  }

  // Verfolgt einen gedrückten Zeiger bis zum Loslassen
  track(e, onMove, onUp) {
    this.stopTrack?.();
    const id = e.pointerId;
    const move = (ev) => { if (ev.pointerId === id) { ev.preventDefault(); onMove(this.local(ev)); } };
    const up = (ev) => {
      if (ev.pointerId !== id) return;
      this.stopTrack();
      if (ev.type === 'pointerup') onUp(this.local(ev));
      else { this.draft = null; this.render(); }
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    this.stopTrack = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      this.stopTrack = null;
    };
  }

  bindLayer() {
    const svg = this.svg;
    // Auf dem iPad das Scrollen verhindern, solange gezeichnet oder verschoben wird
    svg.addEventListener('touchstart', (e) => {
      if (this.mode !== 'cursor' || e.target.closest?.('.dw-hit')) e.preventDefault();
    }, { passive: false });

    svg.addEventListener('pointerdown', (e) => {
      if (this.mode === 'cursor' || !this.sc) return;
      e.preventDefault();
      const p = this.clamp(this.local(e));
      if (this.mode === 'trend' && this.draft?.waiting) {
        this.draft = { ...this.draft, b: p, waiting: false, second: true };
      } else {
        this.draft = { kind: this.mode, a: p, b: p };
      }
      this.hoverPt = p;
      this.render();
      this.track(e, (q) => {
        this.draft.b = this.clamp(q);
        this.hoverPt = this.draft.b;
        this.render();
      }, (q) => this.finishDraft(this.clamp(q)));
    });
    // Vorschau mit der Maus (ohne gedrückte Taste)
    svg.addEventListener('pointermove', (e) => {
      if (this.mode === 'cursor' || !this.sc || e.buttons || e.pointerType === 'touch') return;
      this.hoverPt = this.clamp(this.local(e));
      if (this.draft?.waiting) this.draft.b = this.hoverPt;
      this.render();
    });
    svg.addEventListener('pointerleave', () => {
      if (this.mode === 'cursor') return;
      this.hoverPt = null;
      this.render();
    });
  }

  finishDraft(p) {
    const d = this.draft;
    const sc = this.sc;
    if (!d || !sc) return;
    d.b = p;
    if (d.kind === 'h') return this.add({ kind: 'h', p: posV(sc.vOfY(p.y)) });
    if (d.kind === 'mark') return this.add({ kind: 'mark', t: sc.tOfX(p.x), p: posV(sc.vOfY(p.y)) });
    if (d.kind === 'trend') {
      if (d.second || dist(d.a, p) > 12) {
        if (dist(d.a, p) < 6) { this.draft = { ...d, waiting: true, second: false }; return this.render(); }
        return this.add({ kind: 'trend', a: { t: sc.tOfX(d.a.x), p: posV(sc.vOfY(d.a.y)) }, b: { t: sc.tOfX(p.x), p: posV(sc.vOfY(p.y)) } });
      }
      // nur getippt: auf den zweiten Punkt warten
      this.draft = { ...d, waiting: true };
      this.renderPanel();
      this.render();
    }
  }

  // Zeichnung anfassen: Auswahl, Verschieben oder Endpunkt ziehen
  grab(e, d, part) {
    if (this.mode !== 'cursor' || !this.sc) return;
    e.preventDefault();
    e.stopPropagation();
    if (this.sel !== d.id) this.select(d.id);
    const start = this.local(e);
    const orig = structuredClone(d);
    let moved = false;
    this.track(e, (q) => {
      if (!moved && dist(q, start) < 4) return;
      moved = true;
      const sc = this.sc;
      const dx = q.x - start.x;
      const dy = q.y - start.y;
      const shift = (pt) => ({ t: sc.tOfX(sc.xOfT(pt.t) + dx), p: posV(sc.vOfY(sc.yOfV(pt.p) + dy)) });
      const cur = this.list.find((x) => x.id === d.id);
      if (!cur) return;
      if (cur.kind === 'h') cur.p = posV(sc.vOfY(sc.yOfV(orig.p) + dy));
      else if (cur.kind === 'mark') Object.assign(cur, shift({ t: orig.t, p: orig.p }));
      else if (part === 'a' || part === 'b') {
        const c = this.clamp(q);
        cur[part] = { t: sc.tOfX(c.x), p: posV(sc.vOfY(c.y)) };
      } else {
        cur.a = shift(orig.a);
        cur.b = shift(orig.b);
      }
      this.render();
    }, () => {
      if (!moved) return;
      this.save();
      this.renderPanel();
    });
  }

  // ---------- Zeichnen ----------
  render(geom = this.geom) {
    this.geom = geom;
    const svg = this.svg;
    svg.replaceChildren();
    this.sc = geom ? chartScale(geom) : null;
    const sc = this.sc;
    if (!sc) return;
    const r = sc.rect;
    const defs = svgEl('defs');
    const cp = svgEl('clipPath', { id: this.clipId });
    cp.append(svgEl('rect', { x: r.x, y: r.y, width: r.w, height: r.h }));
    defs.append(cp);
    const clipped = svgEl('g', { 'clip-path': `url(#${this.clipId})` });
    const top = svgEl('g');
    svg.append(defs, clipped, top);

    for (const d of this.list) {
      if (d.kind === 'h') this.drawH(d, clipped, top);
      else if (d.kind === 'trend') this.drawTrend(d, clipped, top);
      else if (d.kind === 'mark') this.drawMark(d, top);
    }
    this.drawDraft(clipped, top);
  }

  // Preisschild an der rechten Achse
  tag(parent, y, text, color, { strong = false } = {}) {
    const g = this.geom;
    const x = this.sc.rect.x + this.sc.rect.w + 2;
    const w = Math.max(40, g.w - x - 1);
    const grp = svgEl('g', { class: 'dw-tag' });
    grp.append(
      svgEl('rect', { x, y: y - 9, width: w, height: 18, rx: 4 }, `fill: var(--surface); stroke: ${color}; stroke-width: ${strong ? 2 : 1.5}px`),
      Object.assign(svgEl('text', { x: x + 5, y: y + 4 }), { textContent: text }),
    );
    parent.append(grp);
  }

  label(parent, x, y, text, anchor = 'start') {
    const t = svgEl('text', { x, y, class: 'dw-label', 'text-anchor': anchor });
    t.textContent = text;
    parent.append(t);
  }

  handle(parent, x, y, color, d, part) {
    const hit = svgEl('circle', { cx: x, cy: y, r: 16, class: 'dw-hit dw-hit-area' }, 'fill: transparent');
    hit.addEventListener('pointerdown', (e) => this.grab(e, d, part));
    parent.append(svgEl('circle', { cx: x, cy: y, r: 7, class: 'dw-handle' }, `fill: var(--surface); stroke: ${color}; stroke-width: 2px`), hit);
  }

  drawH(d, clipped, top) {
    const sc = this.sc;
    const r = sc.rect;
    const color = colorOf(d);
    const sel = d.id === this.sel;
    const y = sc.yOfV(d.p);
    if (y < r.y - 1 || y > r.y + r.h + 1) {
      // außerhalb des sichtbaren Bereichs: Hinweis am Rand
      const up = y < r.y;
      const ty = up ? r.y + 12 : r.y + r.h - 6;
      const text = `${up ? '▲' : '▼'} ${KIND_NAME.h} bei ${fmtPrice(d.p)}`;
      const g = svgEl('g', { class: 'dw-edge' });
      this.label(g, r.x + r.w - 6, ty, text, 'end');
      const hit = svgEl('rect', { x: r.x + r.w - 220, y: ty - 14, width: 220, height: 20, class: 'dw-hit dw-hit-area' }, 'fill: transparent');
      hit.addEventListener('pointerdown', (e) => this.grab(e, d, 'body'));
      g.append(hit);
      top.append(g);
      return;
    }
    clipped.append(svgEl('line', { x1: r.x, x2: r.x + r.w, y1: y, y2: y }, `stroke: ${color}; stroke-width: ${sel ? 2.5 : 1.5}px`));
    this.tag(top, y, fmtPrice(d.p), color, { strong: sel });
    if (d.note) this.label(top, r.x + 6, y - 6, shortNote(d.note, 40));
    const hit = svgEl('line', { x1: r.x, x2: r.x + r.w, y1: y, y2: y, class: 'dw-hit' }, 'stroke: transparent; stroke-width: 18px');
    hit.addEventListener('pointerdown', (e) => this.grab(e, d, 'body'));
    top.append(hit);
    if (sel) this.handle(top, r.x + 22, y, color, d, 'body');
  }

  drawTrend(d, clipped, top) {
    const sc = this.sc;
    const r = sc.rect;
    const color = colorOf(d);
    const sel = d.id === this.sel;
    const a = { x: sc.xOfT(d.a.t), y: sc.yOfV(d.a.p) };
    const b = { x: sc.xOfT(d.b.t), y: sc.yOfV(d.b.p) };
    clipped.append(
      svgEl('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y }, `stroke: ${color}; stroke-width: ${sel ? 3 : 2}px; stroke-linecap: round`),
      svgEl('circle', { cx: a.x, cy: a.y, r: 3 }, `fill: ${color}`),
      svgEl('circle', { cx: b.x, cy: b.y, r: 3 }, `fill: ${color}`),
    );
    const hit = svgEl('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: 'dw-hit' }, 'stroke: transparent; stroke-width: 18px');
    hit.addEventListener('pointerdown', (e) => this.grab(e, d, 'body'));
    const hitG = svgEl('g', { 'clip-path': `url(#${this.clipId})` });
    hitG.append(hit);
    top.append(hitG);
    const inside = (p) => p.x >= r.x - 1 && p.x <= r.x + r.w + 1 && p.y >= r.y - 1 && p.y <= r.y + r.h + 1;
    if (d.note) {
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (inside(m)) this.label(top, Math.min(r.x + r.w - 4, Math.max(r.x + 4, m.x)), m.y - 8, shortNote(d.note, 32), m.x > r.x + r.w - 80 ? 'end' : m.x < r.x + 80 ? 'start' : 'middle');
    }
    if (sel) {
      if (inside(a)) this.handle(top, a.x, a.y, color, d, 'a');
      if (inside(b)) this.handle(top, b.x, b.y, color, d, 'b');
    }
  }

  drawMark(d, top) {
    const sc = this.sc;
    const r = sc.rect;
    const x = sc.xOfT(d.t);
    const y = sc.yOfV(d.p);
    if (x < r.x - 1 || x > r.x + r.w + 1 || y < r.y - 1 || y > r.y + r.h + 1) return; // nicht in diesem Zeitraum
    const color = colorOf(d);
    const sel = d.id === this.sel;
    if (sel) top.append(svgEl('circle', { cx: x, cy: y, r: 11 }, `fill: none; stroke: ${color}; stroke-width: 2px`));
    top.append(
      svgEl('circle', { cx: x, cy: y, r: 7.5 }, 'fill: var(--surface)'),
      svgEl('circle', { cx: x, cy: y, r: 5.5 }, `fill: ${color}`),
    );
    if (d.note) {
      const anchor = x > r.x + r.w - 90 ? 'end' : x < r.x + 90 ? 'start' : 'middle';
      this.label(top, anchor === 'end' ? x + 6 : anchor === 'start' ? x - 6 : x, y > r.y + 26 ? y - 14 : y + 24, shortNote(d.note, 28), anchor);
    }
    const hit = svgEl('circle', { cx: x, cy: y, r: 16, class: 'dw-hit dw-hit-area' }, 'fill: transparent');
    hit.addEventListener('pointerdown', (e) => this.grab(e, d, 'body'));
    top.append(hit);
  }

  drawDraft(clipped, top) {
    if (this.mode === 'cursor') return;
    const sc = this.sc;
    const r = sc.rect;
    const muted = 'var(--text-2)';
    const p = this.hoverPt;
    // Fadenkreuz mit Kurs an der Achse
    if (p) {
      clipped.append(
        svgEl('line', { x1: r.x, x2: r.x + r.w, y1: p.y, y2: p.y }, `stroke: ${muted}; stroke-width: 1px; stroke-dasharray: 3 3`),
        svgEl('line', { x1: p.x, x2: p.x, y1: r.y, y2: r.y + r.h }, `stroke: ${muted}; stroke-width: 1px; stroke-dasharray: 3 3`),
      );
      this.tag(top, p.y, fmtPrice(sc.vOfY(p.y)), muted);
    }
    const d = this.draft;
    if (!d) return;
    const color = `var(${COLOR_VAR[this.lastColor]})`;
    if (d.kind === 'h') {
      clipped.append(svgEl('line', { x1: r.x, x2: r.x + r.w, y1: d.b.y, y2: d.b.y }, `stroke: ${color}; stroke-width: 2px; stroke-dasharray: 6 4`));
    } else if (d.kind === 'trend') {
      clipped.append(svgEl('circle', { cx: d.a.x, cy: d.a.y, r: 4 }, `fill: ${color}`));
      if (dist(d.a, d.b) > 2) clipped.append(svgEl('line', { x1: d.a.x, y1: d.a.y, x2: d.b.x, y2: d.b.y }, `stroke: ${color}; stroke-width: 2px; stroke-dasharray: 6 4`));
    }
  }

  // ---------- Bearbeiten-Bereich ----------
  describe(d) {
    if (d.kind === 'h') {
      const q = api.getQuote(this.sym);
      let rel = '';
      if (q && !q.restored) {
        const diff = q.price / d.p - 1;
        rel = Math.abs(diff) < 0.00005 ? ' · der Kurs liegt genau auf der Linie' : ` · der Kurs liegt ${fmtPct(Math.abs(diff), { sign: false })} ${diff > 0 ? 'darüber' : 'darunter'}`;
      }
      return `bei ${fmtPrice(d.p)}${rel}`;
    }
    if (d.kind === 'trend') {
      const chg = d.b.p / d.a.p - 1;
      return `von ${fmtPrice(d.a.p)} (${when(d.a.t)}) bis ${fmtPrice(d.b.p)} (${when(d.b.t)}) · ${fmtPct(chg)}`;
    }
    return `${fmtPrice(d.p)} am ${when(d.t)}`;
  }

  renderPanel() {
    const d = this.selected();
    const kids = [];
    if (d) {
      const note = el('input', {
        type: 'text', class: 'input draw-note', maxlength: '120', value: d.note, 'aria-label': 'Notiz',
        placeholder: d.kind === 'mark' ? 'Notiz, z. B. „Quartalszahlen“' : 'Notiz (optional), z. B. „Unterstützung“',
        oninput: (e) => { d.note = e.target.value.slice(0, 120); this.render(); this.saveSoon(); },
        onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); this.select(null); } },
      });
      const colors = el('div', { class: 'color-dots', role: 'group', 'aria-label': 'Farbe' },
        DRAW_COLORS.map((c) => el('button', {
          type: 'button', class: 'color-dot', 'aria-pressed': String(d.color === c), 'aria-label': COLOR_NAME[c], title: COLOR_NAME[c],
          style: { background: `var(${COLOR_VAR[c]})` },
          onclick: () => { d.color = c; this.lastColor = c; this.save(); this.render(); this.renderPanel(); },
        })));
      kids.push(
        el('div', { class: 'draw-edit-head' },
          el('strong', { text: KIND_NAME[d.kind] }),
          el('span', { class: 'muted small num', text: this.describe(d) })),
        note,
        el('div', { class: 'draw-edit-actions' },
          colors,
          el('span', { class: 'toolbar-gap' }),
          el('button', { class: 'btn btn-danger-ghost btn-small', type: 'button', onclick: () => this.remove(d.id) }, 'Löschen'),
          el('button', { class: 'btn btn-primary btn-small', type: 'button', onclick: () => this.select(null) }, 'Fertig')),
      );
    } else {
      const waiting = this.mode === 'trend' && this.draft?.waiting;
      kids.push(el('p', { class: 'muted small draw-hint', text: waiting ? 'Startpunkt gesetzt – tippe jetzt auf den Endpunkt der Trendlinie.' : this.list.length || this.mode !== 'cursor' ? HINT[this.mode] : 'Wähle oben ein Werkzeug und tippe in den Chart – z. B. eine Linie bei einem wichtigen Kurs.' }));
    }
    // Liste aller Zeichnungen (auch die, die im gewählten Zeitraum nicht zu sehen sind)
    if (this.list.length) {
      const items = this.list.map((x) => el('li', {},
        el('button', { type: 'button', class: `draw-item ${x.id === this.sel ? 'on' : ''}`, onclick: () => { this.setMode('cursor'); this.select(x.id); } },
          el('span', { class: 'swatch', style: { background: colorOf(x) } }),
          el('span', { class: 'draw-item-name', text: `${KIND_NAME[x.kind]}${x.note ? ` – ${shortNote(x.note, 40)}` : ''}` }),
          el('span', { class: 'muted small num', text: x.kind === 'trend' ? `${fmtPrice(x.a.p)} → ${fmtPrice(x.b.p)}` : fmtPrice(x.p) }))));
      kids.push(el('details', { class: 'draw-list', open: this.list.length <= 4 ? '' : null },
        el('summary', { class: 'small', text: `${this.list.length} ${this.list.length === 1 ? 'Zeichnung' : 'Zeichnungen'} für ${displaySym(this.sym)} · nur auf diesem Gerät gespeichert (im Export enthalten)` }),
        el('ul', { class: 'plain-list' }, items)));
    }
    setKids(this.panel, ...kids);
  }
}
