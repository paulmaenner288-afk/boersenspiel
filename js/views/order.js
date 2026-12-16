// Kauf-/Verkaufsdialog: Wert gewählt → Betrag oder Stückzahl → bestätigen.

import { el, icon, fmtMoney, fmtPrice, fmtQty, fmtStamp, parseNum, on, floorTo, setKids, addKids } from '../util.js';
import { game } from '../store.js';
import * as api from '../api.js';
import * as market from '../market.js';
import {
  previewOrder, submitMarket, submitConditional, availableCash, availableQty, maxBuyAmount, feeFor, TradeError, tradesNow, qtyDecimals, taxForSale,
} from '../trade.js';
import { isCrypto, unitOf, displaySym } from '../symbols.js';
import { openSheet, segmented, labelInfo, infoBtn, stampParts, etfNote } from '../ui.js';
import { prefs } from '../store.js';

export function openOrderSheet({ sym, name, type, side }) {
  const g = game;
  const buy = side === 'buy';
  const pro = prefs.pro;
  const crypto = isCrypto(sym);
  const unitName = unitOf(sym); // „Stück“ oder z. B. „BTC“
  const qtyLabel = crypto ? `Menge in ${unitName}` : 'Stückzahl';
  const whole = !crypto && g.rules.fractional === false; // nur ganze Aktien
  const dec = crypto ? qtyDecimals(sym) : 4;
  let kind = 'market';
  let mode = buy ? 'amount' : 'qty';
  let busy = false;
  let submitError = ''; // bleibt sichtbar, bis die Eingabe geändert wird (neue Kurse blenden ihn nicht aus)

  const priceLine = el('div', { class: 'order-price' });
  const kindCtl = pro
    ? el('div', { class: 'field' },
      labelInfo('Orderart', kind === 'market' ? 'order' : 'limit', 'div', 'field-label'),
      segmented(
        buy
          ? [{ value: 'market', label: 'Sofort' }, { value: 'limit', label: 'Limit' }]
          : [{ value: 'market', label: 'Sofort' }, { value: 'limit', label: 'Limit' }, { value: 'stop', label: 'Stop-Loss' }],
        kind,
        (v) => { kind = v; if (kind !== 'market') mode = 'qty'; build(); },
        { label: 'Orderart' },
      ),
    )
    : null;
  const kindHelp = el('div', { class: 'kind-help' });

  const modeCtl = el('div', { class: 'mode-ctl' });
  const valueInput = el('input', {
    class: 'input big-input num', inputmode: 'decimal', autocomplete: 'off', placeholder: '0',
    'aria-label': 'Menge', autofocus: true,
  });
  const unit = el('span', { class: 'big-unit' });
  const chips = el('div', { class: 'chips chips-small' });
  const limitInput = el('input', { class: 'input num', inputmode: 'decimal', autocomplete: 'off', placeholder: '0,00', 'aria-label': 'Limit-Kurs in Dollar' });
  const limitField = el('div', { class: 'field' }, el('div', { class: 'field-label' }), el('div', { class: 'input-unit' }, limitInput, el('span', { text: '$' })));
  const summary = el('div', { class: 'summary' });
  const closedNote = el('div', { class: 'notice notice-info' });
  const errBox = el('div', { class: 'notice notice-error', role: 'alert', hidden: true });
  const confirmBtn = el('button', { class: `btn btn-block ${buy ? 'btn-buy' : 'btn-sell'}`, type: 'submit' });
  // Beim Kauf eines ETFs: kurz erklären, was drinsteckt und was das Besondere ist
  const etfBox = buy && type === 'etf' ? etfNote(sym, name) : null;
  const form = el('form', { class: 'order-form stack', onsubmit: (e) => { e.preventDefault(); submit(); } },
    priceLine, etfBox, kindCtl, kindHelp, modeCtl,
    el('div', { class: 'big-field' }, valueInput, unit),
    chips, limitField, summary, closedNote, errBox, confirmBtn,
  );

  const sheet = openSheet({ title: `${displaySym(sym)} ${buy ? 'kaufen' : 'verkaufen'}`, content: form, onClose: () => off() });
  const off = on('quotes', (syms) => { if (syms.includes(sym) && !busy) recompute(); });
  api.fetchQuote(sym, { priority: 70 }).catch(() => {}).finally(() => recompute());

  const onEdit = () => { submitError = ''; recompute(); };
  valueInput.addEventListener('input', onEdit);
  limitInput.addEventListener('input', onEdit);

  function build() {
    submitError = '';
    // Betrag/Stückzahl
    setKids(modeCtl, kind === 'market'
      ? segmented([{ value: 'amount', label: 'Betrag in $' }, { value: 'qty', label: qtyLabel }], mode, (v) => { mode = v; valueInput.value = ''; build(); }, { label: 'Eingabe als' })
      : el('div', { class: 'field-label', text: qtyLabel }));
    unit.textContent = mode === 'amount' ? '$' : unitName;
    valueInput.setAttribute('aria-label', mode === 'amount' ? 'Betrag in Dollar' : qtyLabel);
    // Schnellauswahl
    setKids(chips);
    if (buy && mode === 'amount') {
      for (const a of [100, 500, 1000]) addKids(chips, chip(fmtMoney(a, { decimals: 0 }), () => setVal(a)));
      addKids(chips, chip('Maximal', () => setVal(maxBuyAmount(g))));
    } else if (buy) {
      addKids(chips, chip('Maximal', () => {
        const price = kind === 'limit' ? parseNum(limitInput.value) : api.getQuote(sym)?.price;
        if (!(price > 0)) return;
        let q = maxBuyAmount(g) / price;
        q = whole ? Math.floor(q) : floorTo(q, dec);
        setVal(q);
      }));
    } else {
      const avail = availableQty(g, sym);
      for (const [label, f] of [['25 %', 0.25], ['50 %', 0.5], ['Alles', 1]]) {
        addKids(chips, chip(label, () => {
          if (mode === 'amount') {
            const q = api.getQuote(sym);
            if (q) setVal(floorTo(avail * f * q.price, 2));
          } else {
            setVal(f === 1 ? avail : whole ? Math.floor(avail * f) : floorTo(avail * f, dec));
          }
        }));
      }
    }
    // Limit / Stop
    limitField.hidden = kind === 'market';
    setKids(limitField.firstChild, kind === 'stop' ? labelInfo('Stop-Kurs', 'stop') : labelInfo('Limit-Kurs', 'limit'));
    kindHelp.textContent = kind === 'limit'
      ? (buy ? 'Wird gekauft, sobald der Kurs auf dein Limit oder darunter fällt.' : 'Wird verkauft, sobald der Kurs dein Limit erreicht oder übersteigt.')
      : kind === 'stop'
        ? 'Wird automatisch verkauft, sobald der Kurs auf deinen Stop-Kurs oder darunter fällt.'
        : '';
    kindHelp.hidden = kind === 'market';
    recompute();
  }

  function chip(label, fn) {
    return el('button', { class: 'chip', type: 'button', onclick: () => { fn(); onEdit(); } }, label);
  }

  function setVal(v) {
    // ohne wissenschaftliche Schreibweise (2.1e-5 → 0,000021)
    valueInput.value = v > 0 ? (v < 1e-4 ? v.toFixed(dec).replace(/0+$/, '') : String(v)).replace('.', ',') : '';
  }

  function recompute() {
    const q = api.getQuote(sym);
    const err = api.quoteError(sym);
    // Kurszeile
    setKids(priceLine, 
      el('div', { class: 'k', text: 'Aktueller Kurs' }),
      el('div', { class: 'v' }, el('strong', { class: 'num', text: q ? fmtPrice(q.price) : err ? 'nicht verfügbar' : 'wird geladen …' }),
        el('span', { class: 'stamp' }, ...stampParts(q, err))),
    );
    const closed = !tradesNow(sym);
    const queue = closed && g.rules.closedMarket === 'queue';
    const value = parseNum(valueInput.value);
    const limit = parseNum(limitInput.value);
    const refPrice = kind === 'market' ? q?.price : limit;
    const pv = previewOrder(g, { side, mode, value, price: refPrice, sym });

    const rows = [];
    if (kind === 'market') {
      rows.push([crypto ? 'Menge' : 'Stückzahl', pv.qty > 0 ? `${mode === 'amount' ? '≈ ' : ''}${fmtQty(pv.qty)}${crypto ? ` ${unitName}` : ''}` : '–']);
      rows.push(['Kurswert', pv.gross > 0 ? `${mode === 'amount' && buy ? '' : '≈ '}${fmtMoney(pv.gross)}` : '–']);
    } else {
      rows.push([kind === 'stop' ? 'Auslösung bei' : buy ? 'Kauf bei Kurs ≤' : 'Verkauf bei Kurs ≥', limit > 0 ? fmtPrice(limit) : '–']);
      rows.push([kind === 'stop' ? 'Kurswert (am Stop-Kurs)' : 'Kurswert (am Limit)', pv.gross > 0 ? fmtMoney(pv.gross) : '–']);
    }
    if (g.rules.fees.enabled) rows.push([labelInfo('Ordergebühr', 'gebuehr'), fmtMoney(pv.fee || feeFor(g.rules, pv.gross))]);
    rows.push([buy ? 'Gesamt' : 'Erlös', pv.total > 0 ? fmtMoney(pv.total) : '–', true]);
    // Kapitalertragsteuer (falls eingeschaltet): geschätzt aus Kaufposten, Freibetrag und Verlusttöpfen
    if (!buy && g.rules.tax?.enabled && pv.qty > 0 && refPrice > 0) {
      const tx = taxForSale(g, sym, Math.min(pv.qty, g.positions[sym]?.qty || 0), refPrice);
      if (tx) {
        rows.push([labelInfo(tx.tax < 0 ? 'Steuer-Erstattung (geschätzt)' : 'Steuer (geschätzt)', 'abgeltungsteuer'), tx.tax < 0 ? `+${fmtMoney(-tx.tax)}` : `−${fmtMoney(tx.tax)}`]);
        rows.push(['Erlös nach Steuer', fmtMoney(pv.total - tx.tax), true]);
        if (tx.free > 0.004) rows.push(['davon steuerfrei (über 1 Jahr gehalten)', fmtMoney(tx.free)]);
      }
    }
    if (buy) rows.push(['Verfügbares Bargeld', fmtMoney(availableCash(g))]);
    else rows.push(['Verfügbar', `${fmtQty(availableQty(g, sym))} ${unitName}`]);
    setKids(summary, ...rows.map(([k, v, strong]) => el('div', { class: `sum-row ${strong ? 'sum-total' : ''}` }, el('span', {}, k), el('span', { class: 'num' }, v))));

    // Hinweis bei geschlossener Börse
    const next = market.nextOpen();
    if (kind === 'market' && queue) {
      closedNote.hidden = false;
      setKids(closedNote, icon('clock', { size: 18 }), el('span', { text: `Die US-Börse ist gerade geschlossen. Deine Order wird vorgemerkt und zum ersten echten Kurs nach der Öffnung (${next ? fmtStamp(next, { seconds: false }) : '–'} Uhr) ausgeführt – sobald die App dann geöffnet ist.` }), infoBtn('vormerken'));
    } else if (kind === 'market' && closed) {
      closedNote.hidden = false;
      setKids(closedNote, icon('clock', { size: 18 }), el('span', { text: 'Die US-Börse ist geschlossen. Ausgeführt wird sofort zum letzten echten Kurs (siehe Uhrzeit oben).' }));
    } else if (kind !== 'market') {
      closedNote.hidden = false;
      setKids(closedNote, icon('clock', { size: 18 }), el('span', { text: crypto
        ? 'Wird rund um die Uhr geprüft, solange die App geöffnet ist. Gilt bis du sie löschst.'
        : 'Wird geprüft, solange die App geöffnet ist – nur während der US-Börsenzeit. Gilt bis du sie löschst.' }));
    } else if (crypto) {
      closedNote.hidden = false;
      setKids(closedNote, icon('bolt', { size: 18 }), el('span', { text: 'Krypto wird rund um die Uhr gehandelt – auch nachts und am Wochenende. Ausgeführt wird sofort zum aktuellen Kurs.' }), infoBtn('krypto-zeiten'));
    } else {
      closedNote.hidden = true;
    }

    // Button
    const hasInput = value > 0 && (kind === 'market' || limit > 0);
    const blocked = kind === 'market' && !q;
    confirmBtn.disabled = busy || !hasInput || !!pv.error || blocked;
    confirmBtn.textContent = busy
      ? 'Hole aktuellen Kurs …'
      : kind === 'market'
        ? queue ? `${buy ? 'Kauf' : 'Verkauf'} vormerken` : `Jetzt ${buy ? 'kaufen' : 'verkaufen'}`
        : kind === 'stop' ? 'Stop-Loss setzen' : 'Limit-Order aufgeben';
    const msg = submitError || (hasInput && pv.error) || '';
    errBox.hidden = !msg;
    errBox.textContent = msg;
  }

  async function submit() {
    if (busy) return;
    const value = parseNum(valueInput.value);
    const limit = parseNum(limitInput.value);
    busy = true;
    submitError = '';
    recompute();
    try {
      if (kind === 'market') {
        const res = await submitMarket({ sym, name, type, side, mode, value });
        showDone(res);
      } else {
        const order = submitConditional({ sym, name, type, side, kind, qty: value, limit });
        showDone({ order, conditional: true });
      }
    } catch (e) {
      busy = false;
      submitError = e instanceof TradeError ? e.message : `Nicht ausgeführt: ${e.message}`;
      recompute();
      return;
    }
    busy = false;
  }

  function showDone(res) {
    let title;
    let lines;
    if (res.tx) {
      const t = res.tx;
      title = buy ? 'Kauf ausgeführt' : 'Verkauf ausgeführt';
      lines = [
        ['Wert', `${name} (${displaySym(sym)})`],
        [crypto ? 'Menge' : 'Stückzahl', crypto ? `${fmtQty(t.qty)} ${unitName}` : fmtQty(t.qty)],
        ['Ausführungskurs', fmtPrice(t.price)],
        ['Kurszeit', `${fmtStamp(t.priceTime)} Uhr`],
        ...(t.fee ? [['Gebühr', fmtMoney(t.fee)]] : []),
        [buy ? 'Bezahlt' : 'Erlös', fmtMoney(t.total)],
        ...(t.pnl != null ? [['Gewinn/Verlust (vor Steuer)', fmtMoney(t.pnl, { sign: true })]] : []),
        ...(t.tax ? [[t.tax > 0 ? 'Kapitalertragsteuer' : 'Steuer-Erstattung', t.tax > 0 ? `−${fmtMoney(t.tax)}` : `+${fmtMoney(-t.tax)}`], ['Nach Steuer', fmtMoney(t.total - t.tax)]] : []),
      ];
    } else if (res.queued) {
      title = `${buy ? 'Kauf' : 'Verkauf'} vorgemerkt`;
      const next = market.nextOpen();
      lines = [
        ['Wert', `${name} (${displaySym(sym)})`],
        [res.order.mode === 'amount' ? 'Betrag' : 'Stückzahl', res.order.mode === 'amount' ? fmtMoney(res.order.value) : fmtQty(res.order.qty)],
        ['Ausführung', `zur Börsenöffnung (${next ? fmtStamp(next, { seconds: false }) : '–'} Uhr)`],
      ];
    } else {
      const o = res.order;
      title = o.kind === 'stop' ? 'Stop-Loss gesetzt' : 'Limit-Order aufgegeben';
      lines = [
        ['Wert', `${name} (${displaySym(sym)})`],
        [crypto ? 'Menge' : 'Stückzahl', crypto ? `${fmtQty(o.qty)} ${unitName}` : fmtQty(o.qty)],
        [o.kind === 'stop' ? 'Stop-Kurs' : 'Limit', fmtPrice(o.limit)],
        ['Status', o.status === 'filled' ? `sofort ausgeführt zu ${fmtPrice(o.fillPrice)}` : 'offen – wird automatisch geprüft'],
      ];
    }
    sheet.setTitle(title);
    setKids(sheet.body, el('div', { class: 'stack done-view' },
      el('div', { class: `done-icon ${buy ? 'buy' : 'sell'}` }, icon(res.tx ? 'check' : 'clock', { size: 34 })),
      el('div', { class: 'summary' }, ...lines.map(([k, v]) => el('div', { class: 'sum-row' }, el('span', { text: k }), el('span', { class: 'num', text: v })))),
      el('button', { class: 'btn btn-primary btn-block', type: 'button', autofocus: true, onclick: () => sheet.close() }, 'Fertig'),
    ));
    sheet.body.querySelector('button')?.focus();
  }

  build();
}
