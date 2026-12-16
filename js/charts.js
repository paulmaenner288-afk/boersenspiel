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
    markers: [{ t, v, shape: 'up'|'down'|'plus', color: '--var', title, lines: [string] }] (optional, z. B. Käufe/Verkäufe),
    refLines: [{ v, label, short, color: '--var' }] (optional, z. B. Ø-Kaufkurs; weit entfernt → Hinweis am Rand),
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
    // Finger: Waagerechtes Ziehen bewegt nur das Fadenkreuz (die Seite scrollt dabei nicht mit),
    // senkrechtes Ziehen scrollt die Seite wie gewohnt.
    let touch = null;
    c.addEventListener('touchstart', (e) => {
      const p = e.touches[0];
      touch = e.touches.length === 1 && p ? { x: p.clientX, y: p.clientY, mode: null } : null;
    }, { passive: true });
    c.addEventListener('touchmove', (e) => {
      const p = e.touches[0];
      if (!touch || !p) return;
      if (!touch.mode) {
        const dx = Math.abs(p.clientX - touch.x);
        const dy = Math.abs(p.clientY - touch.y);
        if (dx < 5 && dy < 5) return;
        touch.mode = dx >= dy ? 'scrub' : 'scroll';
        if (touch.mode === 'scroll') this.setHover(null);
      }
      if (touch.mode === 'scrub' && e.cancelable) e.preventDefault();
    }, { passive: false });
    const endTouch = () => { touch = null; };
    c.addEventListener('touchend', endTouch, { passive: true });
    c.addEventListener('touchcancel', endTouch, { passive: true });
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

    const pts0 = d.series[0].points;
    const n = pts0.length;
    // Markierungen (z. B. Käufe) nur im sichtbaren Zeitraum
    const avgDt = n > 1 ? (pts0[n - 1].t - pts0[0].t) / (n - 1) : 0;
    const tLo = d.xMode === 'index' ? pts0[0].t : (d.xDomain ? d.xDomain[0] : pts0[0].t);
    const tHi = d.xMode === 'index' ? pts0[n - 1].t + avgDt : (d.xDomain ? d.xDomain[1] : pts0[n - 1].t);
    const marks = (d.markers || []).filter((m) => Number.isFinite(m.v) && m.t >= tLo && m.t <= tHi);

    // Wertebereich
    let min = Infinity;
    let max = -Infinity;
    for (const s of d.series) for (const p of s.points) { if (p.v < min) min = p.v; if (p.v > max) max = p.v; }
    for (const m of marks) { if (m.v < min) min = m.v; if (m.v > max) max = m.v; }
    if (d.baseline && Number.isFinite(d.baseline.v)) { min = Math.min(min, d.baseline.v); max = Math.max(max, d.baseline.v); }
    // Referenzlinien in der Nähe mit anzeigen, weit entfernte nur als Hinweis am Rand
    const dataSpan = Math.max(max - min, Math.abs(max) * 0.002, 1e-9);
    const refs = (d.refLines || []).filter((r) => Number.isFinite(r.v) && r.v > 0);
    for (const r of refs) {
      if (r.v >= min - dataSpan * 0.4 && r.v <= max + dataSpan * 0.4) { min = Math.min(min, r.v); max = Math.max(max, r.v); }
    }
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
    const x0 = d.xDomain ? d.xDomain[0] : pts0[0].t;
    const x1 = d.xDomain ? d.xDomain[1] : pts0[n - 1].t;
    const xOf = (p, i) => (d.xMode === 'index'
      ? pl + (n <= 1 ? pw / 2 : (i / (n - 1)) * pw)
      : pl + (x1 === x0 ? pw / 2 : ((p.t - x0) / (x1 - x0)) * pw));
    const yOf = (v) => pt + (1 - (v - min) / (max - min)) * ph;
    // Zeit → x (im Index-Modus zwischen den Punkten interpoliert)
    const xOfT = (t) => {
      if (d.xMode !== 'index') return xOf({ t }, 0);
      if (n <= 1) return pl + pw / 2;
      if (t <= pts0[0].t) return pl;
      if (t >= pts0[n - 1].t) return pl + pw;
      let lo = 0;
      let hi = n - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (pts0[mid].t <= t) lo = mid;
        else hi = mid;
      }
      const span = pts0[hi].t - pts0[lo].t;
      return pl + ((lo + (span > 0 ? (t - pts0[lo].t) / span : 0)) / (n - 1)) * pw;
    };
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

    // Referenzlinien (z. B. Ø-Kaufkurs, Liquidationskurs). Beschriftungen dürfen sich nicht überdecken:
    // erst über der Linie versuchen, dann darunter, sonst rechts neben die störende Beschriftung rücken.
    const boxes = [];
    const place = (text, ys) => {
      const w = ctx.measureText(text).width + 10;
      let x = pl + 4;
      for (let tries = 0; tries < 6; tries++) {
        for (const y of ys) {
          if (y < pt - 2 || y + 16 > pt + ph + 2) continue;
          const hit = boxes.find((b) => x < b.x + b.w + 4 && b.x < x + w + 4 && y < b.y + 16 && b.y < y + 16);
          if (!hit) { boxes.push({ x, y, w }); return { x, y }; }
        }
        const blockers = boxes.filter((b) => ys.some((y) => y < b.y + 16 && b.y < y + 16));
        x = Math.max(x, ...blockers.map((b) => b.x + b.w + 6));
        if (x + w > pl + pw) break;
      }
      const y = ys.find((v) => v >= pt - 2 && v + 16 <= pt + ph + 2) ?? ys[0];
      boxes.push({ x: pl + 4, y, w });
      return { x: pl + 4, y };
    };
    for (const r of refs) {
      const color = r.color?.startsWith('--') ? cssVar(this.wrap, r.color, '#7a5af8') : r.color || '#7a5af8';
      const inside = r.v >= min && r.v <= max;
      ctx.save();
      ctx.font = '600 11px -apple-system, BlinkMacSystemFont, system-ui, sans-serif';
      if (inside) {
        const y = Math.round(yOf(r.v)) + 0.5;
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(pl, y);
        ctx.lineTo(pl + pw, y);
        ctx.stroke();
        if (r.label) {
          const at = place(r.label, y < pt + 16 ? [y + 3, y - 17] : [y - 17, y + 3]);
          pill(ctx, r.label, at.x, at.y, color, col.surface);
        }
      } else if (r.short || r.label) {
        const above = r.v > max;
        const text = `${above ? '▲' : '▼'} ${r.short || r.label}`;
        const at = place(text, above ? [pt + 1, pt + 19] : [pt + ph - 17, pt + ph - 35]);
        pill(ctx, text, at.x, at.y, color, col.surface);
      }
      ctx.restore();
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

    // Käufe/Verkäufe: Punkt am Kurs + Dreieck (▲ grün = Kauf, ▼ rot = Verkauf)
    const mx = marks.map((m) => ({ m, x: xOfT(m.t), y: yOf(m.v) }));
    for (const { m, x, y } of mx) {
      const color = m.color?.startsWith('--') ? cssVar(this.wrap, m.color, '#138a36') : m.color || '#138a36';
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = col.surface;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (m.shape === 'plus') {
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(x - 3.5, y); ctx.lineTo(x + 3.5, y);
        ctx.moveTo(x, y - 3.5); ctx.lineTo(x, y + 3.5);
        ctx.stroke();
      } else {
        const dn = m.shape === 'down';
        const tip = dn ? y - 6 : y + 6;
        const base = dn ? y - 16 : y + 16;
        ctx.moveTo(x, tip);
        ctx.lineTo(x - 6, base);
        ctx.lineTo(x + 6, base);
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fill();
      }
      ctx.restore();
    }
    this.marksX = mx;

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
      // Markierungen in der Nähe des Fadenkreuzes (±12 px) im Tooltip zeigen
      const near = mx.filter((q) => Math.abs(q.x - x) <= 12).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
      this.renderTip(rows, pts0[i], x, w, near.map((q) => q.m));
    } else {
      this.tip.hidden = true;
      this.tipSide = null;
      this.tipW = 0;
      this.tip.style.minWidth = '';
    }
    this.opts.onDraw?.(this.geom);
  }

  renderTip(rows, p0, x, w, marks = []) {
    const d = this.data;
    const fmtV = d.fmtValue || ((v) => fmtMoney(v));
    setKids(this.tip);
    for (const m of marks.slice(0, 3)) {
      addKids(this.tip, el('div', { class: 'tip-mark' },
        el('div', { class: 'tip-mark-title' }, el('span', { class: `tip-mark-dot shape-${m.shape || 'up'}`, style: { background: m.color?.startsWith('--') ? `var(${m.color})` : m.color } }), el('strong', { text: m.title || '' })),
        ...(m.lines || []).map((l) => el('div', { class: 'tip-mark-line', text: l }))));
    }
    if (marks.length > 3) addKids(this.tip, el('div', { class: 'tip-extra', text: `+ ${marks.length - 3} weitere` }));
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
    // Breite merken, solange das Fadenkreuz aktiv ist: Der Kasten wird nur breiter, nie schmaler –
    // so springt er beim Hin- und Herschieben nicht hin und her.
    const tw = Math.max(this.tip.offsetWidth, this.tipW || 0);
    this.tipW = tw;
    this.tip.style.minWidth = `${tw}px`;
    // Seite nur wechseln, wenn es rechts wirklich nicht mehr passt, und erst deutlich weiter links
    // zurück (Puffer von 48 px) – sonst flackert der Kasten an der Grenze von einer Seite zur anderen.
    let side = this.tipSide || 'right';
    if (side === 'right' && x + 12 + tw > w - 4) side = 'left';
    else if (side === 'left' && x + 12 + tw <= w - 52) side = 'right';
    this.tipSide = side;
    const left = side === 'right' ? x + 12 : x - tw - 12;
    this.tip.style.transform = `translateX(${Math.round(Math.max(4, Math.min(w - tw - 4, left)))}px)`;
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

// Beschriftung mit Hintergrund (für Referenzlinien)
function pill(ctx, text, x, y, color, surface) {
  const w = ctx.measureText(text).width + 10;
  ctx.setLineDash([]);
  ctx.fillStyle = surface;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, 16, 5);
  else ctx.rect(x, y, w, 16);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 5, y + 8.5);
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

