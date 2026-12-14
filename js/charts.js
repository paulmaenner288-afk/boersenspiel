// Diagramme ohne fremde Bibliotheken: Linienchart (Canvas, mit Fadenkreuz) und Aufteilungsbalken.

import { el, hexToRgba, fmtMoney, fmtPct, setKids, addKids } from './util.js';

function cssVar(node, name, fallback) {
  const v = getComputedStyle(node).getPropertyValue(name).trim();
  return v || fallback;
}

function niceStep(span, count) {
  const raw = span / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * mag;
}

/*
  data = {
    series: [{ name, color: '--var' | '#hex', points: [{ t, v }] }],
    xMode: 'time' | 'index',
    xDomain: [t0, t1] (optional, nur time),
    baseline: { v, label } (optional, gestrichelte Referenzlinie),
    fmtValue: (v) => string,   // Achse + Tooltip
    fmtAxis: (v) => string,    // optional, Achse
    fmtTime: (t) => string,    // Tooltip
    fmtTick: (t) => string,    // X-Achse
    area: true|false,
  }
*/
export class LineChart {
  constructor(host, { height = 220, axes = true, interactive = true, onHover = null, onDraw = null, label = 'Kursverlauf' } = {}) {
    this.opts = { height, axes, interactive, onHover, onDraw };
    this.wrap = el('div', { class: 'chart', style: { height: `${height}px` } });
    this.canvas = el('canvas', { class: 'chart-canvas', role: 'img', 'aria-label': label, tabindex: interactive ? '0' : null });
    this.tip = el('div', { class: 'chart-tip', hidden: true });
    addKids(this.wrap, this.canvas, this.tip);
    addKids(host, this.wrap);
    this.data = null;
    this.hover = null;
    this.geom = null;
    this.raf = 0;
    this.ro = new ResizeObserver(() => this.schedule());
    this.ro.observe(this.wrap);
    this.mq = matchMedia('(prefers-color-scheme: dark)');
    this.onScheme = () => this.schedule();
    this.mq.addEventListener?.('change', this.onScheme);
    if (interactive) this.bindPointer();
  }

  setData(data) {
    this.data = data;
    // Fadenkreuz bei Live-Aktualisierung beibehalten
    const n = data?.series?.[0]?.points?.length || 0;
    if (this.hover == null || this.hover >= n) {
      this.hover = null;
      this.tip.hidden = true;
    }
    this.wrap.classList.remove('is-loading');
    this.schedule();
  }

  setLoading(on) {
    this.wrap.classList.toggle('is-loading', !!on);
  }

  destroy() {
    this.ro.disconnect();
    this.mq.removeEventListener?.('change', this.onScheme);
    cancelAnimationFrame(this.raf);
    this.wrap.remove();
  }

  schedule() {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(() => this.draw());
  }

