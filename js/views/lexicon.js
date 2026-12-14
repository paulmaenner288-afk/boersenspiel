// Lexikon-Seite: Suche, Kategorien und aufklappbare Begriffe –
// jeweils ausführlich mit Beispiel, per Knopf „Einfach erklärt“.

import { el, icon, setKids, addKids, debounce } from '../util.js';
import { LEXICON, CATEGORIES, LEX_BY_ID, searchLexicon, entryBody, catTitle } from '../lexicon.js';
import { emptyState } from '../ui.js';

export function render(root, { params }) {
  const startId = params[0] ? decodeURIComponent(params[0]).toLowerCase() : null;
  let query = '';
  let cat = 'alle';
  const opened = new Set(startId && LEX_BY_ID[startId] ? [startId] : []);
  let nodes = new Map(); // id -> <details> der aktuellen Liste

  const input = el('input', {
    class: 'input search-input', type: 'search', placeholder: 'Begriff suchen, z. B. ETF oder Stop-Loss',
    'aria-label': 'Im Lexikon suchen', name: 'lexikon-suche', id: 'lexikon-suche',
    autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search',
  });
  const chips = el('div', { class: 'chips chips-small lex-chips', role: 'group', 'aria-label': 'Kategorie' });
  const info = el('p', { class: 'muted small lex-count', 'aria-live': 'polite' });
  const list = el('div', { class: 'lex-list' });

  function setUrl(id) {
    const want = id ? `#/lexikon/${id}` : '#/lexikon';
    if (location.hash !== want) history.replaceState(null, '', want);
  }

  function entryNode(e, showCat) {
    const d = el('details', { class: 'lex-item', id: `lex-${e.id}` });
    addKids(d, el('summary', { class: 'lex-sum' },
      el('span', { class: 'lex-sum-main' },
        el('span', { class: 'lex-title', text: e.title }),
        el('span', { class: 'lex-preview', text: e.easy[0] })),
      showCat ? el('span', { class: 'lex-cat', text: catTitle(e.cat) }) : null,
      icon('chevron', { size: 18, cls: 'lex-chev' })));
    let built = false;
    const build = () => {
      if (built) return;
      built = true;
      addKids(d, el('div', { class: 'lex-body' }, entryBody(e, { onSee: goTo })));
    };
    // Beim Neuaufbau schon offene Einträge lösen ein spätes „toggle“ aus – das darf die Adresse nicht ändern.
    let initial = opened.has(e.id);
    d.addEventListener('toggle', () => {
      if (initial) { initial = false; if (d.open) return; }
      if (d.open) {
        build();
        opened.add(e.id);
        setUrl(e.id);
      } else {
        opened.delete(e.id);
        if (location.hash === `#/lexikon/${e.id}`) setUrl(null);
      }
    });
    if (opened.has(e.id)) { build(); d.open = true; }
    nodes.set(e.id, d);
    return d;
  }

  function renderChips() {
    setKids(chips, ...[{ id: 'alle', title: 'Alle' }, ...CATEGORIES].map((c) => el('button', {
      class: 'chip', type: 'button', 'aria-pressed': String(cat === c.id),
      onclick: () => { cat = c.id; renderChips(); renderList(); },
    }, c.title)));
  }

  function renderList() {
    nodes = new Map();
    const q = query.trim();
    if (q) {
      const hits = searchLexicon(q).filter((e) => cat === 'alle' || e.cat === cat);
      info.textContent = hits.length === 1 ? '1 Treffer' : `${hits.length} Treffer`;
      if (!hits.length) {
        setKids(list, emptyState('Nichts gefunden', `Zu „${q}“ gibt es keinen Eintrag${cat === 'alle' ? '' : ` in „${catTitle(cat)}“`}. Versuch ein anderes Wort, z. B. „Dividende“, „Risiko“ oder „Bitcoin“.`,
          cat === 'alle' ? null : el('button', { class: 'btn btn-secondary', type: 'button', onclick: () => { cat = 'alle'; renderChips(); renderList(); } }, 'In allen Kategorien suchen')));
        return;
      }
      setKids(list, el('div', { class: 'card lex-group' }, ...hits.map((e) => entryNode(e, true))));
      return;
    }
    const cats = CATEGORIES.filter((c) => cat === 'alle' || c.id === cat);
    const total = cats.reduce((n, c) => n + LEXICON.filter((e) => e.cat === c.id).length, 0);
    info.textContent = cat === 'alle' ? `${LEXICON.length} Begriffe in ${CATEGORIES.length} Kategorien` : `${total} Begriffe`;
    setKids(list, ...cats.map((c) => {
      const items = LEXICON.filter((e) => e.cat === c.id);
      return el('section', { class: 'card lex-group', 'aria-labelledby': `lexcat-${c.id}` },
        el('h2', { class: 'card-title lex-group-title', id: `lexcat-${c.id}` }, c.title, el('span', { class: 'muted lex-n', text: `${items.length} Begriffe` })),
        ...items.map((e) => entryNode(e, false)));
    }));
  }

  function goTo(id, { focus = true } = {}) {
    if (!LEX_BY_ID[id]) return;
    opened.add(id);
    if (!nodes.has(id)) {
      // Eintrag ist ausgefiltert → Suche und Kategorie zurücksetzen
      query = '';
      input.value = '';
      cat = 'alle';
      renderChips();
      renderList();
    }
    const n = nodes.get(id);
    if (!n) return;
    n.open = true;
    setUrl(id);
    n.scrollIntoView({ block: 'start', behavior: focus ? 'smooth' : 'auto' });
    if (focus) n.querySelector('summary')?.focus({ preventScroll: true });
  }

  const onSearch = debounce(() => { query = input.value; renderList(); }, 120);
  input.addEventListener('input', onSearch);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      query = input.value;
      renderList();
      const first = list.querySelector('details');
      if (first) { first.open = true; first.querySelector('summary')?.focus(); }
    } else if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      input.value = '';
      query = '';
      renderList();
    }
  });

  renderChips();
  renderList();

  setKids(root,
    el('div', { class: 'page-head lex-head' },
      el('h1', { class: 'page-title', text: 'Lexikon' }),
      el('p', { class: 'muted lex-intro', text: 'Die wichtigsten Begriffe rund um Börse, ETFs und Krypto – ausführlich mit Beispiel. Mit „Einfach erklärt“ bekommst du jeden Begriff in einfachen Worten.' })),
    el('div', { class: 'lex-tools' },
      el('div', { class: 'search-bar' }, icon('search', { size: 20, cls: 'search-icon' }), input),
      chips,
      info),
    list,
  );

  // Direkt aufgerufener Eintrag (#/lexikon/<id>): nach dem Einhängen hinscrollen
  if (startId && LEX_BY_ID[startId]) setTimeout(() => goTo(startId, { focus: false }), 30);

  return { keepOnGame: true };
}
