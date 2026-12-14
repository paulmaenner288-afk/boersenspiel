// Suche nach US-Aktien und US-ETFs (Finnhub-Symbolsuche).

import { el, icon, debounce, setKids, addKids } from '../util.js';
import * as api from '../api.js';
import { POPULAR, MORE_STOCKS, MORE_ETFS, info, rememberMeta, localSearch } from '../symbols.js';
import { quoteRow, avatar, typeBadge, emptyState, labelInfo } from '../ui.js';

let lastQuery = '';

export function render(root, { observe }) {
  const input = el('input', {
    // Kein „Name“ im Hinweistext: Safari hält das Feld sonst für ein Namensfeld und schlägt Kontakte vor.
    class: 'input search-input', type: 'search', placeholder: 'Aktie oder ETF, z. B. Coca-Cola oder KO',
    'aria-label': 'Aktie oder ETF suchen', name: 'wertpapier-suche', id: 'wertpapier-suche',
    autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false',
    enterkeyhint: 'search', value: lastQuery,
  });
  const results = el('div', { class: 'search-results', 'aria-live': 'polite' });
  const browse = el('div', { class: 'browse' },
    section('Beliebte Aktien', [...POPULAR.filter((s) => info(s).type === 'stock'), ...MORE_STOCKS], 'aktie'),
    section('Beliebte ETFs', [...POPULAR.filter((s) => info(s).type === 'etf'), ...MORE_ETFS], 'etf'),
  );

  function section(title, syms, topic) {
    return el('section', {},
      el('div', { class: 'section-head' }, labelInfo(title, topic, 'h2')),
      el('div', { class: 'list' }, syms.map((s) => quoteRow(info(s)))),
    );
  }

  let seq = 0;
  const run = debounce(async () => {
    const q = input.value.trim();
    lastQuery = q;
    const my = ++seq;
    if (!q) {
      setKids(results);
      browse.hidden = false;
      return;
    }
    browse.hidden = true;
    // Bekannte Werte (auch mit deutschen Namen) sofort zeigen, Finnhub-Treffer danach ergänzen.
    const local = localSearch(q);
    const show = (list, note) => {
      setKids(results,
        list.length ? el('div', { class: 'list' }, list.map(resultRow)) : null,
        note || null,
      );
      observe();
    };
    if (local.length) show(local, el('p', { class: 'muted pad small', text: 'Suche weitere …' }));
    else setKids(results, el('p', { class: 'muted pad', text: 'Suche …' }));
    try {
      const remote = await api.searchSymbols(q);
      if (my !== seq) return;
      const seen = new Set(local.map((r) => r.sym));
      const list = [...local, ...remote.filter((r) => !seen.has(r.sym))];
      if (!list.length) {
        setKids(results, el('div', { class: 'list' }, emptyState('Nichts gefunden', 'Im Gratis-Tarif von Finnhub gibt es nur US-Aktien und US-ETFs. Versuche es mit dem englischen Namen oder dem Börsenkürzel (z. B. KO für Coca-Cola).')));
        return;
      }
      show(list);
    } catch (e) {
      if (my !== seq) return;
      if (local.length) show(local, el('p', { class: 'muted pad small', text: `Weitere Treffer gerade nicht abrufbar: ${e.message}` }));
      else setKids(results, el('div', { class: 'list' }, emptyState('Suche nicht möglich', e.message)));
    }
  }, 350);

  function resultRow(r) {
    const meta = info(r.sym, r.name, r.type);
    return el('a', {
      class: 'row', href: `#/aktie/${encodeURIComponent(r.sym)}`,
      onclick: () => rememberMeta(r.sym, r.name, r.type),
    },
    avatar(r.sym, meta.type),
    el('div', { class: 'row-main' },
      el('div', { class: 'row-title', text: meta.name }),
      el('div', { class: 'row-sub' }, el('span', { class: 'sym', text: r.sym }), typeBadge(meta.type)),
    ),
    el('div', { class: 'row-end' }, icon('chevron', { size: 18, cls: 'muted' })));
  }

  input.addEventListener('input', run);
  addKids(root, 
    el('h1', { class: 'page-title', text: 'Suchen' }),
    el('div', { class: 'search-bar' }, icon('search', { size: 20, cls: 'search-icon' }), input),
    results,
    browse,
  );
  if (lastQuery) run();
  requestAnimationFrame(() => { if (matchMedia('(hover: hover)').matches) input.focus(); });
  return { keepOnGame: true };
}