  bindPointer() {
    const c = this.canvas;
    const move = (e) => {
      if (!this.geom) return;
      const r = c.getBoundingClientRect();
      this.setHover(this.nearest(e.clientX - r.left));
    };
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerdown', move);
    c.addEventListener('pointerleave', () => this.setHover(null));
    c.addEventListener('pointercancel', () => this.setHover(null));
    c.addEventListener('blur', () => this.setHover(null));
    c.addEventListener('keydown', (e) => {
      if (!this.geom) return;
      const n = this.geom.n;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const cur = this.hover ?? n - 1;
        this.setHover(Math.max(0, Math.min(n - 1, cur + (e.key === 'ArrowLeft' ? -1 : 1))));
      } else if (e.key === 'Escape') this.setHover(null);
    });
  }

  setHover(idx) {
    if (idx === this.hover) return;
    this.hover = idx;
    this.schedule();
    if (this.opts.onHover) {
      const s = this.data?.series?.[0];
      this.opts.onHover(idx == null || !s ? null : s.points[idx], idx);
    }
  }

  nearest(x) {
    const g = this.geom;
    const pts = this.data.series[0].points;
    if (!pts.length) return null;
    if (this.data.xMode === 'index') {
      return Math.max(0, Math.min(pts.length - 1, Math.round(((x - g.pl) / g.pw) * (pts.length - 1))));
    }
    const t = g.x0 + ((x - g.pl) / g.pw) * (g.x1 - g.x0);
    let lo = 0;
    let hi = pts.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid].t < t) lo = mid;
      else hi = mid;
    }
    return Math.abs(pts[lo].t - t) <= Math.abs(pts[hi].t - t) ? lo : hi;
  }

  draw() {
    const d = this.data;
    const w = this.wrap.clientWidth;
    const h = this.opts.height;
    if (!w) return;
    const dpr = window.devicePixelRatio || 1;
    const c = this.canvas;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
    }
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    this.geom = null;
    if (!d || !d.series?.length || !d.series[0].points.length) { this.opts.onDraw?.(null); return; }

    const col = {
      text2: cssVar(this.wrap, '--text-2', '#666'),
      grid: cssVar(this.wrap, '--grid', '#e7e7e7'),
      surface: cssVar(this.wrap, '--surface', '#fff'),
      axis: cssVar(this.wrap, '--axis', '#c2c2c2'),
    };
    const colorOf = (s) => (s.color?.startsWith('--') ? cssVar(this.wrap, s.color, '#257de0') : s.color || '#257de0');
    const axes = this.opts.axes;
    let fmtAxis = d.fmtAxis || d.fmtValue || ((v) => fmtMoney(v));

    // Wertebereich
    let min = Infinity;
    let max = -Infinity;
    for (const s of d.series) for (const p of s.points) { if (p.v < min) min = p.v; if (p.v > max) max = p.v; }
    if (d.baseline && Number.isFinite(d.baseline.v)) { min = Math.min(min, d.baseline.v); max = Math.max(max, d.baseline.v); }
    if (min === max) { const pad = Math.abs(min) * 0.01 || 1; min -= pad; max += pad; }
    const span = max - min;
    min -= span * 0.08;
    max += span * 0.08;
    const step = niceStep(max - min, h < 160 ? 2 : 4);
    const ticks = [];
    for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) ticks.push(+t.toFixed(10));
    // Ergäbe die gerundete Achse doppelte Beschriftungen (sehr kleine Schwankung), genauer beschriften.
    if (new Set(ticks.map((t) => fmtAxis(t))).size < ticks.length) fmtAxis = d.fmtValue || ((v) => fmtMoney(v));

    ctx.font = '11px -apple-system, BlinkMacSystemFont, system-ui, sans-serif';
    let axisW = 0;
    if (axes) for (const t of ticks) axisW = Math.max(axisW, ctx.measureText(fmtAxis(t)).width);
    const pl = 2;
    const pr = axes ? Math.ceil(axisW) + 12 : 6;
    const pt = 10;
    const pb = axes ? 22 : 8;
    const pw = Math.max(10, w - pl - pr);
    const ph = Math.max(10, h - pt - pb);
    const pts0 = d.series[0].points;
    const n = pts0.length;
    const x0 = d.xDomain ? d.xDomain[0] : pts0[0].t;
    const x1 = d.xDomain ? d.xDomain[1] : pts0[n - 1].t;
    const xOf = (p, i) => (d.xMode === 'index'
      ? pl + (n <= 1 ? pw / 2 : (i / (n - 1)) * pw)
      : pl + (x1 === x0 ? pw / 2 : ((p.t - x0) / (x1 - x0)) * pw));
    const yOf = (v) => pt + (1 - (v - min) / (max - min)) * ph;
    this.geom = { pl, pw, pt, ph, x0, x1, n, xOf, yOf, min, max, w, h, pts: pts0, xMode: d.xMode };

    // Gitter + Y-Achse (rechts)
    ctx.lineWidth = 1;
    ctx.strokeStyle = col.grid;
    ctx.fillStyle = col.text2;
    ctx.textBaseline = 'middle';
    for (const t of ticks) {
      const y = Math.round(yOf(t)) + 0.5;
      if (axes) {
        ctx.beginPath();
        ctx.moveTo(pl, y);
        ctx.lineTo(pl + pw, y);
        ctx.stroke();
        ctx.textAlign = 'left';
        ctx.fillText(fmtAxis(t), pl + pw + 8, y);
      }
    }

    // X-Achse
    if (axes && d.fmtTick) {
      ctx.textBaseline = 'alphabetic';
      const count = Math.max(2, Math.min(5, Math.floor(pw / 90)));
      const used = [];
      for (let k = 0; k < count; k++) {
        let x;
        let label;
        if (d.xMode === 'index') {
          const i = Math.round((k / (count - 1)) * (n - 1));
          x = xOf(pts0[i], i);
          label = d.fmtTick(pts0[i].t);
        } else {
          const t = x0 + (k / (count - 1)) * (x1 - x0);
          x = xOf({ t }, 0);
          label = d.fmtTick(t);
        }
        if (used.includes(label)) continue;
        used.push(label);
        ctx.textAlign = k === 0 ? 'left' : k === count - 1 ? 'right' : 'center';
        ctx.fillText(label, x, h - 6);
      }
    }

    // Referenzlinie (z. B. Vortag / Start)
    if (d.baseline && Number.isFinite(d.baseline.v)) {
      const y = Math.round(yOf(d.baseline.v)) + 0.5;
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = col.text2;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(pl, y);
      ctx.lineTo(pl + pw, y);
      ctx.stroke();
      ctx.restore();
      if (d.baseline.label && axes) {
        ctx.fillStyle = col.text2;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(d.baseline.label, pl + 4, y - 3);
      }
    }

    // Linien
    const single = d.series.length === 1;
    d.series.forEach((s) => {
      if (!s.points.length) return;
      const color = colorOf(s);
      ctx.beginPath();
      s.points.forEach((p, i) => {
        const x = xOf(p, i);
        const y = yOf(p.v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      if (single && d.area !== false) {
        ctx.save();
        const last = s.points.length - 1;
        ctx.lineTo(xOf(s.points[last], last), pt + ph);
        ctx.lineTo(xOf(s.points[0], 0), pt + ph);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, pt, 0, pt + ph);
        grad.addColorStop(0, hexToRgba(color, 0.14));
        grad.addColorStop(1, hexToRgba(color, 0));
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        s.points.forEach((p, i) => {
          const x = xOf(p, i);
          const y = yOf(p.v);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
      }
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.stroke();
      // Endpunkt mit Ring
      const li = s.points.length - 1;
      dot(ctx, xOf(s.points[li], li), yOf(s.points[li].v), color, col.surface);
    });

    // Fadenkreuz + Tooltip
    if (this.hover != null && this.hover < n) {
      const i = this.hover;
      const x = Math.round(xOf(pts0[i], i)) + 0.5;
      ctx.strokeStyle = col.text2;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, pt);
      ctx.lineTo(x, pt + ph);
      ctx.stroke();
      ctx.globalAlpha = 1;
      const rows = [];
      for (const s of d.series) {
        const j = d.xMode === 'index' ? i : nearestByTime(s.points, pts0[i].t);
        const p = s.points[j];
        if (!p) continue;
        dot(ctx, xOf(p, j), yOf(p.v), colorOf(s), col.surface);
        rows.push({ s, p, color: colorOf(s) });
      }
      this.renderTip(rows, pts0[i], x, w);
    } else {
      this.tip.hidden = true;
    }
    this.opts.onDraw?.(this.geom);
  }

  renderTip(rows, p0, x, w) {
    const d = this.data;
    const fmtV = d.fmtValue || ((v) => fmtMoney(v));
    setKids(this.tip);
    for (const r of rows) {
      const row = el('div', { class: 'tip-row' });
      if (rows.length > 1) addKids(row, el('span', { class: 'tip-key', style: { background: r.color } }));
      addKids(row, el('strong', { text: fmtV(r.p.v) }));
      if (rows.length > 1) addKids(row, el('span', { class: 'tip-name', text: r.s.name }));
      addKids(this.tip, row);
    }
    if (d.tipExtra) {
      const extra = d.tipExtra(p0);
      if (extra) addKids(this.tip, el('div', { class: 'tip-extra', text: extra }));
    }
    if (d.fmtTime) addKids(this.tip, el('div', { class: 'tip-time', text: d.fmtTime(p0.t) }));
    this.tip.hidden = false;
    const tw = this.tip.offsetWidth;
    let left = x + 12;
    if (left + tw > w - 4) left = x - tw - 12;
    this.tip.style.left = `${Math.max(4, left)}px`;
  }
}

// Umrechnung Zeit/Kurs ↔ Pixel für eine gezeichnete Chart-Geometrie (z. B. für Zeichenwerkzeuge).
// Im Index-Modus (Lücken für Nächte/Wochenenden ausgeblendet) wird zwischen den Punkten interpoliert;
// außerhalb der Daten wird mit dem mittleren Punktabstand weitergerechnet.
export function chartScale(g) {
  const { pl, pw, pt, ph, x0, x1, n, pts, min, max } = g;
  const idxMode = g.xMode === 'index' && n > 1;
  const avgDt = n > 1 ? (pts[n - 1].t - pts[0].t) / (n - 1) || 1 : 1;
  const xOfIdx = (fi) => pl + (fi / (n - 1)) * pw;
  function idxOfTime(t) {
    if (t <= pts[0].t) return (t - pts[0].t) / avgDt;
    if (t >= pts[n - 1].t) return n - 1 + (t - pts[n - 1].t) / avgDt;
    let lo = 0;
    let hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid].t <= t) lo = mid;
      else hi = mid;
    }
    const span = pts[hi].t - pts[lo].t;
    return lo + (span > 0 ? (t - pts[lo].t) / span : 0);
  }
  function timeOfIdx(fi) {
    if (fi <= 0) return pts[0].t + fi * avgDt;
    if (fi >= n - 1) return pts[n - 1].t + (fi - (n - 1)) * avgDt;
    const lo = Math.floor(fi);
    return pts[lo].t + (fi - lo) * (pts[lo + 1].t - pts[lo].t);
  }
  return {
    rect: { x: pl, y: pt, w: pw, h: ph },
    xOfT: (t) => (idxMode ? xOfIdx(idxOfTime(t)) : pl + (x1 === x0 ? pw / 2 : ((t - x0) / (x1 - x0)) * pw)),
    tOfX: (x) => (idxMode ? timeOfIdx(((x - pl) / pw) * (n - 1)) : x0 + ((x - pl) / pw) * (x1 - x0)),
    yOfV: (v) => pt + (1 - (v - min) / (max - min)) * ph,
    vOfY: (y) => min + (1 - (y - pt) / ph) * (max - min),
    tMin: idxMode ? pts[0].t : x0,
    tMax: idxMode ? pts[n - 1].t : x1,
    vMin: min,
    vMax: max,
  };
}

