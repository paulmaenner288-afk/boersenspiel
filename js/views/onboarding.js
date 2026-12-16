// Erster Start: Einladung annehmen oder eigene Schlüssel eingeben (nur lokal gespeichert), dann Startkapital wählen.

import { el, icon, fmtMoney, fmtPrice, parseNum, setKids, addKids } from '../util.js';
import * as api from '../api.js';
import { createGame, hasGame, parseImport, replaceGame, recordSnapshot } from '../store.js';
import { toast } from '../ui.js';
import { LEXICON } from '../lexicon.js';

const CAPITALS = [1000, 5000, 10000, 25000, 100000];

export function render(root, { done }) {
  let step = !api.hasFinnhub() ? 'welcome' : !hasGame() ? 'game' : 'done';
  const firstRun = !api.hasFinnhub();
  const box = el('div', { class: 'onboarding' });
  addKids(root, box);

  function show(s) {
    step = s;
    setKids(box, 
      s === 'welcome' ? welcome() : s === 'invite' ? inviteStep() : s === 'finnhub' ? keyStep('finnhub') : s === 'twelve' ? keyStep('twelve') : gameStep(),
    );
    box.querySelector('h1')?.focus?.();
    window.scrollTo(0, 0);
  }

  function stepLabel(n) {
    return firstRun && !api.fhViaServer() ? el('div', { class: 'step-label', text: `Schritt ${n} von 3` }) : null;
  }

  function welcome() {
    return el('section', { class: 'card ob-card' },
      el('img', { class: 'ob-icon', src: 'icons/icon-192.png', alt: '', width: 88, height: 88 }),
      el('h1', { tabindex: '-1', text: 'Willkommen beim Börsenspiel' }),
      el('p', { class: 'lead', text: 'Investiere Spielgeld in echte Aktien und ETFs – zu echten Kursen der US-Börse. Ohne Risiko, aber mit echtem Börsengefühl.' }),
      el('ul', { class: 'ob-list' },
        el('li', {}, icon('trend'), el('span', { text: 'Echtzeitkurse direkt von der Börse (über Finnhub)' })),
        el('li', {}, icon('lock'), el('span', { text: 'Dein Spielstand bleibt auf diesem Gerät' })),
        el('li', {}, icon('book'), el('span', { text: `Erklärungen überall, wo du das „i“ siehst – und ein Lexikon mit ${LEXICON.length} Begriffen` })),
      ),
      el('div', { class: 'ob-actions' },
        el('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: () => show('invite') }, 'Ich habe eine Einladung'),
        el('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: () => show('finnhub') }, 'Mit eigenen API-Schlüsseln starten'),
      ),
    );
  }

  // Einladungslink einfügen (z. B. wenn die App vom Home-Bildschirm aus zum ersten Mal startet)
  function inviteStep() {
    const input = el('input', {
      class: 'input', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      placeholder: 'Einladungslink einfügen', 'aria-label': 'Einladungslink',
    });
    const msg = el('div', { class: 'form-msg', role: 'status', 'aria-live': 'polite' });
    const submit = el('button', { class: 'btn btn-primary btn-block', type: 'submit' }, 'Einladung annehmen');
    async function accept() {
      const code = api.parseInvite(input.value);
      if (!code) { msg.className = 'form-msg err'; msg.textContent = 'Das sieht nicht wie ein Einladungslink aus. Kopiere den ganzen Link aus der Nachricht.'; return; }
      submit.disabled = true;
      msg.className = 'form-msg';
      msg.textContent = 'Prüfe die Einladung …';
      try {
        await api.testInvite(code);
        api.setServer({ url: api.DEFAULT_SERVER, invite: code });
        msg.className = 'form-msg ok';
        msg.textContent = 'Einladung angenommen! Die Kurse kommen jetzt über den Spiel-Server.';
        setTimeout(() => (hasGame() ? done() : show('game')), 900);
      } catch (e) {
        msg.className = 'form-msg err';
        msg.textContent = e.message;
      } finally {
        submit.disabled = false;
      }
    }
    const pasteBtn = navigator.clipboard?.readText
      ? el('button', {
        class: 'btn btn-secondary btn-small', type: 'button',
        onclick: async () => {
          try {
            input.value = (await navigator.clipboard.readText()).trim();
            if (api.parseInvite(input.value)) accept();
          } catch { input.focus(); }
        },
      }, 'Einfügen')
      : null;
    return el('section', { class: 'card ob-card' },
      el('h1', { tabindex: '-1', text: 'Einladung annehmen' }),
      el('p', { class: 'lead', text: 'Mit einer Einladung spielst du ohne eigene API-Schlüssel: Die Kurse kommen über den Spiel-Server der Person, die dich eingeladen hat.' }),
      el('form', { class: 'stack', onsubmit: (e) => { e.preventDefault(); accept(); } },
        el('div', { class: 'key-field' }, input, pasteBtn),
        msg,
        submit,
        el('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: () => show('welcome') }, 'Zurück'),
      ),
    );
  }

  function keyStep(which) {
    const isFh = which === 'finnhub';
    const input = el('input', {
      class: 'input', type: 'password', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      inputmode: 'text', placeholder: isFh ? 'Finnhub-API-Schlüssel' : 'Twelve-Data-API-Schlüssel', 'aria-label': 'API-Schlüssel',
      value: isFh ? api.getKeys().finnhub : api.getKeys().twelve,
    });
    const showBtn = el('button', {
      class: 'btn btn-secondary btn-small', type: 'button',
      onclick: () => { input.type = input.type === 'password' ? 'text' : 'password'; showBtn.textContent = input.type === 'password' ? 'Zeigen' : 'Verbergen'; },
    }, 'Zeigen');
    const msg = el('div', { class: 'form-msg', role: 'status', 'aria-live': 'polite' });
    const submit = el('button', { class: 'btn btn-primary btn-block', type: 'submit' }, 'Prüfen und weiter');
    const form = el('form', {
      class: 'stack',
      onsubmit: async (e) => {
        e.preventDefault();
        const key = api.cleanKey(input.value);
        if (!key) { msg.className = 'form-msg err'; msg.textContent = 'Bitte füge zuerst deinen Schlüssel ein.'; return; }
        const mix = api.keyMixup(isFh ? 'finnhub' : 'twelve', key);
        if (mix) { msg.className = 'form-msg err'; msg.textContent = mix; return; }
        submit.disabled = true;
        msg.className = 'form-msg';
        msg.textContent = 'Prüfe den Schlüssel …';
        try {
          if (isFh) {
            const q = await api.testFinnhubKey(key);
            api.setKey('finnhub', key);
            msg.className = 'form-msg ok';
            msg.textContent = `Verbunden! Apple kostet gerade ${fmtPrice(q.price)}.`;
            setTimeout(() => {
              if (firstRun) show('twelve');
              else if (hasGame()) done();
              else show('game');
            }, 900);
          } else {
            await api.testTwelveKey(key);
            api.setKey('twelve', key);
            msg.className = 'form-msg ok';
            msg.textContent = 'Verbunden! Kursverläufe sind jetzt verfügbar.';
            setTimeout(() => (hasGame() ? done() : show('game')), 900);
          }
        } catch (err) {
          msg.className = 'form-msg err';
          msg.textContent = err.code === 'auth' ? 'Dieser Schlüssel wurde abgelehnt. Bitte prüfe, ob du ihn vollständig kopiert hast.' : err.message;
        } finally {
          submit.disabled = false;
        }
      },
    },
    el('div', { class: 'key-field' }, input, showBtn),
    msg,
    submit,
    !isFh ? el('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: () => (hasGame() ? done() : show('game')) }, 'Überspringen – ohne Charts spielen') : null,
    );
    return el('section', { class: 'card ob-card' },
      stepLabel(isFh ? 1 : 2),
      el('h1', { tabindex: '-1', text: isFh ? 'Finnhub-Schlüssel eingeben' : 'Schlüssel für Kursverläufe' }),
      isFh
        ? el('p', { class: 'lead', text: 'Die App holt die echten Kurse von Finnhub. Dafür brauchst du einen kostenlosen API-Schlüssel:' })
        : el('p', { class: 'lead', text: 'Optional: Für Charts (1 Tag bis 1 Jahr) nutzt die App Twelve Data, weil Finnhub Kursverläufe nur im Bezahltarif anbietet.' }),
      el('ol', { class: 'ob-steps' },
        el('li', {}, el('a', { href: isFh ? 'https://finnhub.io/register' : 'https://twelvedata.com/register', target: '_blank', rel: 'noopener noreferrer' }, isFh ? 'finnhub.io' : 'twelvedata.com', icon('external', { size: 14 })), ' öffnen und kostenlos registrieren.'),
        el('li', { text: isFh ? 'Im Dashboard den „API Key“ kopieren.' : 'Im Dashboard unter „API Keys“ den Schlüssel kopieren.' }),
        el('li', { text: 'Hier einfügen und prüfen.' }),
      ),
      form,
      el('p', { class: 'privacy' }, icon('lock', { size: 16 }), el('span', { text: 'Der Schlüssel wird nur auf diesem Gerät gespeichert – nicht im Code, nicht auf GitHub und nicht im exportierten Spielstand.' })),
    );
  }

  function gameStep() {
    let capital = 10000;
    const custom = el('input', {
      class: 'input', inputmode: 'decimal', autocomplete: 'off', placeholder: 'z. B. 50.000', 'aria-label': 'Eigener Betrag in Dollar',
      oninput: () => {
        const v = parseNum(custom.value);
        if (v > 0) { capital = v; chips.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false')); }
        updateBtn();
      },
    });
    const chips = el('div', { class: 'cap-grid', role: 'group', 'aria-label': 'Startkapital' },
      ...CAPITALS.map((c) => el('button', {
        class: 'chip cap-btn', type: 'button', 'aria-pressed': String(c === capital),
        onclick: (e) => {
          capital = c;
          custom.value = '';
          chips.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
          e.currentTarget.setAttribute('aria-pressed', 'true');
          updateBtn();
        },
      }, fmtMoney(c, { decimals: 0 }))),
    );
    const startBtn = el('button', { class: 'btn btn-primary btn-block', type: 'button' });
    const err = el('div', { class: 'form-msg err', role: 'alert' });
    function updateBtn() {
      const ok = capital >= 100 && capital <= 100_000_000;
      startBtn.disabled = !ok;
      startBtn.textContent = ok ? `Mit ${fmtMoney(capital, { decimals: 0 })} starten` : 'Betrag zwischen 100 $ und 100 Mio. $';
    }
    updateBtn();
    startBtn.addEventListener('click', () => {
      createGame(capital);
      // S&P-500-Startwert für den späteren Vergleich festhalten
      api.fetchQuote('SPY', { priority: 40 }).then((q) => recordSnapshot({ total: capital, cash: capital, spy: q.price }, { force: true })).catch(() => {});
      toast(`Spiel gestartet mit ${fmtMoney(capital, { decimals: 0 })} Spielgeld. Viel Erfolg!`, 'success');
      done();
    });
    const fileInput = el('input', { type: 'file', accept: 'application/json,.json', hidden: true });
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      try {
        const g = parseImport(await f.text());
        replaceGame(g);
        toast('Spielstand importiert.', 'success');
        done();
      } catch (e) {
        err.textContent = e.message;
      }
      fileInput.value = '';
    });
    return el('section', { class: 'card ob-card' },
      stepLabel(3),
      el('h1', { tabindex: '-1', text: 'Mit wie viel Spielgeld startest du?' }),
      el('p', { class: 'lead', text: 'Das ist dein Startkapital in US-Dollar. Du kannst das Spiel später jederzeit neu starten.' }),
      el('div', { class: 'ob-capital' },
        chips,
        el('label', { class: 'field' }, el('span', { class: 'field-label', text: 'Oder eigener Betrag' }), custom),
        startBtn,
        el('div', { class: 'divider' }, el('span', { text: 'oder' })),
        el('button', { class: 'btn btn-secondary btn-block', type: 'button', onclick: () => fileInput.click() }, icon('upload', { size: 18 }), 'Spielstand von anderem Gerät importieren'),
        fileInput,
        err,
      ),
      installNote(),
    );
  }

  // Nach einer Einladung im Browser: Hinweis zum Installieren. Auf iPad/iPhone hat die installierte
  // App einen eigenen Speicher – dort wird der Einladungslink dann einmal eingefügt.
  function installNote() {
    const srv = api.getServer();
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    if (!srv || !api.fhViaServer() || standalone) return null;
    const copyBtn = el('button', {
      class: 'btn btn-secondary btn-small', type: 'button',
      onclick: async () => {
        try {
          await navigator.clipboard.writeText(api.inviteLink(srv.invite));
          copyBtn.textContent = 'Kopiert ✓';
        } catch {
          copyBtn.textContent = 'Kopieren ging nicht';
        }
      },
    }, 'Einladungslink kopieren');
    return el('div', { class: 'ob-install' },
      el('strong', { text: 'Tipp: Als App installieren' }),
      el('p', { text: 'iPad/iPhone: Teilen → „Zum Home-Bildschirm“. Mac (Safari): Ablage → „Zum Dock hinzufügen“. Fragt die installierte App nach einer Einladung, tippe auf „Ich habe eine Einladung“ und dann auf „Einfügen“ – kopiere den Link vorher hier:' }),
      copyBtn,
    );
  }

  if (step === 'done') done();
  else show(step);
  return {};
}
