// Einstellungen: Pro-Modus, Schlüssel, Spielregeln, Export/Import, Zurücksetzen, Info.

import { el, icon, fmtMoney, parseNum, fmtDate, fmtDateTime, setKids, addKids } from '../util.js';
import { game, prefs, setPrefs, setRules, exportData, parseImport, replaceGame, resetGame, depositsTotal } from '../store.js';
import { deposit, retaxCurrentYear, TradeError } from '../trade.js';
import { checkCode, lockInfo, noteFail, noteSuccess, unlockAuthor, lockAuthor, authorActive, touchAuthor, MAX_DEPOSIT } from '../author.js';
import { CHURCH_RATES } from '../tax.js';
import * as api from '../api.js';
import * as market from '../market.js';
import { openSheet, confirmDialog, toast, toggle, segmented, labelInfo, infoBtn, showHelp } from '../ui.js';
import { HELP } from '../help.js';
import { LEXICON, HELP_TO_LEX } from '../lexicon.js';

export function render(root, { version }) {
  const g = game;

  // Modus
  const modeCard = el('section', { class: 'card' },
    el('div', { class: 'setting' },
      el('div', {}, el('div', { class: 'setting-title', text: 'Pro-Modus' }),
        el('div', { class: 'muted small', text: 'Zeigt Kurscharts mit Zeiträumen, Limit-Orders und Stop-Loss, Watchlist, Transaktionsverlauf, Depot-Aufteilung und den Vergleich mit dem S&P 500.' })),
      toggle({ checked: prefs.pro, label: 'Pro-Modus', onChange: (v) => { setPrefs({ pro: v }); toast(v ? 'Pro-Modus ist an.' : 'Einfacher Modus ist an.', 'info', 2000); } }),
    ),
  );

  // Schlüssel
  const keysCard = el('section', { class: 'card' });
  function renderKeys() {
    const k = api.getKeys();
    const srv = api.getServer();
    setKids(keysCard, 
      el('h2', { class: 'card-title' }, icon('key', { size: 18 }), srv ? ' Kurse und Schlüssel' : ' API-Schlüssel'),
      srv ? el('div', { class: 'setting' },
        el('div', {},
          el('div', { class: 'server-badge', text: 'Spiel-Server (Einladung)' }),
          el('div', { class: 'muted small', text: api.fhViaServer()
            ? 'Kurse und Charts kommen über den Spiel-Server – ohne eigene Schlüssel. Kurse werden alle paar Sekunden aktualisiert.'
            : 'Eingeladen – genutzt wird aber dein eigener Finnhub-Schlüssel (mit Live-Kursen).' })),
        el('button', {
          class: 'btn btn-ghost btn-small', type: 'button',
          onclick: async () => {
            if (await confirmDialog({ title: 'Einladung entfernen?', text: k.finnhub ? 'Die App nutzt dann nur noch deine eigenen Schlüssel.' : 'Ohne Einladung brauchst du eigene API-Schlüssel, um weiterzuspielen. Dein Spielstand bleibt erhalten.', confirm: 'Entfernen', danger: true })) {
              api.setServer(null);
              renderKeys();
            }
          },
        }, 'Entfernen')) : null,
      el('p', { class: 'muted small privacy' }, icon('lock', { size: 14 }), el('span', { text: 'Eigene Schlüssel werden nur auf diesem Gerät gespeichert – nicht im Code, nicht auf GitHub, nicht im Export.' })),
      keyRow('Finnhub', srv ? 'Eigene Echtzeitkurse (optional)' : 'Echtzeitkurse (Pflicht)', k.finnhub, 'finnhub'),
      keyRow('Twelve Data', 'Kursverläufe/Charts (optional)', k.twelve, 'twelve'),
    );
  }
  function keyRow(label, sub, value, which) {
    return el('div', { class: 'setting' },
      el('div', {},
        el('div', { class: 'setting-title', text: label }),
        el('div', { class: 'muted small', text: `${sub} · ${value ? `•••• ${value.slice(-4)}` : 'nicht hinterlegt'}` })),
      el('div', { class: 'btn-row-inline' },
        el('button', { class: 'btn btn-secondary btn-small', type: 'button', onclick: () => editKey(which, label) }, value ? 'Ändern' : 'Hinzufügen'),
        value && (which === 'twelve' || api.getServer()) ? el('button', {
          class: 'btn btn-ghost btn-small', type: 'button',
          onclick: async () => {
            const viaSrv = !!api.getServer();
            if (await confirmDialog({ title: 'Schlüssel entfernen?', text: viaSrv ? 'Die App nutzt dann den Spiel-Server aus deiner Einladung.' : 'Ohne Twelve-Data-Schlüssel gibt es keine Charts.', confirm: 'Entfernen', danger: true })) {
              api.setKey(which, '');
              renderKeys();
            }
          },
        }, 'Entfernen') : null,
      ),
    );
  }
  function editKey(which, label) {
    const input = el('input', { class: 'input', type: 'password', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: `${label}-Schlüssel`, 'aria-label': `${label}-Schlüssel`, autofocus: true });
    const msg = el('div', { class: 'form-msg', role: 'status' });
    const btn = el('button', { class: 'btn btn-primary btn-block', type: 'submit' }, 'Prüfen und speichern');
    const form = el('form', {
      class: 'stack',
      onsubmit: async (e) => {
        e.preventDefault();
        const key = api.cleanKey(input.value);
        if (!key) return;
        const mix = api.keyMixup(which, key);
        if (mix) { msg.className = 'form-msg err'; msg.textContent = mix; return; }
        btn.disabled = true;
        msg.className = 'form-msg';
        msg.textContent = 'Prüfe …';
        try {
          if (which === 'finnhub') await api.testFinnhubKey(key);
          else await api.testTwelveKey(key);
          api.setKey(which, key);
          s.close();
          toast(`${label}-Schlüssel gespeichert.`, 'success');
          renderKeys();
        } catch (err) {
          msg.className = 'form-msg err';
          msg.textContent = err.code === 'auth' ? `${label} hat diesen Schlüssel abgelehnt. Bitte kopiere ihn noch einmal vollständig aus deinem ${label}-Dashboard.` : err.message;
          btn.disabled = false;
        }
      },
    },
    el('p', { class: 'muted small' }, 'Den Schlüssel findest du im Dashboard auf ',
      el('a', { href: which === 'finnhub' ? 'https://finnhub.io/dashboard' : 'https://twelvedata.com/account/api-keys', target: '_blank', rel: 'noopener noreferrer', text: which === 'finnhub' ? 'finnhub.io' : 'twelvedata.com' }), '.'),
    input, msg, btn);
    const s = openSheet({ title: `${label}-Schlüssel`, content: form, className: 'sheet-small' });
  }
  renderKeys();

  // Freunde einladen (nur mit eigenem Finnhub-Schlüssel: daraus wird der Einladungscode berechnet)
  const inviteCard = el('section', { class: 'card' });
  async function renderInvite() {
    const k = api.getKeys();
    inviteCard.hidden = !k.finnhub;
    if (!k.finnhub) return;
    const code = await api.inviteCodeFor(k.finnhub);
    const link = api.inviteLink(code);
    const state = el('div', { class: 'muted small', text: 'Prüfe den Spiel-Server …' });
    const copyBtn = el('button', {
      class: 'btn btn-secondary btn-small', type: 'button',
      onclick: async () => {
        try { await navigator.clipboard.writeText(link); toast('Einladungslink kopiert.', 'success', 2000); } catch { toast('Kopieren ging nicht – markiere den Link und kopiere ihn von Hand.', 'error'); }
      },
    }, 'Link kopieren');
    const shareBtn = navigator.share ? el('button', {
      class: 'btn btn-primary btn-small', type: 'button',
      onclick: () => navigator.share({ title: 'Börsenspiel', text: 'Spiel mit mir das Börsenspiel – echte Kurse, Spielgeld. Einfach den Link öffnen:', url: link }).catch(() => {}),
    }, 'Teilen') : null;
    setKids(inviteCard,
      el('h2', { class: 'card-title', text: 'Freunde einladen' }),
      el('p', { class: 'muted small', text: 'Wer diesen Link öffnet, spielt ohne eigene API-Schlüssel: Die Kurse kommen über deinen Spiel-Server, deine Schlüssel bleiben dort. Jeder hat seinen eigenen Spielstand. Teile den Link nur mit Leuten, die du kennst – alle teilen sich deine Gratis-Limits.' }),
      el('div', { class: 'invite-box' },
        el('div', { class: 'invite-link', text: link }),
        el('div', { class: 'invite-actions' }, shareBtn, copyBtn),
        state),
    );
    try {
      const info = await api.testInvite(code);
      state.textContent = `Spiel-Server bereit ✓ · Twelve Data heute: ${info.twelveToday} von ${info.twelveDayMax} Abrufen`;
    } catch (e) {
      state.textContent = e.code === 'invite'
        ? 'Der Spiel-Server kennt diesen Code nicht – dort ist ein anderer Finnhub-Schlüssel hinterlegt.'
        : 'Der Spiel-Server ist noch nicht erreichbar.';
    }
  }
  renderInvite(); // Schlüsseländerungen zeichnen die ganze Seite neu (app.js)

  // Spielregeln
  const rules = g.rules;
  const feeFixed = el('input', { class: 'input input-small num', inputmode: 'decimal', value: String(rules.fees.fixed).replace('.', ','), 'aria-label': 'Feste Gebühr pro Order in Dollar' });
  const feePct = el('input', { class: 'input input-small num', inputmode: 'decimal', value: String(rules.fees.percent).replace('.', ','), 'aria-label': 'Prozentuale Gebühr' });
  const feeDetail = el('div', { class: 'fee-detail', hidden: !rules.fees.enabled },
    el('label', { class: 'inline-field' }, el('span', { text: 'Fest pro Order' }), el('span', { class: 'input-unit' }, feeFixed, el('span', { text: '$' }))),
    el('label', { class: 'inline-field' }, el('span', { text: 'plus vom Kurswert' }), el('span', { class: 'input-unit' }, feePct, el('span', { text: '%' }))),
  );
  const saveFees = () => {
    const fixed = parseNum(feeFixed.value);
    const percent = parseNum(feePct.value);
    setRules({ fees: { fixed: fixed >= 0 && fixed <= 100 ? fixed : 1, percent: percent >= 0 && percent <= 5 ? percent : 0 } });
  };
  feeFixed.addEventListener('change', saveFees);
  feePct.addEventListener('change', saveFees);

  // Steuer-Einstellungen: Änderungen berechnen die Steuer des laufenden Jahres sofort neu
  const cryptoRate = el('input', { class: 'input input-small num', inputmode: 'decimal', value: String(rules.tax?.cryptoRate ?? 30).replace('.', ','), 'aria-label': 'Persönlicher Steuersatz für Krypto in Prozent' });
  function changeTax(patch) {
    setRules({ tax: patch }, { silent: true });
    const d = retaxCurrentYear();
    if (Math.abs(d) >= 0.01) toast(d > 0 ? `Steuer neu berechnet: ${fmtMoney(d)} nachgezahlt.` : `Steuer neu berechnet: ${fmtMoney(-d)} erstattet.`, 'info', 5000);
  }
  cryptoRate.addEventListener('change', () => {
    const v = parseNum(cryptoRate.value);
    changeTax({ cryptoRate: v >= 0 && v <= 45 ? v : 30 });
    cryptoRate.value = String(game.rules.tax.cryptoRate).replace('.', ',');
  });
  const taxDetail = el('div', { class: 'tax-detail', hidden: !rules.tax?.enabled },
    el('div', { class: 'setting setting-col' },
      el('div', {}, el('div', { class: 'setting-title' }, labelInfo('Kirchensteuer', 'kirchensteuer')), el('div', { class: 'muted small', text: '8 % in Bayern und Baden-Württemberg, sonst 9 % – senkt die Abgeltungsteuer leicht.' })),
      segmented(CHURCH_RATES.map((c) => ({ value: String(c), label: c ? `${c} %` : 'keine' })), String(rules.tax?.church || 0), (v) => changeTax({ church: +v }), { label: 'Kirchensteuer' })),
    el('div', { class: 'setting setting-col' },
      el('div', {}, el('div', { class: 'setting-title' }, labelInfo('Sparerpauschbetrag', 'sparerpauschbetrag')), el('div', { class: 'muted small', text: 'So viel Gewinn bleibt pro Jahr steuerfrei (Freistellungsauftrag).' })),
      segmented([{ value: '1000', label: '1.000 € (allein)' }, { value: '2000', label: '2.000 € (verheiratet)' }], String(rules.tax?.allowance || 1000), (v) => changeTax({ allowance: +v }), { label: 'Sparerpauschbetrag' })),
    el('label', { class: 'inline-field' }, el('span', {}, labelInfo('Persönlicher Steuersatz für Krypto (unter 1 Jahr gehalten)', 'krypto-steuer')), el('span', { class: 'input-unit' }, cryptoRate, el('span', { text: '%' }))),
    el('p', { class: 'muted small', text: 'Vereinfacht: Dollar zählen 1:1 wie Euro. Krypto ist nach mehr als einem Jahr Haltedauer steuerfrei, darunter gilt dein persönlicher Satz, sobald der Jahresgewinn 1.000 € erreicht.' }),
  );

  const rulesCard = el('section', { class: 'card' },
    el('h2', { class: 'card-title', text: 'Spielregeln' }),
    el('div', { class: 'setting' },
      el('div', {}, el('div', { class: 'setting-title' }, labelInfo('Ordergebühr', 'gebuehr')), el('div', { class: 'muted small', text: 'Realistische Gebühr pro Kauf/Verkauf (z. B. 1 $).' })),
      toggle({ checked: rules.fees.enabled, label: 'Ordergebühr', onChange: (v) => { setRules({ fees: { enabled: v } }); feeDetail.hidden = !v; } }),
    ),
    feeDetail,
    el('div', { class: 'setting setting-col' },
      el('div', {}, el('div', { class: 'setting-title' }, labelInfo('Handel bei geschlossener Börse', 'vormerken')),
        el('div', { class: 'muted small', text: 'Vormerken = realistisch: Ausführung zum ersten Kurs nach der Öffnung. Sofort = zum letzten echten Kurs.' })),
      segmented([{ value: 'queue', label: 'Vormerken' }, { value: 'instant', label: 'Sofort zum letzten Kurs' }], rules.closedMarket, (v) => setRules({ closedMarket: v }), { label: 'Handel bei geschlossener Börse' }),
    ),
    el('div', { class: 'setting' },
      el('div', {}, el('div', { class: 'setting-title' }, labelInfo('Bruchstücke erlauben', 'bruch')), el('div', { class: 'muted small', text: 'Auch Teile einer Aktie kaufen, z. B. 0,25 Stück. Krypto geht immer in Bruchteilen (z. B. 0,0015 BTC).' })),
      toggle({ checked: rules.fractional !== false, label: 'Bruchstücke erlauben', onChange: (v) => setRules({ fractional: v }) }),
    ),
    el('div', { class: 'setting' },
      el('div', {}, el('div', { class: 'setting-title' }, labelInfo('Kapitalertragsteuer', 'abgeltungsteuer')),
        el('div', { class: 'muted small', text: 'Deutsche Abgeltungsteuer: 25 % plus Solidaritätszuschlag (zusammen 26,375 %) auf realisierte Gewinne – mit Sparerpauschbetrag und Verlustverrechnung. Gilt ab dem Einschalten.' })),
      toggle({ checked: !!rules.tax?.enabled, label: 'Kapitalertragsteuer', onChange: (v) => { setRules({ tax: { enabled: v } }, { silent: true }); taxDetail.hidden = !v; toast(v ? 'Kapitalertragsteuer ist an – sie wird ab jetzt bei jedem Verkauf abgezogen.' : 'Kapitalertragsteuer ist aus. Bereits gezahlte Steuer bleibt gebucht.', 'info', 4000); } }),
    ),
    taxDetail,
  );

  // Spielstand
  const fileInput = el('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  fileInput.addEventListener('change', async () => {
    const f = fileInput.files?.[0];
    fileInput.value = '';
    if (!f) return;
    try {
      const imported = parseImport(await f.text());
      const ok = await confirmDialog({
        title: 'Spielstand importieren?',
        text: [`Der importierte Spielstand (Start ${fmtDate(imported.createdAt)}, ${Object.keys(imported.positions).length} Positionen) ersetzt deinen aktuellen Spielstand auf diesem Gerät.`, 'Tipp: Exportiere vorher deinen aktuellen Stand, wenn du ihn behalten willst.'],
        confirm: 'Ersetzen und importieren',
        danger: true,
      });
      if (!ok) return;
      replaceGame(imported);
      toast('Spielstand importiert.', 'success');
      location.hash = '#/';
    } catch (e) {
      toast(e.message, 'error', 6000);
    }
  });

  const canShare = (() => {
    try { return !!navigator.canShare?.({ files: [new File(['{}'], 'x.json', { type: 'application/json' })] }); } catch { return false; }
  })();

  const saveCard = el('section', { class: 'card' },
    el('h2', { class: 'card-title', text: 'Spielstand' }),
    el('p', { class: 'muted small', text: `Gestartet am ${fmtDate(g.createdAt)} mit ${fmtMoney(g.startCapital, { decimals: 0 })}. Der Spielstand wird automatisch auf diesem Gerät gespeichert.` }),
    el('p', { class: 'muted small', text: 'Zum Übertragen zwischen MacBook und iPad: hier exportieren (z. B. per AirDrop), auf dem anderen Gerät importieren. Der Export enthält Depot, Hebel- und Short-Positionen, Orders, Verlauf, Steuer, Watchlist und deine Chart-Zeichnungen – aber keine API-Schlüssel.' }),
    el('div', { class: 'btn-grid' },
      canShare ? el('button', { class: 'btn btn-secondary', type: 'button', onclick: () => doExport(true) }, icon('share', { size: 18 }), 'Teilen (AirDrop …)') : null,
      el('button', { class: 'btn btn-secondary', type: 'button', onclick: () => doExport(false) }, icon('download', { size: 18 }), 'Als Datei sichern'),
      el('button', { class: 'btn btn-secondary', type: 'button', onclick: () => fileInput.click() }, icon('upload', { size: 18 }), 'Importieren'),
    ),
    fileInput,
    el('div', { class: 'danger-zone' },
      el('button', { class: 'btn btn-danger-ghost', type: 'button', onclick: reset }, icon('trash', { size: 18 }), 'Spiel zurücksetzen'),
    ),
  );

  async function doExport(share) {
    const data = JSON.stringify(exportData(), null, 2);
    const d = new Date();
    const name = `boersenspiel-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
    const file = new File([data], name, { type: 'application/json' });
    if (share) {
      try {
        await navigator.share({ files: [file], title: 'Börsenspiel-Spielstand' });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(file);
    const a = el('a', { href: url, download: name });
    addKids(document.body, a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    toast(`Gespeichert als „${name}“ (Downloads).`, 'success');
  }

  async function reset() {
    const ok = await confirmDialog({
      title: 'Spiel wirklich zurücksetzen?',
      text: ['Dein Depot, alle Orders, Transaktionen und der Verlauf werden auf diesem Gerät gelöscht. Das kann nicht rückgängig gemacht werden.', 'Deine API-Schlüssel bleiben erhalten.'],
      confirm: 'Ja, alles zurücksetzen',
      danger: true,
    });
    if (!ok) return;
    resetGame();
    toast('Spiel zurückgesetzt. Wähle dein neues Startkapital.', 'info');
    location.hash = '#/';
  }

  // Hilfe
  const helpCard = el('section', { class: 'card' },
    el('h2', { class: 'card-title' }, icon('book', { size: 18 }), ' Lexikon und Hilfe'),
    el('a', { class: 'lex-teaser', href: '#/lexikon' },
      el('span', { class: 'lex-teaser-text' }, el('strong', { text: 'Börsen-Lexikon öffnen' }),
        el('span', { class: 'muted small', text: `${LEXICON.length} Begriffe von „Aktie“ bis „Zinseszins“ – ausführlich oder einfach erklärt` })),
      icon('chevron', { size: 18 })),
    el('h3', { class: 'help-sub', text: 'So funktioniert die App' }),
    el('div', { class: 'help-grid' }, Object.entries(HELP).filter(([k]) => !HELP_TO_LEX[k]).map(([k, h]) => el('button', { class: 'help-link', type: 'button', onclick: () => showHelp(k) }, h.title))),
  );

  // Verfasser: Spielgeld aufladen (nur mit dem geheimen Code; danach im Arbeitsspeicher entsperrt)
  const authorCard = el('section', { class: 'card author-card' });
  let waitTimer = null;
  let lockTimer = null;
  const fmtWait = (ms) => {
    const sec = Math.ceil(ms / 1000);
    return sec >= 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} Minuten` : `${sec} Sekunden`;
  };
  function renderAuthor() {
    clearInterval(waitTimer);
    clearTimeout(lockTimer);
    if (!authorActive()) return renderLocked();
    lockTimer = setTimeout(renderAuthor, 10 * 60e3 + 500);
    const amount = el('input', { class: 'input num', inputmode: 'decimal', autocomplete: 'off', placeholder: 'Betrag', 'aria-label': 'Betrag zum Aufladen in Dollar' });
    const msg = el('div', { class: 'form-msg', role: 'status' });
    const add = (x) => { const cur = parseNum(amount.value) || 0; amount.value = String(cur + x).replace('.', ','); touchAuthor(); };
    const list = (g.deposits || []).slice(-5).reverse();
    setKids(authorCard,
      el('h2', { class: 'card-title' }, icon('key', { size: 18 }), ' Verfasser', el('span', { class: 'badge badge-buy author-on', text: 'entsperrt' })),
      el('p', { class: 'muted small', text: 'Lade Spielgeld auf das Bargeld dieses Spielstands auf. Jede Aufladung erscheint im Verlauf als „Aufladung durch Verfasser“ und zählt nicht als Gewinn – Performance und Rendite rechnen sie heraus.' }),
      el('form', {
        class: 'author-form',
        onsubmit: async (e) => {
          e.preventDefault();
          const v = Math.round((parseNum(amount.value) || 0) * 100) / 100;
          if (!(v > 0)) { msg.className = 'form-msg err'; msg.textContent = 'Bitte gib einen Betrag ein.'; return; }
          if (v > MAX_DEPOSIT) { msg.className = 'form-msg err'; msg.textContent = `Höchstens ${fmtMoney(MAX_DEPOSIT, { decimals: 0 })} pro Aufladung.`; return; }
          const ok = await confirmDialog({ title: `${fmtMoney(v)} aufladen?`, text: ['Der Betrag kommt sofort auf das Bargeld dieses Spielstands.', 'Im Verlauf steht „Aufladung durch Verfasser“. Gewinn, Performance und Rendite bleiben unverändert.'], confirm: 'Aufladen' });
          if (!ok) return;
          try {
            deposit(v);
            touchAuthor();
            toast(`${fmtMoney(v)} aufgeladen.`, 'success');
            renderAuthor();
          } catch (err) {
            msg.className = 'form-msg err';
            msg.textContent = err instanceof TradeError ? err.message : `Nicht aufgeladen: ${err.message}`;
          }
        },
      },
      el('div', { class: 'chips chips-small' }, [1000, 10000, 100000].map((x) => el('button', { class: 'chip', type: 'button', onclick: () => add(x) }, `+${fmtMoney(x, { decimals: 0 })}`))),
      el('div', { class: 'author-row' }, el('span', { class: 'input-unit author-amount' }, amount, el('span', { text: '$' })), el('button', { class: 'btn btn-primary', type: 'submit' }, 'Aufladen')),
      msg),
      list.length
        ? el('div', { class: 'author-list' }, el('div', { class: 'small strong', text: `Bisher aufgeladen: ${fmtMoney(depositsTotal(g))}` }),
          el('ul', { class: 'plain-list' }, list.map((d) => el('li', { class: 'muted small', text: `${fmtDateTime(d.t)} Uhr · +${fmtMoney(d.amount)}` }))))
        : el('p', { class: 'muted small', text: 'Noch keine Aufladungen in diesem Spielstand.' }),
      el('div', { class: 'btn-row-inline author-end' },
        el('button', { class: 'btn btn-secondary btn-small', type: 'button', onclick: () => { lockAuthor(); renderAuthor(); toast('Verfasser-Bereich gesperrt.', 'info', 2500); } }, icon('lock', { size: 16 }), 'Sperren')),
    );
  }
  function renderLocked() {
    const input = el('input', { class: 'input', type: 'password', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'Verfasser-Code', 'aria-label': 'Verfasser-Code' });
    const msg = el('div', { class: 'form-msg', role: 'status' });
    const btn = el('button', { class: 'btn btn-secondary', type: 'submit' }, 'Entsperren');
    const showWait = () => {
      const li = lockInfo();
      if (li.wait <= 0) { clearInterval(waitTimer); btn.disabled = false; if (msg.dataset.wait) { msg.textContent = 'Du kannst es jetzt noch einmal versuchen.'; delete msg.dataset.wait; } return; }
      btn.disabled = true;
      msg.className = 'form-msg err';
      msg.dataset.wait = '1';
      msg.textContent = `Zu viele falsche Versuche. Bitte warte noch ${fmtWait(li.wait)}.`;
    };
    setKids(authorCard,
      el('h2', { class: 'card-title' }, icon('lock', { size: 18 }), ' Verfasser'),
      el('p', { class: 'muted small', text: 'Nur für den Verfasser der App: Mit dem geheimen Code lässt sich Spielgeld aufladen – auch auf dem Gerät eines Freundes. Der Code ist nirgends im Klartext gespeichert.' }),
      el('form', {
        class: 'author-row',
        onsubmit: async (e) => {
          e.preventDefault();
          if (lockInfo().wait > 0) return showWait();
          const code = input.value;
          if (!code.trim()) return;
          btn.disabled = true;
          msg.className = 'form-msg';
          msg.textContent = 'Prüfe …';
          let ok = false;
          try { ok = await checkCode(code); } catch { ok = false; }
          input.value = '';
          if (ok) {
            noteSuccess();
            unlockAuthor();
            renderAuthor();
            toast('Verfasser-Bereich entsperrt.', 'success', 2500);
            return;
          }
          const r = noteFail();
          btn.disabled = false;
          msg.className = 'form-msg err';
          if (r.wait) { msg.textContent = ''; showWait(); waitTimer = setInterval(showWait, 1000); } else msg.textContent = `Falscher Code. Noch ${3 - r.fails} ${3 - r.fails === 1 ? 'Versuch' : 'Versuche'}, dann gibt es eine Wartezeit.`;
        },
      }, input, btn),
      msg,
    );
    if (lockInfo().wait > 0) { showWait(); waitTimer = setInterval(showWait, 1000); }
  }
  renderAuthor();

  // Info / Status
  const statusBox = el('div', { class: 'muted small' });
  function renderStatus() {
    const u = api.usage();
    const st = api.getStatus();
    setKids(statusBox, 
      el('div', { text: api.fhViaServer() ? `Finnhub: über den Spiel-Server · ${u.finnhubLastMinute} Abrufe von diesem Gerät in der letzten Minute.` : `Finnhub: ${u.finnhubLastMinute} von max. ${api.FINNHUB_PER_MINUTE} Abrufen in der letzten Minute (Limit 60).` }),
      el('div', { text: api.fhViaServer() ? 'Live-Verbindung: nicht nötig – über den Spiel-Server kommen sichtbare Kurse etwa alle 8 Sekunden.' : `Live-Verbindung: ${st.live.code === 'ok' ? 'verbunden' : st.live.code === 'connecting' ? 'verbindet …' : market.isRegular() ? 'bereit – startet, sobald Kurse angezeigt werden' : 'aus (läuft während der US-Börsenzeit, für Krypto rund um die Uhr)'}` }),
      el('div', { text: api.tdViaServer() ? 'Twelve Data: über den Spiel-Server (zwischengespeichert, für alle Mitspieler gemeinsam).' : `Twelve Data heute: ${u.twelveToday} von ${api.TWELVE_PER_DAY} Abrufen.` }),
    );
  }
  renderStatus();
  const statusTimer = setInterval(renderStatus, 3000);

  const aboutCard = el('section', { class: 'card' },
    el('h2', { class: 'card-title', text: 'Über die App' }),
    el('p', { class: 'muted small' }, 'Kurse: Finnhub (Echtzeit, US-Börse) · Kursverläufe: Twelve Data. Alle Zeiten in deutscher Zeit. ', infoBtn('daten')),
    statusBox,
    el('p', { class: 'muted small', text: 'Nur ein Spiel mit Spielgeld – keine Anlageberatung.' }),
    legalNotice(),
    el('p', { class: 'muted small', text: `Version ${version}` }),
  );

  addKids(root, 
    el('h1', { class: 'page-title', text: 'Einstellungen' }),
    el('div', { class: 'settings-grid' },
      el('div', {}, modeCard, keysCard, rulesCard),
      el('div', {}, inviteCard, saveCard, helpCard, authorCard, aboutCard),
    ),
  );
  return { keepOnGame: true, destroy: () => { clearInterval(statusTimer); clearInterval(waitTimer); clearTimeout(lockTimer); } };
}