function nearestByTime(pts, t) {
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const dd = Math.abs(pts[i].t - t);
    if (dd < bd) { bd = dd; best = i; }
  }
  return best;
}

function dot(ctx, x, y, color, ring) {
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.fillStyle = ring;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

// Aufteilungsbalken (Teil-vom-Ganzen), 28px hoch, mit Legende als Liste.
// parts: [{ name, sub, value, color }]
export function allocationBar(parts, { fmt = (v) => fmtMoney(v) } = {}) {
  const total = parts.reduce((s, p) => s + Math.max(0, p.value), 0) || 1;
  const bar = el('div', { class: 'segbar', role: 'img', 'aria-label': `Aufteilung: ${parts.map((p) => `${p.name} ${fmtPct(p.value / total, { sign: false, decimals: 1 })}`).join(', ')}` });
  for (const p of parts) {
    if (!(p.value > 0)) continue;
    const share = p.value / total;
    const seg = el('div', {
      class: 'seg',
      style: { flexGrow: String(p.value), background: p.color },
      title: `${p.name}: ${fmt(p.value)} (${fmtPct(share, { sign: false, decimals: 1 })})`,
      tabindex: '0',
    });
    if (share >= 0.1) addKids(seg, el('span', { class: `seg-label ${p.dark ? 'on-light' : ''}`, text: fmtPct(share, { sign: false, decimals: 0 }) }));
    addKids(bar, seg);
  }
  const legend = el('ul', { class: 'seg-legend' });
  for (const p of parts) {
    if (!(p.value > 0)) continue;
    addKids(legend, el('li', {},
      el('span', { class: 'swatch', style: { background: p.color } }),
      el('span', { class: 'lg-name' }, el('strong', { text: p.name }), p.sub ? el('span', { class: 'muted', text: ` ${p.sub}` }) : null),
      el('span', { class: 'lg-val num', text: fmt(p.value) }),
      el('span', { class: 'lg-pct num', text: fmtPct(p.value / total, { sign: false, decimals: 1 }) }),
    ));
  }
  return el('div', { class: 'allocation' }, bar, legend);
}

// Ring-Diagramm (Donut) für die Aufteilung: Abschnitte mit 2 px Lücke, Summe in der Mitte.
// Überfahren (Maus) oder Antippen eines Abschnitts bzw. einer Legendenzeile zeigt Name, Betrag und Anteil in der Mitte.
// Gibt { node, update(parts) } zurück – update ändert die vorhandenen Elemente, damit Fokus und Auswahl bleiben.
// parts: [{ name, sub?, value, color }]
const SVG_NS = 'http://www.w3.org/2000/svg';

// Bogenlängen für das Ring-Diagramm: anteilig, aber jeder Abschnitt mindestens minLen lang
// (sehr kleine Anteile bleiben sichtbar; der Platz dafür kommt anteilig von den großen).
export function ringLengths(values, circumference, minLen) {
  const total = values.reduce((s, v) => s + v, 0);
  if (!(total > 0)) return values.map(() => 0);
  let lens = values.map((v) => (v / total) * circumference);
  if (values.length < 2 || minLen * values.length >= circumference) return lens;
  const small = lens.map((l) => l < minLen);
  const extra = lens.reduce((s, l, i) => s + (small[i] ? minLen - l : 0), 0);
  const bigSum = lens.reduce((s, l, i) => s + (small[i] ? 0 : l), 0);
  lens = lens.map((l, i) => (small[i] ? minLen : l - (extra * l) / bigSum));
  return lens;
}
export function allocationRing({ fmt = (v) => fmtMoney(v), label = 'Aufteilung', centerTitle = 'Gesamt', size = 184, thickness = 26 } = {}) {
  const c0 = size / 2;
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('class', 'ring-svg');
  svg.setAttribute('aria-hidden', 'true');
  const grp = document.createElementNS(SVG_NS, 'g');
  grp.setAttribute('transform', `rotate(-90 ${c0} ${c0})`);
  svg.append(grp);
  const cName = el('div', { class: 'ring-name' });
  const cVal = el('div', { class: 'ring-val num' });
  const cPct = el('div', { class: 'ring-pct num' });
  const wrap = el('div', { class: 'ring-wrap', role: 'img', style: { width: `${size}px`, height: `${size}px` } },
    svg, el('div', { class: 'ring-center', style: { inset: `${thickness + 6}px` } }, cName, cVal, cPct));
  const legend = el('ul', { class: 'seg-legend ring-legend' });
  const node = el('div', { class: 'ring-layout' }, wrap, legend);
  let parts = [];
  let total = 0;
  let active = null;
  let pinned = false;
  let keys = '';

  const shareText = (p) => fmtPct(total ? p.value / total : 0, { sign: false, decimals: 1 });
  function show() {
    const p = parts.find((x) => x.name === active);
    if (!p) active = null;
    cName.textContent = p ? p.name : centerTitle;
    cVal.textContent = fmt(p ? p.value : total);
    cPct.textContent = p ? shareText(p) : '';
    node.classList.toggle('has-active', !!p);
    for (const n of node.querySelectorAll('[data-name]')) n.classList.toggle('is-active', n.dataset.name === active);
  }
  const hover = (name) => { if (!pinned) { active = name; show(); } };
  const toggle = (name) => {
    if (pinned && active === name) { pinned = false; active = null; } else { pinned = true; active = name; }
    show();
  };
  const handlers = (name) => ({
    onpointerenter: (e) => { if (e.pointerType === 'mouse') hover(name); },
    onpointerleave: (e) => { if (e.pointerType === 'mouse') hover(null); },
    onclick: () => toggle(name),
  });

  function build() {
    grp.replaceChildren();
    for (const p of parts) {
      const c = document.createElementNS(SVG_NS, 'circle');
      for (const [k, v] of Object.entries({ cx: c0, cy: c0, r, fill: 'none', 'stroke-width': thickness, class: 'ring-seg' })) c.setAttribute(k, String(v));
      c.dataset.name = p.name;
      const h = handlers(p.name);
      c.addEventListener('pointerenter', h.onpointerenter);
      c.addEventListener('pointerleave', h.onpointerleave);
      c.addEventListener('click', h.onclick);
      grp.append(c);
    }
    setKids(legend, ...parts.map((p) => {
      const h = handlers(p.name);
      return el('li', {
        tabindex: '0', dataset: { name: p.name }, ...h,
        onfocus: () => hover(p.name), onblur: () => hover(null),
        onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(p.name); } },
      },
      el('span', { class: 'swatch' }),
      el('span', { class: 'lg-name' }, el('strong', { class: 'lg-title' }), el('span', { class: 'muted lg-sub' })),
      el('span', { class: 'lg-pct num' }));
    }));
  }

  function update(next) {
    parts = (next || []).filter((p) => p.value > 0);
    total = parts.reduce((s, p) => s + p.value, 0);
    const k = parts.map((p) => p.name).join('|');
    if (k !== keys) { keys = k; build(); }
    const gap = parts.length > 1 ? 2 : 0;
    const lens = ringLengths(parts.map((p) => p.value), C, gap + 2);
    let acc = 0;
    const segs = grp.children;
    parts.forEach((p, i) => {
      const len = lens[i];
      const vis = Math.max(0.5, len - gap);
      segs[i].setAttribute('stroke', p.color);
      segs[i].setAttribute('stroke-dasharray', `${vis.toFixed(2)} ${C.toFixed(2)}`);
      segs[i].setAttribute('stroke-dashoffset', String(-(acc + gap / 2)));
      acc += len;
      const li = legend.children[i];
      li.querySelector('.swatch').style.background = p.color;
      li.querySelector('.lg-title').textContent = p.name;
      li.querySelector('.lg-sub').textContent = [p.sub, fmt(p.value)].filter(Boolean).join(' · ');
      li.querySelector('.lg-pct').textContent = shareText(p);
      li.setAttribute('aria-label', `${p.name}: ${fmt(p.value)}, ${shareText(p)}`);
    });
    wrap.setAttribute('aria-label', `${label}: ${parts.map((p) => `${p.name} ${shareText(p)}`).join(', ')}`);
    show();
  }
  return { node, update };
}
