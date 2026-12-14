// US-Börsenzeiten (NYSE/Nasdaq) – berechnet in New Yorker Zeit, angezeigt in deutscher Zeit.
// Quelle für Feiertage: NYSE-Kalender (fest hinterlegt) + Finnhub /stock/market-holiday (falls verfügbar).

import { TZ_NY, lsGet, lsSet, fmtClock, fmtWhen } from './util.js';

const OPEN_MIN = 9 * 60 + 30; // 09:30 New York
const CLOSE_MIN = 16 * 60; // 16:00 New York
const PRE_START = 4 * 60; // Vorbörse ab 04:00
const POST_END = 20 * 60; // Nachbörse bis 20:00

// Ganztägig geschlossen
const HOLIDAYS = {
  '2026-01-01': 'Neujahr',
  '2026-01-19': 'Martin Luther King Day',
  '2026-02-16': 'Presidents Day',
  '2026-04-03': 'Karfreitag',
  '2026-05-25': 'Memorial Day',
  '2026-06-19': 'Juneteenth',
  '2026-07-03': 'Unabhängigkeitstag',
  '2026-09-07': 'Labor Day',
  '2026-11-26': 'Thanksgiving',
  '2026-12-25': 'Weihnachten',
  '2027-01-01': 'Neujahr',
  '2027-01-18': 'Martin Luther King Day',
  '2027-02-15': 'Presidents Day',
  '2027-03-26': 'Karfreitag',
  '2027-05-31': 'Memorial Day',
  '2027-06-18': 'Juneteenth',
  '2027-07-05': 'Unabhängigkeitstag',
  '2027-09-06': 'Labor Day',
  '2027-11-25': 'Thanksgiving',
  '2027-12-24': 'Weihnachten',
};
// Verkürzte Handelstage (Schluss 13:00 New York)
const EARLY = {
  '2026-11-27': 'Tag nach Thanksgiving',
  '2026-12-24': 'Heiligabend',
  '2027-11-26': 'Tag nach Thanksgiving',
};

const NAMES_DE = {
  "new year's day": 'Neujahr',
  'martin luther king jr. day': 'Martin Luther King Day',
  "washington's birthday": 'Presidents Day',
  'presidents day': 'Presidents Day',
  'good friday': 'Karfreitag',
  'memorial day': 'Memorial Day',
  'juneteenth': 'Juneteenth',
  'juneteenth national independence day': 'Juneteenth',
  'independence day': 'Unabhängigkeitstag',
  'labor day': 'Labor Day',
  'thanksgiving day': 'Thanksgiving',
  'christmas': 'Weihnachten',
  'christmas day': 'Weihnachten',
};

const HOLI_KEY = 'boersenspiel.market.holidays';
let remoteHolidays = lsGet(HOLI_KEY, null); // { fetchedAt, days: { 'YYYY-MM-DD': { name, closeMin|null } } }
let remoteStatus = null; // { fetchedAt, state }

const partsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ_NY, hourCycle: 'h23', weekday: 'short',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
});

export function nyParts(ms) {
  const o = {};
  for (const p of partsFmt.formatToParts(new Date(ms))) o[p.type] = p.value;
  return {
    y: +o.year, m: +o.month, d: +o.day,
    h: (+o.hour) % 24, mi: +o.minute, s: +o.second,
    key: `${o.year}-${o.month}-${o.day}`,
  };
}

function nyOffset(ms) {
  const p = nyParts(ms);
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000;
}

// Wandelt eine New Yorker Uhrzeit in einen Zeitstempel (ms) um – sommerzeitsicher.
export function nyToUtc(y, m, d, h = 0, mi = 0) {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  let t = guess - nyOffset(guess);
  t = guess - nyOffset(t);
  return t;
}

const pad = (n) => String(n).padStart(2, '0');

export function dayInfo(y, m, d) {
  const key = `${y}-${pad(m)}-${pad(d)}`;
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const weekend = wd === 0 || wd === 6;
  const remote = remoteHolidays?.days?.[key];
  let holidayName = null;
  let closeMin = CLOSE_MIN;
  if (remote) {
    if (remote.closeMin == null) holidayName = remote.name;
    else closeMin = remote.closeMin;
  } else if (HOLIDAYS[key]) {
    holidayName = HOLIDAYS[key];
  } else if (EARLY[key]) {
    closeMin = 13 * 60;
  }
  return { key, weekend, holidayName, trading: !weekend && !holidayName, closeMin };
}

