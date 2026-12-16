// Lexikon-Seite: Suche oben, Kategorien als Kacheln, A–Z-Leiste und kompakte Karten.
// Ein Klick öffnet die Erklärung – auf iPad quer und Mac rechts neben der Liste,
// auf schmalen Bildschirmen als Fenster. „Siehe auch“ springt zu verwandten Begriffen.

import { el, icon, setKids, debounce } from '../util.js';
import { LEXICON, CATEGORIES, LEX_BY_ID, searchLexicon, entryBody, catTitle, fold } from '../lexicon.js';
import { emptyState, openSheet } from '../ui.js';

const WIDE = '(min-width: 900px)';
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];
// Farbton je Kategorie (Kacheln, Punkte, Markierungen)
const CAT_HUE = {
  grundlagen: 214, orders: 199, etfs: 24, sparen: 152, steuern: 0, krypto: 42, hebel: 276,
  risiko: 350, kennzahlen: 188, unternehmen: 230, anleihen: 96, wirtschaft: 320, chart: 258,
};

const sortKey = (e) => fold(e.title);
export const letterOf = (e) => {
  const c = sortKey(e).charAt(0).toUpperCase();
  return c >= 'A' && c <= 'Z' ? c : '#';
};
export const SORTED = LEXICON.slice().sort((a, b) => sortKey(a).localeCompare(sortKey(b), 'de'));
const COUNT = Object.fromEntries(CATEGORIES.map((c) => [c.id, LEXICON.filter((e) => e.cat === c.id).length]));

// Begriff des Tages: jeden Tag ein anderer, für alle gleich
export function termOfDay(d = new Date()) {
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return SORTED[(day * 7919) % SORTED.length];
}

function hueStyle(node, cat) {
  node.style.setProperty('--h', String(CAT_HUE[cat] ?? 214));
  return node;
}

