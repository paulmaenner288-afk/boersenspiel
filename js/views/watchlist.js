// Watchlist: beobachtete Werte mit Live-Kursen und ein großer Chart des gewählten Wertes
// mit eigenen Zeichenwerkzeugen (Linien, Trendlinien, Markierungen mit Notiz).

import { el, icon, fmtPrice, setKids, addKids, debounce } from '../util.js';
import { game, prefs, setPrefs, toggleWatch } from '../store.js';
import * as api from '../api.js';
import { info, localSearch, rememberMeta, displaySym, isCrypto } from '../symbols.js';
import { avatar, qNode, infoBtn, emptyState, typeBadge, toast, marketPill, cryptoPill } from '../ui.js';
import { priceChart } from '../pricechart.js';
import { DrawingLayer } from '../drawings.js';

const SUGGEST = ['AAPL', 'NVDA', 'MSFT', 'TSLA', 'SPY', 'QQQ', 'BTC-USD', 'ETH-USD'];
const MAX_WATCH = 50;

export function render(root, { params }) {
  const g = game;
  const fromUrl = params[0] ? decodeURIComponent(params[0]).toUpperCase() : null;
  let sel = [fromUrl, prefs.watchSel, g.watchlist[0]].find((s) => s && g.watchlist.includes(s)) || null;
  let pc = null;
  let layer = null;
  let hoverInfo = null;
  let priceBig = null;

  // ---------- Wert hinzufügen ----------
  const input = el('input', {
    // Kein „Name“ im Hinweistext: Safari hält das Feld sonst für ein Namensfeld und schlägt Kontakte vor.
    class: 'input search-input', type: 'search', placeholder: 'Wert hinzufügen, z. B. Tesla, SPY oder Bitcoin',
    'aria-label': 'Aktie, ETF oder Kryptowährung zur Watchlist hinzufügen', name: 'watchlist-suche', id: 'watchlist-suche',
    autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search',
  });
  const sugg = el('div', { class: 'list add-suggest', hidden: true });
  let searchSeq = 0;
  const runSearch = debounce(async (q) => {
    const my = ++searchSeq;
    const local = localSearch(q);
    showSugg(local);
    if (local.length >= 4 || q.trim().length < 2 || !api.hasFinnhub()) return;
    try {
      const remote = await api.searchSymbols(q);
      if (my !== searchSeq) return;
      const seen = new Set(local.map((r) => r.sym));
      showSugg([...local, ...remote.filter((r) => !seen.has(r.sym))]);
    } catch { /* Fehler zeigt die Statuszeile */ }
  }, 300);
  input.addEventListener('input', () => {
    const q = input.value;
    if (!q.trim()) { sugg.hidden = true; return; }
    runSearch(q);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { input.value = ''; sugg.hidden = true; }
    if (e.key === 'Enter') sugg.querySelector('button')?.click();
  });
  function showSugg(results) {
    const rows = results.slice(0, 6).map((r) => {
      const on = g.watchlist.includes(r.sym);
      return el('button', {
        type: 'button', class: 'row add-row',
        onclick: () => {
          if (r.name) rememberMeta(r.sym, r.name, r.type);
          input.value = '';
          sugg.hidden = true;
          add(r.sym);
        },
      },
      avatar(r.sym, r.type),
      el('div', { class: 'row-main' },
        el('div', { class: 'row-title', text: info(r.sym, r.name, r.type).name }),
        el('div', { class: 'row-sub' }, el('span', { class: 'sym', text: displaySym(r.sym) }), r.type === 'etf' || r.type === 'crypto' ? typeBadge(r.type) : null)),
      el('span', { class: `add-state ${on ? 'on' : ''}`, text: on ? 'Schon dabei' : '+ Hinzufügen' }));
    });
    setKids(sugg, ...(rows.length ? rows : [el('p', { class: 'muted small add-empty', text: 'Nichts gefunden. Probiere das Börsenkürzel, z. B. AAPL.' })]));
    sugg.hidden = false;
  }

  function add(sym) {
    if (!g.watchlist.includes(sym)) {
      if (g.watchlist.length >= MAX_WATCH) {
        toast(`Höchstens ${MAX_WATCH} Werte auf der Watchlist.`, 'error');
        return;
      }
      toggleWatch(sym);
      toast(`${displaySym(sym)} ist jetzt auf deiner Watchlist.`, 'info', 2500);
    }
    select(sym, { scroll: true });
    renderList();
  }

  function removeSel() {
    if (!sel) return;
    const sym = sel;
    const i = g.watchlist.indexOf(sym);
    toggleWatch(sym);
    toast(`${displaySym(sym)} wurde von der Watchlist entfernt. Deine Zeichnungen bleiben gespeichert.`, 'info', 3500);
    select(g.watchlist[Math.min(i, g.watchlist.length - 1)] || null);
    renderList();
  }

  // ---------- Liste ----------
  const listBox = el('div', { class: 'list watch-list' });
  function renderList() {
    if (!g.watchlist.length) {
      setKids(listBox, emptyState('Deine Watchlist ist leer', 'Füge oben einen Wert hinzu oder tippe auf einer Detailseite auf den Stern.',
        el('div', { class: 'chips chips-small' }, SUGGEST.map((s) => el('button', { type: 'button', class: 'chip', onclick: () => add(s) }, `+ ${displaySym(s)}`)))));
      return;
    }
    setKids(listBox, ...g.watchlist.map((sym) => {
      const m = info(sym);
      return el('button', {
        type: 'button', class: `row watch-row ${sym === sel ? 'is-selected' : ''}`, 'aria-pressed': String(sym === sel), dataset: { watch: sym },
        onclick: () => select(sym, { scroll: true }),
      },
      avatar(sym, m.type),
      el('div', { class: 'row-main' },
        el('div', { class: 'row-title', text: m.name }),
        el('div', { class: 'row-sub' }, el('span', { class: 'sym', text: displaySym(sym) }), m.type === 'etf' || m.type === 'crypto' ? typeBadge(m.type) : null, drawCount(sym))),
      el('div', { class: 'row-end' },
        qNode('div', sym, 'price', { class: 'price num' }),
        qNode('div', sym, 'chg'),
        qNode('div', sym, 'stamp', { class: 'stamp' })));
    }));
  }
  function drawCount(sym) {
    const n = g.drawings?.[sym]?.length || 0;
    return n ? el('span', { class: 'draw-count', title: `${n} Zeichnung${n === 1 ? '' : 'en'}`, text: `✎ ${n}` }) : null;
  }

  // ---------- Chart des gewählten Wertes ----------
  const pane = el('div', { class: 'watch-pane' });
  function renderPane() {
    layer?.destroy();
    pc?.destroy();
    layer = null;
    pc = null;
    if (!sel) {
      setKids(pane, el('section', { class: 'card' },
        el('h2', { class: 'card-title', text: 'So funktioniert die Watchlist' }),
        el('p', { class: 'muted', text: g.watchlist.length
          ? 'Wähle einen Wert aus der Liste, um seinen Chart zu sehen und darin zu zeichnen.'
          : 'Füge Werte hinzu, die du beobachten willst. Hier siehst du dann den großen Chart des gewählten Wertes und kannst darin Linien, Trendlinien und Markierungen mit Notizen setzen – mit Maus oder Finger.' })));
      return;
    }
    const sym = sel;
    const m = info(sym);
    const crypto = isCrypto(sym);
    priceBig = qNode('div', sym, 'price', { class: 'price-big num' });
    hoverInfo = el('div', { class: 'hover-info', text: '\u00a0' });
    const hoverSlot = el('div', { class: 'hover-slot' }, qNode('div', sym, 'chgabs'), hoverInfo);
    layer = new DrawingLayer(sym);
    // Zähler „✎ 3“ in der Liste aktuell halten
    layer.onChange = () => {
      const row = [...listBox.querySelectorAll('.watch-row')].find((r) => r.dataset.watch === sym);
      const sub = row?.querySelector('.row-sub');
      if (!sub) return;
      sub.querySelector('.draw-count')?.remove();
      const n = drawCount(sym);
      if (n) sub.append(n);
    };
    pc = priceChart(sym, {
      name: m.name, crypto, height: 360,
      toolbar: layer.toolbar,
      below: layer.panel,
      onDraw: (geom) => layer?.render(geom),
      onHover: (p, whenText) => {
        if (!p) { hoverSlot.classList.remove('is-hover'); priceBig.classList.remove('is-hover'); return; }
        priceBig.classList.add('is-hover');
        hoverSlot.classList.add('is-hover');
        hoverInfo.textContent = `${fmtPrice(p.v)} ${whenText(p.t)}`;
      },
    });
    layer.attach(pc.chart);
    const head = el('section', { class: 'watch-head', dataset: { watch: sym } },
      el('div', { class: 'stock-title' },
        avatar(sym, m.type),
        el('div', { class: 'stock-name' },
          el('h2', { class: 'watch-name', text: m.name }),
          el('div', { class: 'row-sub' }, el('span', { class: 'sym', text: displaySym(sym) }), m.type === 'etf' || m.type === 'crypto' ? typeBadge(m.type) : null)),
        el('button', { class: 'icon-btn watch-btn on', type: 'button', 'aria-pressed': 'true', 'aria-label': `${displaySym(sym)} von der Watchlist entfernen`, title: 'Von der Watchlist entfernen', onclick: removeSel }, icon('star', { size: 22 }))),
      el('div', { class: 'watch-price' }, priceBig, hoverSlot),
      el('div', { class: 'watch-meta' },
        qNode('span', sym, 'stamp', { class: 'stamp' }),
        crypto ? cryptoPill() : marketPill(),
        el('a', { class: 'btn btn-secondary btn-small', href: `#/aktie/${encodeURIComponent(sym)}` }, 'Kaufen & Details', icon('chevron', { size: 16 }))),
    );
    setKids(pane, head, pc.card);
    api.fetchQuote(sym, { priority: 60 }).catch(() => {});
    pc.load();
  }

  function select(sym, { scroll = false } = {}) {
    if (sym === sel && pc) return;
    sel = sym;
    if (sym) setPrefs({ watchSel: sym }, { silent: true });
    history.replaceState(null, '', sym ? `#/watchlist/${encodeURIComponent(sym)}` : '#/watchlist');
    listBox.querySelectorAll('.watch-row').forEach((r) => {
      const on = r.dataset.watch === sym;
      r.classList.toggle('is-selected', on);
      r.setAttribute('aria-pressed', String(on));
    });
    renderPane();
    // Auf schmalen Bildschirmen steht der Chart unter der Liste
    if (scroll && sym && matchMedia('(max-width: 899px)').matches) pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  addKids(root,
    el('div', { class: 'page-head' }, el('h1', { class: 'page-title with-info' }, 'Watchlist', infoBtn('watchlist'))),
    el('div', { class: 'watch-grid' },
      el('div', { class: 'watch-side' }, el('div', { class: 'add-box search-bar' }, icon('search', { size: 20, cls: 'search-icon' }), input), sugg, listBox),
      pane),
  );
  renderList();
  renderPane();

  return {
    // Werte der Watchlist regelmäßig abfragen (auch die, die gerade nicht im Bild sind)
    wants: () => g.watchlist.slice(0, MAX_WATCH),
    keepOnGame: true,
    onQuotes: (syms) => {
      if (sel && syms.includes(sel)) pc?.redraw();
    },
    destroy: () => { layer?.destroy(); pc?.destroy(); },
  };
}