function localSession(ms) {
  const p = nyParts(ms);
  const di = dayInfo(p.y, p.m, p.d);
  const mins = p.h * 60 + p.mi + p.s / 60;
  const postEnd = di.closeMin < CLOSE_MIN ? 17 * 60 : POST_END;
  let state = 'closed';
  if (di.trading) {
    if (mins >= PRE_START && mins < OPEN_MIN) state = 'pre';
    else if (mins >= OPEN_MIN && mins < di.closeMin) state = 'regular';
    else if (mins >= di.closeMin && mins < postEnd) state = 'post';
  }
  // Zeitpunkt des letzten Wechsels (für den Abgleich mit Finnhub)
  const bounds = di.trading ? [PRE_START, OPEN_MIN, di.closeMin, postEnd] : [0];
  const passed = bounds.filter((b) => b <= mins);
  const lastBoundary = nyToUtc(p.y, p.m, p.d, Math.floor((passed.at(-1) ?? 0) / 60), (passed.at(-1) ?? 0) % 60);
  return {
    state,
    dateKey: di.key,
    trading: di.trading,
    holiday: di.holidayName,
    weekend: di.weekend,
    early: di.trading && di.closeMin < CLOSE_MIN,
    openMs: di.trading ? nyToUtc(p.y, p.m, p.d, 9, 30) : null,
    closeMs: di.trading ? nyToUtc(p.y, p.m, p.d, Math.floor(di.closeMin / 60), di.closeMin % 60) : null,
    lastBoundary,
  };
}

// Aktuelle Handelsphase: 'regular' | 'pre' | 'post' | 'closed'
export function currentSession(ms = Date.now()) {
  const s = localSession(ms);
  // Finnhub-Status (z. B. bei außerplanmäßigen Schließungen) gilt, solange er frisch ist
  // und seitdem kein planmäßiger Wechsel stattgefunden hat.
  if (remoteStatus && ms - remoteStatus.fetchedAt < 6 * 60e3 && remoteStatus.fetchedAt > s.lastBoundary + 60e3) {
    if (remoteStatus.state !== s.state) return { ...s, state: remoteStatus.state, remote: true };
  }
  return s;
}

export function isRegular(ms = Date.now()) {
  return currentSession(ms).state === 'regular';
}

export function nextOpen(ms = Date.now()) {
  const p = nyParts(ms);
  for (let i = 0; i < 14; i++) {
    const dt = new Date(Date.UTC(p.y, p.m - 1, p.d + i));
    const y = dt.getUTCFullYear();
    const m = dt.getUTCMonth() + 1;
    const d = dt.getUTCDate();
    const di = dayInfo(y, m, d);
    if (!di.trading) continue;
    const open = nyToUtc(y, m, d, 9, 30);
    if (open > ms) return open;
  }
  return null;
}

// Text für die Statusanzeige (deutsche Zeit)
export function statusInfo(ms = Date.now()) {
  const s = currentSession(ms);
  const next = nextOpen(ms);
  const nextTxt = next ? `öffnet ${fmtWhen(next)}` : '';
  switch (s.state) {
    case 'regular':
      return {
        ...s, tone: 'open', label: 'Börse offen',
        short: 'Offen',
        detail: `bis ${fmtClock(s.closeMs, false)} Uhr${s.early ? ' (verkürzt)' : ''}`,
      };
    case 'pre':
      return { ...s, tone: 'pre', label: 'Vorbörse', short: 'Vorbörse', detail: `Handel ab ${fmtClock(s.openMs, false)} Uhr` };
    case 'post':
      return { ...s, tone: 'post', label: 'Nachbörse', short: 'Nachbörse', detail: nextTxt };
    default:
      return {
        ...s, tone: 'closed',
        label: s.holiday ? `Feiertag: ${s.holiday}` : 'Börse geschlossen',
        short: 'Geschlossen',
        detail: nextTxt,
      };
  }
}

// Reguläre Handelszeit heute in deutscher Zeit, z. B. "15:30–22:00 Uhr"
export function todayHoursDe(ms = Date.now()) {
  const s = localSession(ms);
  if (!s.trading) return null;
  return `${fmtClock(s.openMs, false)}–${fmtClock(s.closeMs, false)} Uhr`;
}

export function setRemoteStatus(d) {
  if (!d || typeof d.isOpen !== 'boolean') return;
  const map = { 'pre-market': 'pre', regular: 'regular', 'post-market': 'post' };
  const state = d.isOpen ? (map[d.session] || 'regular') : (map[d.session] || 'closed');
  remoteStatus = { fetchedAt: Date.now(), state, holiday: d.holiday || null };
}

export function setRemoteHolidays(list) {
  if (!Array.isArray(list) || !list.length) return;
  const days = {};
  for (const h of list) {
    if (!h?.atDate) continue;
    let closeMin = null;
    const m = /(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/.exec(h.tradingHour || '');
    if (m) closeMin = +m[3] * 60 + +m[4];
    const name = NAMES_DE[String(h.eventName || '').toLowerCase()] || h.eventName || 'Feiertag';
    days[h.atDate] = { name, closeMin };
  }
  remoteHolidays = { fetchedAt: Date.now(), days };
  lsSet(HOLI_KEY, remoteHolidays);
}

export function holidaysFetchedAt() {
  return remoteHolidays?.fetchedAt || 0;
}