// Rechtliche Hinweise: Gesetzestext (amtliches Werk, § 5 UrhG) + was das für die App bedeutet
const WPHG_URL = 'https://www.gesetze-im-internet.de/wphg/__2.html';
const WPHG_ANLAGEBERATUNG = 'die Abgabe von persönlichen Empfehlungen im Sinne des Artikels 9 der Delegierten Verordnung (EU) 2017/565 an Kunden oder deren Vertreter, die sich auf Geschäfte mit bestimmten Finanzinstrumenten beziehen, sofern die Empfehlung auf eine Prüfung der persönlichen Umstände des Anlegers gestützt oder als für ihn geeignet dargestellt wird und nicht ausschließlich über Informationsverbreitungskanäle oder für die Öffentlichkeit bekannt gegeben wird (Anlageberatung).';
const LEGAL_POINTS = [
  ['Keine Anlageberatung.', 'Das Börsenspiel gibt keine persönlichen Empfehlungen, prüft nicht deine persönlichen Umstände und stellt keinen Wert als für dich geeignet dar. Lexikon, Statistiken und Vergleiche sind allgemeine Informationen für alle Nutzer – also genau das, was das Gesetz von der Anlageberatung ausnimmt.'],
  ['Nur Spielgeld.', 'Es wird kein echtes Geld angelegt und keine echte Order an eine Börse geschickt. Gewinne und Verluste im Spiel sind nicht real und können nicht ausgezahlt werden.'],
  ['Kurse ohne Gewähr.', 'Die Kurse kommen von Finnhub und Twelve Data. Trotz sorgfältiger Prüfung können sie verzögert, unvollständig oder fehlerhaft sein. Für ihre Richtigkeit wird keine Haftung übernommen.'],
  ['Vergangenheit ist kein Versprechen.', 'Frühere Wertentwicklungen sind kein verlässlicher Hinweis auf künftige Ergebnisse. Echte Geldanlagen in Aktien, ETFs und Kryptowährungen sind mit Risiken bis hin zum Totalverlust verbunden.'],
  ['Echte Entscheidungen.', 'Bevor du echtes Geld anlegst, informiere dich unabhängig und lass dich bei Bedarf von einer zugelassenen Beratung unterstützen.'],
  ['Deine Daten.', 'Spielstand und API-Schlüssel werden nur auf deinem Gerät gespeichert. Es gibt kein Konto und kein Tracking. Die App wird über GitHub Pages ausgeliefert; Kursabfragen gehen direkt an Finnhub und Twelve Data.'],
  ['Marken.', 'Namen und Logos von Unternehmen, ETFs und Indizes (z. B. S&P 500, Nasdaq-100, Dow Jones, MSCI World) gehören ihren jeweiligen Inhabern. Es besteht keine Verbindung zu ihnen.'],
];
function legalNotice() {
  return el('details', { class: 'legal' },
    el('summary', { class: 'legal-sum' }, 'Rechtliche Hinweise', icon('chevron', { size: 16 })),
    el('div', { class: 'legal-body' },
      el('p', { class: 'legal-lead', text: 'Was „Anlageberatung“ ist, legt das Wertpapierhandelsgesetz fest:' }),
      el('figure', { class: 'legal-quote' },
        el('blockquote', {},
          el('p', { text: 'Wertpapierdienstleistungen im Sinne dieses Gesetzes sind […]' }),
          el('p', {}, el('span', { class: 'legal-nr', text: '10. ' }), WPHG_ANLAGEBERATUNG)),
        el('figcaption', {}, '§ 2 Abs. 8 Satz 1 Nr. 10 Wertpapierhandelsgesetz (WpHG) – ',
          el('a', { class: 'link', href: WPHG_URL, target: '_blank', rel: 'noopener noreferrer', text: 'gesetze-im-internet.de' }))),
      el('h3', { class: 'legal-h', text: 'Was das für das Börsenspiel bedeutet' }),
      el('ul', { class: 'legal-list' }, LEGAL_POINTS.map(([b, t]) => el('li', {}, el('strong', { text: b }), ` ${t}`))),
      el('p', { class: 'legal-sign', text: `Verfasser und Inhaber: Paul Männer · © ${Math.max(2026, new Date().getFullYear())}` }),
    ),
  );
}