// ---------------- Ring in zwei Ebenen (Sunburst) ----------------
// Innen die Kategorien (Aktien, ETFs, Krypto, Hebel & Short, Bargeld), außen jede Kategorie aufgeteilt
// nach einzelnen Positionen. Überfahren bzw. Antippen eines Abschnitts oder einer Legendenzeile zeigt
// Name, Betrag und Anteil in der Mitte; erneutes Antippen löst die Auswahl.
// groups: [{ id, name, color, children: [{ id, name, sub, value, color? }] }] – Wert der Gruppe = Summe der Kinder.

// Pfad eines Ringabschnitts (Winkel im Bogenmaß, 0 = oben, im Uhrzeigersinn)
export function arcPath(cx, cy, r0, r1, a0, a1) {
  const f = (v) => +v.toFixed(2);
  if (a1 - a0 >= 2 * Math.PI - 1e-6) {
    return `M${f(cx - r1)} ${f(cy)}a${f(r1)} ${f(r1)} 0 1 0 ${f(2 * r1)} 0a${f(r1)} ${f(r1)} 0 1 0 ${f(-2 * r1)} 0Z`
      + `M${f(cx - r0)} ${f(cy)}a${f(r0)} ${f(r0)} 0 1 1 ${f(2 * r0)} 0a${f(r0)} ${f(r0)} 0 1 1 ${f(-2 * r0)} 0Z`;
  }
  const p = (r, a) => `${f(cx + r * Math.sin(a))} ${f(cy - r * Math.cos(a))}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)}A${f(r1)} ${f(r1)} 0 ${large} 1 ${p(r1, a1)}L${p(r0, a1)}A${f(r0)} ${f(r0)} 0 ${large} 0 ${p(r0, a0)}Z`;
}