export function render(root, { params }) {
  const startId = params[0] ? decodeURIComponent(params[0]).toLowerCase() : null;
  const wideMq = window.matchMedia(WIDE);
  let wide = wideMq.matches;
  let query = '';
  let cat = null;       // Kategorie-Filter
  let letter = null;    // A–Z-Filter
  let current = null;   // geöffneter Eintrag
  let shown = [];       // aktuell gelistete Einträge (für Vor/Zurück)
  const back = [];      // Verlauf innerhalb der Erklärung („Siehe auch“)
  let sheet = null;

  const input = el('input', {
    class: 'input search-input', type: 'search', placeholder: `${LEXICON.length} Begriffe durchsuchen …`,
    'aria-label': 'Im Lexikon suchen', name: 'lexikon-suche', id: 'lexikon-suche',
    autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search',
  });
  const tiles = el('div', { class: 'lex-tiles', role: 'list' });
  const catBar = el('div', { class: 'lex-catbar', role: 'group', 'aria-label': 'Kategorie' });
  const azBar = el('div', { class: 'lex-az', role: 'group', 'aria-label': 'Anfangsbuchstabe' });
  const info = el('div', { class: 'lex-info', 'aria-live': 'polite' });
  const list = el('div', { class: 'lex-cards', role: 'list' });
  const pane = el('aside', { class: 'lex-pane', 'aria-label': 'Erklärung' });

  let alive = true;
  function setUrl(id) {
    // nur solange das Lexikon angezeigt wird (beim Verlassen nicht die neue Adresse überschreiben)
    if (!alive || !location.hash.startsWith('#/lexikon')) return;
    const want = id ? `#/lexikon/${id}` : '#/lexikon';
    if (location.hash !== want) history.replaceState(null, '', want);
  }

  // ---------- Liste ----------
  function currentList() {
    const q = query.trim();
    if (q) return searchLexicon(q);
    return SORTED.filter((e) => (!cat || e.cat === cat) && (!letter || letterOf(e) === letter));
  }

  function card(e, { showCat }) {
    const active = current === e.id;
    return hueStyle(el('button', {
      class: `lex-card${active ? ' is-active' : ''}`, type: 'button', role: 'listitem', dataset: { id: e.id },
      'aria-current': active ? 'true' : null,
      onclick: () => open(e.id, { fromList: true }),
    },
      el('span', { class: 'lex-card-head' },
        el('span', { class: 'lex-card-title', text: e.title }),
        showCat ? el('span', { class: 'lex-tag', text: catTitle(e.cat) }) : null),
      el('span', { class: 'lex-card-text', text: e.easy[0] })), e.cat);
  }

  function renderTiles() {
    setKids(tiles, ...CATEGORIES.map((c) => hueStyle(el('button', {
      class: 'lex-tile', type: 'button', role: 'listitem',
      onclick: () => { cat = c.id; letter = null; refresh(); focusList(); },
    },
      el('span', { class: 'lex-tile-dot', 'aria-hidden': 'true' }),
      el('span', { class: 'lex-tile-title', text: c.title }),
      el('span', { class: 'lex-tile-desc', text: c.desc }),
      el('span', { class: 'lex-tile-n', text: `${COUNT[c.id]} Begriffe` })), c.id)));
  }

  function renderCatBar() {
    setKids(catBar,
      el('button', {
        class: 'chip lex-chip-home', type: 'button', 'aria-pressed': String(!cat),
        onclick: () => { cat = null; letter = null; query = ''; input.value = ''; refresh(); },
      }, icon('back', { size: 16 }), 'Alle Kategorien'),
      ...CATEGORIES.map((c) => hueStyle(el('button', {
        class: 'chip lex-chip', type: 'button', 'aria-pressed': String(cat === c.id),
        onclick: () => { cat = cat === c.id ? null : c.id; letter = null; query = ''; input.value = ''; refresh(); focusList(); },
      }, el('span', { class: 'lex-chip-dot', 'aria-hidden': 'true' }), c.title), c.id)));
    // gewählte Kategorie in der Leiste sichtbar machen (nur waagerecht, die Seite springt nicht)
    const on = catBar.querySelector('.lex-chip[aria-pressed="true"]');
    requestAnimationFrame(() => {
      if (on && catBar.scrollWidth > catBar.clientWidth) catBar.scrollLeft = Math.max(0, on.offsetLeft - (catBar.clientWidth - on.offsetWidth) / 2);
      else if (!on) catBar.scrollLeft = 0;
    });
  }

  function renderAz() {
    const pool = SORTED.filter((e) => !cat || e.cat === cat);
    const has = new Set(pool.map(letterOf));
    setKids(azBar, ...LETTERS.map((L) => el('button', {
      class: 'lex-az-btn', type: 'button', disabled: !has.has(L) || null,
      'aria-pressed': String(letter === L), 'aria-label': L === '#' ? 'Zahlen und Zeichen' : `Buchstabe ${L}`,
      onclick: () => { letter = letter === L ? null : L; query = ''; input.value = ''; refresh(); focusList(); },
    }, L)));
  }

  function refresh() {
    const q = query.trim();
    const overview = !q && !cat && !letter;
    root.classList.toggle('lex-overview', overview);
    shown = currentList();
    renderCatBar();
    renderAz();
    list.scrollTop = 0;
    if (overview) {
      setKids(info, el('span', { class: 'lex-info-main', text: `${LEXICON.length} Begriffe in ${CATEGORIES.length} Kategorien` }),
        el('span', { class: 'muted lex-info-sub', text: 'Wähle eine Kategorie, einen Buchstaben oder such direkt.' }));
      setKids(list);
      list.hidden = true;
      tiles.hidden = false;
      return;
    }
    tiles.hidden = true;
    list.hidden = false;
    const parts = [];
    if (q) parts.push(shown.length === 1 ? `1 Treffer für „${q}“` : `${shown.length} Treffer für „${q}“`);
    else {
      if (cat) parts.push(catTitle(cat));
      if (letter) parts.push(letter === '#' ? 'Zahlen' : `Buchstabe ${letter}`);
      parts.push(shown.length === 1 ? '1 Begriff' : `${shown.length} Begriffe`);
    }
    setKids(info, el('span', { class: 'lex-info-main', text: parts.join(' · ') }),
      (cat || letter) && !q ? el('button', { class: 'link lex-reset', type: 'button', onclick: () => { cat = null; letter = null; refresh(); } }, 'Filter aufheben') : null);
    if (!shown.length) {
      setKids(list, emptyState('Nichts gefunden', `Zu „${q}“ gibt es keinen Eintrag. Versuch ein anderes Wort, z. B. „Dividende“, „Steuer“ oder „Bitcoin“.`));
      return;
    }
    setKids(list, ...shown.map((e) => card(e, { showCat: !!q || !cat })));
  }

  // Nach einem Filterwechsel: auf schmalen Bildschirmen zur Liste scrollen
  function focusList() {
    if (wide) return;
    requestAnimationFrame(() => {
      const top = info.getBoundingClientRect().top;
      if (top < 70 || top > window.innerHeight * 0.6) info.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }

  function markActive() {
    for (const n of list.querySelectorAll('.lex-card')) {
      const on = n.dataset.id === current;
      n.classList.toggle('is-active', on);
      if (on) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current');
    }
  }

  // ---------- Erklärung ----------
  function detail(e, { inSheet }) {
    const idx = shown.findIndex((x) => x.id === e.id);
    const prev = idx > 0 ? shown[idx - 1] : null;
    const next = idx >= 0 && idx < shown.length - 1 ? shown[idx + 1] : null;
    const lastBack = back[back.length - 1];
    const nav = el('div', { class: 'lex-nav' },
      el('button', {
        class: 'btn btn-secondary btn-small', type: 'button', disabled: !prev || null,
        'aria-label': prev ? `Vorheriger Begriff: ${prev.title}` : 'Kein vorheriger Begriff',
        onclick: () => prev && open(prev.id, { fromList: true }),
      }, icon('chevron', { size: 16, cls: 'flip' }), 'Vorheriger'),
      el('span', { class: 'muted small lex-pos', text: `${idx + 1} von ${shown.length}` }),
      el('button', {
        class: 'btn btn-secondary btn-small', type: 'button', disabled: !next || null,
        'aria-label': next ? `Nächster Begriff: ${next.title}` : 'Kein nächster Begriff',
        onclick: () => next && open(next.id, { fromList: true }),
      }, 'Nächster', icon('chevron', { size: 16 })));
    return el('article', { class: 'lex-detail' },
      hueStyle(el('div', { class: 'lex-detail-meta' },
        el('button', {
          class: 'lex-tag lex-tag-btn', type: 'button', title: `Alle Begriffe in „${catTitle(e.cat)}“ zeigen`,
          onclick: () => {
            cat = e.cat; letter = null; query = ''; input.value = '';
            refresh(); markActive();
            if (inSheet) sheet?.close();
            focusList();
          },
        }, catTitle(e.cat)),
        lastBack ? el('button', {
          class: 'link lex-back', type: 'button',
          onclick: () => open(back.pop(), { push: false }),
        }, icon('chevron', { size: 16, cls: 'flip' }), ` Zurück zu „${LEX_BY_ID[lastBack]?.title || ''}“`) : null), e.cat),
      inSheet ? null : el('h2', { class: 'lex-detail-title', text: e.title }),
      entryBody(e, { onSee: (id) => open(id, { push: true }) }),
      shown.length > 1 && idx >= 0 ? nav : null);
  }

  function open(id, { push = false, fromList = false } = {}) {
    const e = LEX_BY_ID[id];
    if (!e) return;
    if (fromList) back.length = 0;
    else if (push && current && current !== id) back.push(current);
    current = id;
    setUrl(id);
    markActive();
    if (wide) {
      setKids(pane, detail(e, { inSheet: false }));
      pane.scrollTop = 0;
      const act = list.querySelector('.lex-card.is-active');
      if (act) {
        const lr = list.getBoundingClientRect(), ar = act.getBoundingClientRect();
        if (ar.top < lr.top || ar.bottom > lr.bottom) list.scrollTop += ar.top - lr.top - lr.height / 3;
      }
      return;
    }
    if (!sheet) {
      sheet = openSheet({
        title: e.title, className: 'sheet-lex sheet-lexpage',
        onClose: () => { sheet = null; current = null; back.length = 0; setUrl(null); markActive(); },
      });
    }
    sheet.setTitle(e.title);
    setKids(sheet.body, detail(e, { inSheet: true }));
    sheet.sheet.scrollTop = 0;
  }

  function renderPaneIdle() {
    const t = termOfDay();
    setKids(pane, el('div', { class: 'lex-idle' },
      el('div', { class: 'lex-idle-label', text: 'Begriff des Tages' }),
      el('article', { class: 'lex-detail' },
        hueStyle(el('div', { class: 'lex-detail-meta' }, el('span', { class: 'lex-tag', text: catTitle(t.cat) })), t.cat),
        el('h2', { class: 'lex-detail-title', text: t.title }),
        entryBody(t, { onSee: (id) => open(id, { push: false }) })),
      el('p', { class: 'muted small lex-idle-hint', text: 'Tipp: Links eine Kategorie oder einen Buchstaben wählen – die Erklärung erscheint dann hier.' })));
  }

  function dayCard() {
    const t = termOfDay();
    return hueStyle(el('button', { class: 'card lex-day', type: 'button', onclick: () => open(t.id, { fromList: true }) },
      el('span', { class: 'lex-idle-label', text: 'Begriff des Tages' }),
      el('span', { class: 'lex-card-title', text: t.title }),
      el('span', { class: 'lex-card-text', text: t.easy[0] }),
      el('span', { class: 'link lex-day-more' }, 'Lesen', icon('chevron', { size: 16 }))), t.cat);
  }

  // iPad drehen oder Fenster ändern: zwischen „Liste + Erklärung“ und Fenster wechseln
  function onMq() {
    const was = wide;
    wide = wideMq.matches;
    if (was === wide) return;
    const keep = current;
    if (wide) {
      sheet?.close();
      if (keep) open(keep); else renderPaneIdle();
    } else {
      setKids(pane);
      current = null;
      if (keep) open(keep);
    }
  }
  wideMq.addEventListener('change', onMq);

  // ---------- Suche ----------
  const onSearch = debounce(() => {
    query = input.value;
    if (query.trim()) { cat = null; letter = null; }
    refresh();
  }, 120);
  input.addEventListener('input', onSearch);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      query = input.value;
      if (query.trim()) { cat = null; letter = null; }
      refresh();
      if (shown[0] && query.trim()) open(shown[0].id, { fromList: true });
    } else if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      input.value = '';
      query = '';
      refresh();
    }
  });

  renderTiles();

  root.classList.add('lex-page');
  setKids(root,
    el('div', { class: 'page-head lex-head' },
      el('h1', { class: 'page-title', text: 'Lexikon' }),
      el('p', { class: 'muted lex-intro', text: `${LEXICON.length} Begriffe rund um Börse, ETFs, Krypto, Hebel, Steuern und Altersvorsorge – ausführlich mit Beispiel. Mit „Einfach erklärt“ bekommst du jeden Begriff in einfachen Worten.` })),
    el('div', { class: 'lex-layout' },
      el('div', { class: 'lex-browse' },
        el('div', { class: 'lex-tools' },
          el('div', { class: 'search-bar' }, icon('search', { size: 20, cls: 'search-icon' }), input),
          catBar,
          azBar),
        info,
        el('div', { class: 'lex-day-slot' }, dayCard()),
        tiles,
        list),
      pane),
  );

  // Direkt aufgerufener Eintrag (#/lexikon/<id>): seine Kategorie zeigen und die Erklärung öffnen
  if (startId && LEX_BY_ID[startId]) cat = LEX_BY_ID[startId].cat;
  refresh();
  if (startId && LEX_BY_ID[startId]) open(startId, { fromList: true });
  else if (wide) renderPaneIdle();

  return {
    keepOnGame: true,
    destroy() {
      alive = false;
      wideMq.removeEventListener('change', onMq);
      sheet?.close();
    },
  };
}
