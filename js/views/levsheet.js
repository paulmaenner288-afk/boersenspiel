// Hebel-/Short-Dialog: Richtung (Long/Short) → Hebel → Einsatz. Vor dem Eröffnen siehst du
// Einsatz, Positionsgröße, Liquidationskurs und Finanzierungskosten – mit deutlicher Risikowarnung.

import { el, icon, fmtMoney, fmtPrice, fmtQty, fmtPct, fmtStamp, parseNum, on, floorTo, setKids, addKids } from '../util.js';
import { game } from '../store.js';
import * as api from '../api.js';
import * as market from '../market.js';
import { previewLev, openLev, availableCash, TradeError, tradesNow } from '../trade.js';
import { LEVERAGES, CLOSE_OUT, WARN_AT, FIN_RATES, liqPrice } from '../lev.js';
import { isCrypto, unitOf, displaySym } from '../symbols.js';
import { openSheet, segmented, labelInfo, infoBtn, stampParts } from '../ui.js';

export function openLevSheet({ sym, name, type, dir: startDir = 'long' }) {
  const g = game;
  const crypto = isCrypto(sym);
  const unitName = unitOf(sym);
  let dir = startDir;
  let lev = dir === 'short' ? 1 : 2;
  let busy = false;
  let submitError = '';

  const priceLine = el('div', { class: 'order-price' });
  const dirCtl = el('div', { class: 'field' });
  const levCtl = el('div', { class: 'field' });
  const explain = el('p', { class: 'kind-help' });
  const amountInput = el('input', { class: 'input big-input num', inputmode: 'decimal', autocomplete: 'off', placeholder: '0', 'aria-label': 'Einsatz in Dollar', autofocus: true });
  const chips = el('div', { class: 'chips chips-small' });
  const summary = el('div', { class: 'summary' });
  const risk = el('div', { class: 'notice notice-warn lev-risk', role: 'note' });
  const ackBox = el('input', { type: 'checkbox', class: 'ack-box' });
  const ack = el('label', { class: 'ack' }, ackBox, el('span', { text: 'Ich habe verstanden: Ich kann meinen Einsatz verlieren – bei Kurslücken auch mehr.' }));
  const closedNote = el('div', { class: 'notice notice-info', hidden: true });
  const errBox = el('div', { class: 'notice notice-error', role: 'alert', hidden: true });
  const confirmBtn = el('button', { class: 'btn btn-block btn-lev-go', type: 'submit' });
  const form = el('form', { class: 'order-form stack', onsubmit: (e) => { e.preventDefault(); submit(); } },
    priceLine, dirCtl, levCtl, explain,
    el('div', { class: 'field-label' }, labelInfo('Dein Einsatz (Sicherheitsleistung)', 'margin')),
    el('div', { class: 'big-field' }, amountInput, el('span', { class: 'big-unit', text: '$' })),
    chips, summary, risk, ack, closedNote, errBox, confirmBtn);

  const sheet = openSheet({ title: `${displaySym(sym)}: Hebel & Short`, content: form, onClose: () => off() });
  const off = on('quotes', (syms) => { if (syms.includes(sym) && !busy) recompute(); });
  api.fetchQuote(sym, { priority: 70 }).catch(() => {}).finally(() => recompute());
  const onEdit = () => { submitError = ''; recompute(); };
  amountInput.addEventListener('input', onEdit);
  ackBox.addEventListener('change', () => recompute());

  function build() {
    setKids(dirCtl,
      el('div', { class: 'field-label' }, labelInfo('Richtung', dir === 'short' ? 'leerverkauf' : 'hebel')),
      segmented([{ value: 'long', label: 'Long – auf steigende Kurse' }, { value: 'short', label: 'Short – auf fallende Kurse' }], dir, (v) => {
        dir = v;
        if (!LEVERAGES[dir].includes(lev)) lev = LEVERAGES[dir][0];
        build();
      }, { label: 'Richtung', wrap: true }));
    setKids(levCtl,
      el('div', { class: 'field-label' }, labelInfo('Hebel', 'hebel')),
      segmented(LEVERAGES[dir].map((x) => ({ value: String(x), label: x === 1 ? '1× (ohne Hebel)' : `${x}×` })), String(lev), (v) => { lev = +v; build(); }, { label: 'Hebel' }));
    explain.textContent = dir === 'short'
      ? `Short: Du verkaufst ${displaySym(sym)}, ohne es zu besitzen, und kaufst später zurück. Fällt der Kurs, gewinnst du – steigt er, verlierst du.${lev > 1 ? ` Mit Hebel ${lev} wirkt jede Kursbewegung ${lev}-mal so stark auf deinen Einsatz.` : ''}`
      : `Long mit Hebel ${lev}: Deine Position ist ${lev}-mal so groß wie dein Einsatz. Steigt der Kurs um 1 %, gewinnst du ${lev} % deines Einsatzes – fällt er um 1 %, verlierst du ${lev} %.`;
    setKids(chips, ...[100, 500, 1000].map((a) => chip(fmtMoney(a, { decimals: 0 }), () => setVal(a))), chip('Maximal', () => setVal(maxMargin())));
    recompute();
  }
  function chip(label, fn) {
    return el('button', { class: 'chip', type: 'button', onclick: () => { fn(); onEdit(); } }, label);
  }
  function setVal(v) {
    amountInput.value = v > 0 ? String(v).replace('.', ',') : '';
  }
  // Höchster Einsatz: Einsatz + Gebühr (auf die Positionsgröße) passen ins verfügbare Bargeld
  function maxMargin() {
    const cash = availableCash(g);
    const f = g.rules.fees;
    if (!f.enabled) return floorTo(cash, 2);
    return Math.max(0, floorTo((cash - (+f.fixed || 0)) / (1 + (lev * (+f.percent || 0)) / 100), 2));
  }

  function recompute() {
    const q = api.getQuote(sym);
    const err = api.quoteError(sym);
    setKids(priceLine,
      el('div', { class: 'k', text: 'Aktueller Kurs' }),
      el('div', { class: 'v' }, el('strong', { class: 'num', text: q ? fmtPrice(q.price) : err ? 'nicht verfügbar' : 'wird geladen …' }),
        el('span', { class: 'stamp' }, ...stampParts(q, err))));
    const amount = parseNum(amountInput.value);
    const pv = previewLev(g, { sym, dir, lev, amount, price: q?.price });
    const has = amount > 0 && !pv.error;
    const sign = dir === 'short' ? '+' : '−';
    const rows = [
      ['Positionsgröße', has ? `${fmtMoney(pv.notional)} (${lev}× Einsatz)` : '–'],
      [crypto ? 'Menge' : 'Stückzahl', has ? `${fmtQty(pv.qty)}${crypto ? ` ${unitName}` : ''}` : '–'],
      ...(g.rules.fees.enabled ? [[labelInfo('Ordergebühr', 'gebuehr'), has ? fmtMoney(pv.fee) : '–']] : []),
      ['Vom Bargeld geblockt', has ? fmtMoney(pv.total) : '–', true],
      [labelInfo('Automatische Schließung bei', 'liquidation'), has ? `${fmtPrice(pv.liq)} (${sign}${fmtPct(pv.move, { sign: false, decimals: 1 })})` : '–'],
      [labelInfo('Finanzierung', 'finanzierung'), has ? `≈ ${fmtMoney(pv.finDay)} pro Tag` : `${fmtPct(FIN_RATES[dir], { sign: false, decimals: 0 })} pro Jahr`],
      ['Verfügbares Bargeld', fmtMoney(availableCash(g))],
    ];
    setKids(summary, ...rows.map(([k, v, strong]) => el('div', { class: `sum-row ${strong ? 'sum-total' : ''}` }, el('span', {}, k), el('span', { class: 'num' }, v))));

    const move = fmtPct((1 - CLOSE_OUT) / lev, { sign: false, decimals: 1 });
    setKids(risk, icon('alert', { size: 18 }), el('div', {},
      el('strong', { text: 'Hohes Risiko. ' }),
      dir === 'short'
        ? `Beim Short verlierst du, wenn der Kurs steigt – und Kurse können theoretisch unbegrenzt steigen, dein Verlust also auch. Steigt der Kurs um ${move}, ist die Hälfte deines Einsatzes weg und die Position wird automatisch geschlossen. `
        : `Fällt der Kurs um ${move}, ist die Hälfte deines Einsatzes weg und die Position wird automatisch geschlossen. `,
      `Ab ${fmtPct(1 - WARN_AT, { sign: false, decimals: 0 })} Verlust bekommst du eine Warnung. Springt der Kurs (z. B. über Nacht), kann der Verlust größer sein als der Einsatz – dein Bargeld fällt aber nie unter 0 $. `,
      el('span', { class: 'muted', text: 'In echt verlieren laut EU-Pflichthinweis 74–89 % der Privatanleger-Konten Geld mit solchen Hebelprodukten (CFDs); erlaubt sind dort höchstens Hebel 5 bei Aktien und Hebel 2 bei Kryptowährungen. ' }),
      infoBtn('hebel')));

    const open = tradesNow(sym);
    closedNote.hidden = open;
    if (!open) {
      const next = market.nextOpen();
      setKids(closedNote, icon('clock', { size: 18 }), el('span', { text: `Die US-Börse ist gerade geschlossen. Hebel- und Short-Positionen auf Aktien und ETFs gibt es nur während der Handelszeit (15:30–22:00 Uhr deutscher Zeit) – nächste Öffnung ${next ? `${fmtStamp(next, { seconds: false })} Uhr` : 'bald'}. Krypto geht rund um die Uhr.` }));
    }
    confirmBtn.disabled = busy || !has || !ackBox.checked || !open || !q;
    confirmBtn.classList.toggle('is-short', dir === 'short');
    confirmBtn.textContent = busy ? 'Hole aktuellen Kurs …' : `${dir === 'short' ? 'Short' : 'Long'} ${lev}× eröffnen`;
    const msg = submitError || (amount > 0 && pv.error) || '';
    errBox.hidden = !msg;
    errBox.textContent = msg;
  }

  async function submit() {
    if (busy) return;
    busy = true;
    submitError = '';
    recompute();
    try {
      const res = await openLev({ sym, name, type, dir, lev, amount: parseNum(amountInput.value) });
      busy = false;
      showDone(res);
    } catch (e) {
      busy = false;
      submitError = e instanceof TradeError ? e.message : `Nicht eröffnet: ${e.message}`;
      recompute();
    }
  }

  function showDone({ pos, quote }) {
    sheet.setTitle(`${pos.dir === 'short' ? 'Short' : 'Long'} ${pos.lev}× eröffnet`);
    const lines = [
      ['Wert', `${name} (${displaySym(sym)})`],
      ['Richtung', pos.dir === 'short' ? 'Short – Gewinn bei fallendem Kurs' : 'Long – Gewinn bei steigendem Kurs'],
      ['Einstiegskurs', fmtPrice(pos.entry)],
      ['Kurszeit', `${fmtStamp(quote.t)} Uhr`],
      [crypto ? 'Menge' : 'Stückzahl', `${fmtQty(pos.qty)}${crypto ? ` ${unitName}` : ''}`],
      ['Einsatz', fmtMoney(pos.margin)],
      ['Positionsgröße', fmtMoney(pos.qty * pos.entry)],
      ...(pos.fee ? [['Gebühr', fmtMoney(pos.fee)]] : []),
      ['Automatische Schließung bei', fmtPrice(liqPrice(pos))],
    ];
    setKids(sheet.body, el('div', { class: 'stack done-view' },
      el('div', { class: `done-icon ${pos.dir === 'short' ? 'sell' : 'buy'}` }, icon('bolt', { size: 34 })),
      el('div', { class: 'summary' }, ...lines.map(([k, v]) => el('div', { class: 'sum-row' }, el('span', { text: k }), el('span', { class: 'num', text: v })))),
      el('p', { class: 'muted small', text: 'Die Position siehst du auf der Detailseite und im Depot. Solange die App geöffnet ist, wird sie bei jedem neuen Kurs geprüft.' }),
      el('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: () => sheet.close() }, 'Fertig')));
    sheet.body.querySelector('button')?.focus();
  }

  build();
}