// Winkel für Gruppen und Kinder: anteilig, sehr kleine Anteile bleiben sichtbar.
export function sunburstLayout(groups, { minIn = 0.07, minOut = 0.05 } = {}) {
  const gs = groups.map((g) => ({ ...g, value: g.children.reduce((s, c) => s + c.value, 0) })).filter((g) => g.value > 0);
  const total = gs.reduce((s, g) => s + g.value, 0);
  const spans = ringLengths(gs.map((g) => g.value), 2 * Math.PI, minIn);
  let a = 0;
  return {
    total,
    groups: gs.map((g, i) => {
      const a0 = a;
      const a1 = a + spans[i];
      a = a1;
      const cs = ringLengths(g.children.map((c) => c.value), a1 - a0, Math.min(minOut, (a1 - a0) / Math.max(1, g.children.length)));
      let b = a0;
      return {
        ...g, a0, a1,
        children: g.children.map((c, j) => {
          const c0 = b;
          b += cs[j];
          return { ...c, a0: c0, a1: b };
        }),
      };
    }),
  };
}

export function sunburst({ fmt = (v) => fmtMoney(v), label = 'Aufteilung', centerTitle = 'Gesamt', size = 224, inner = 26, outer = 17, ringGap = 3, legendChildren = true } = {}) {
  const c0 = size / 2;
  const rO1 = size / 2 - 1;
  const rO0 = rO1 - outer;
  const rI1 = rO0 - ringGap;
  const rI0 = rI1 - inner;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('class', 'ring-svg');
  svg.setAttribute('aria-hidden', 'true');
  const gIn = document.createElementNS(SVG_NS, 'g');
  const gOut = document.createElementNS(SVG_NS, 'g');
  svg.append(gIn, gOut);
  const cName = el('div', { class: 'ring-name' });
  const cVal = el('div', { class: 'ring-val num' });
  const cPct = el('div', { class: 'ring-pct num' });
  const cSub = el('div', { class: 'ring-sub' });
  const inset = Math.round(size / 2 - rI0 + 6);
  const wrap = el('div', { class: 'ring-wrap', role: 'img', style: { width: `${size}px`, height: `${size}px` } },
    svg, el('div', { class: 'ring-center', style: { inset: `${inset}px` } }, cName, cVal, cPct, cSub));
  const legend = el('ul', { class: 'sb-legend' });
  const node = el('div', { class: 'ring-layout sunburst' }, wrap, legend);
  let lay = { total: 0, groups: [] };
  let active = null; // id einer Gruppe oder eines Kindes
  let pinned = false;
  let keys = '';
  const pct = (v) => fmtPct(lay.total ? v / lay.total : 0, { sign: false, decimals: 1 });

  function find(id) {
    for (const g of lay.groups) {
      if (g.id === id) return { g, c: null };
      const c = g.children.find((x) => x.id === id);
      if (c) return { g, c };
    }
    return null;
  }
  function show() {
    const hit = active ? find(active) : null;
    if (!hit) active = null;
    const item = hit ? hit.c || hit.g : null;
    cName.textContent = item ? item.name : centerTitle;
    cVal.textContent = fmt(item ? item.value : lay.total);
    cPct.textContent = item ? pct(item.value) : '';
    cSub.textContent = hit?.c && hit.g.children.length > 1 ? `${fmtPct(hit.c.value / hit.g.value, { sign: false, decimals: 0 })} von ${hit.g.name}` : '';
    node.classList.toggle('has-active', !!hit);
    for (const n of node.querySelectorAll('[data-id]')) {
      const id = n.dataset.id;
      const on = !!hit && (id === active || (hit.c ? id === hit.g.id : n.dataset.group === hit.g.id));
      n.classList.toggle('is-active', on);
    }
  }
  const hover = (id) => { if (!pinned) { active = id; show(); } };
  const toggle = (id) => {
    if (pinned && active === id) { pinned = false; active = null; } else { pinned = true; active = id; }
    show();
  };
  function bind(n, id) {
    n.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover(id); });
    n.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hover(null); });
    n.addEventListener('click', () => toggle(id));
  }
  function seg(group, id, gid) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('class', 'ring-seg');
    p.dataset.id = id;
    if (gid) p.dataset.group = gid;
    bind(p, id);
    group.append(p);
    return p;
  }
  function legendRow(item, cls, gid) {
    const li = el('li', {
      class: cls, tabindex: '0', dataset: gid ? { id: item.id, group: gid } : { id: item.id },
      onfocus: () => hover(item.id), onblur: () => hover(null),
      onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(item.id); } },
    },
    el('span', { class: 'swatch' }),
    el('span', { class: 'lg-name' }, el('strong', { class: 'lg-title' }), el('span', { class: 'muted lg-sub' })),
    el('span', { class: 'lg-val num' }),
    el('span', { class: 'lg-pct num' }));
    bind(li, item.id);
    return li;
  }
  function build() {
    gIn.replaceChildren();
    gOut.replaceChildren();
    const rows = [];
    for (const g of lay.groups) {
      seg(gIn, g.id);
      for (const c of g.children) seg(gOut, c.id, g.id);
      rows.push(legendRow(g, 'sb-group'));
      if (legendChildren && (g.children.length > 1 || g.children[0]?.name !== g.name)) for (const c of g.children) rows.push(legendRow(c, 'sb-child', g.id));
    }
    setKids(legend, ...rows);
  }
  const colorOf = (g, c, j) => c.color || (j === 0 ? g.color : `color-mix(in oklab, ${g.color} ${TINTS[j % TINTS.length]}%, white)`);
  function update(groups) {
    lay = sunburstLayout((groups || []).map((g) => ({ ...g, children: (g.children || []).filter((c) => c.value > 0) })));
    const k = lay.groups.map((g) => `${g.id}:${g.children.map((c) => c.id).join(',')}`).join('|');
    if (k !== keys) { keys = k; build(); }
    const gapIn = lay.groups.length > 1 ? 2.5 / rI1 : 0;
    const segsIn = gIn.children;
    const segsOut = gOut.children;
    let oi = 0;
    lay.groups.forEach((g, i) => {
      const p = segsIn[i];
      const a0 = g.a0 + gapIn / 2;
      const a1 = Math.max(a0 + 0.004, g.a1 - gapIn / 2);
      p.setAttribute('d', arcPath(c0, c0, rI0, rI1, a0, a1));
      p.style.fill = g.color;
      const gapOut = lay.groups.length + g.children.length > 2 ? 2 / rO1 : 0;
      g.children.forEach((c, j) => {
        const q = segsOut[oi++];
        const b0 = c.a0 + gapOut / 2;
        const b1 = Math.max(b0 + 0.004, c.a1 - gapOut / 2);
        q.setAttribute('d', arcPath(c0, c0, rO0, rO1, b0, b1));
        q.style.fill = colorOf(g, c, j);
      });
    });
    for (const li of legend.children) {
      const hit = find(li.dataset.id);
      if (!hit) continue;
      const item = hit.c || hit.g;
      const j = hit.c ? hit.g.children.indexOf(hit.c) : -1;
      li.querySelector('.swatch').style.background = hit.c ? colorOf(hit.g, hit.c, j) : hit.g.color;
      li.querySelector('.lg-title').textContent = item.name;
      li.querySelector('.lg-sub').textContent = item.sub || '';
      li.querySelector('.lg-val').textContent = fmt(item.value);
      li.querySelector('.lg-pct').textContent = pct(item.value);
      li.setAttribute('aria-label', `${item.name}: ${fmt(item.value)}, ${pct(item.value)}`);
    }
    wrap.setAttribute('aria-label', `${label}: ${lay.groups.map((g) => `${g.name} ${pct(g.value)}${g.children.length > 1 ? ` (${g.children.map((c) => `${c.name} ${pct(c.value)}`).join(', ')})` : ''}`).join('; ')}`);
    show();
  }
  return { node, update };
}
// Abstufungen der Kategoriefarbe für die einzelnen Positionen (abwechselnd kräftig/hell)
const TINTS = [100, 64, 84, 48, 92, 56, 76, 40];
// Farbe einer Position innerhalb ihrer Kategorie (Stufe 0 = volle Kategoriefarbe)
export function tint(color, slot) {
  const pct = TINTS[((slot % TINTS.length) + TINTS.length) % TINTS.length];
  return pct === 100 ? color : `color-mix(in oklab, ${color} ${pct}%, white)`;
}
export const TINT_COUNT = TINTS.length;
