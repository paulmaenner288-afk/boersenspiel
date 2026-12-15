// Datenschicht: Finnhub (Echtzeitkurse per REST + WebSocket) und Twelve Data (Kursverläufe).
// Grundsätze: Limits einhalten, nur echte Daten anzeigen, Fehler klar melden – niemals Kurse erfinden.

import { emit, lsGet, lsSet } from './util.js';
import * as market from './market.js';
import { isCrypto, cryptoCode } from './symbols.js';

// Krypto: intern „BTC-USD“, bei Finnhub die Börse Coinbase („COINBASE:BTC-USD“), bei Twelve Data „BTC/USD“.
export function fhSymbol(sym) {
  return isCrypto(sym) ? `COINBASE:${sym}` : sym;
}
function fromFh(s) {
  return String(s || '').replace(/^COINBASE:/, '');
}

const FH = 'https://finnhub.io/api/v1';
const FH_WS = 'wss://ws.finnhub.io';
const TD = 'https://api.twelvedata.com';

const KEYS_LS = 'boersenspiel.keys';
const QUOTES_LS = 'boersenspiel.quotes';
const PROFILES_LS = 'boersenspiel.profiles';
const HIST_LS = 'boersenspiel.history-cache';
const TD_USAGE_LS = 'boersenspiel.twelvedata-usage';
const SERVER_LS = 'boersenspiel.server';

// Spiel-Server (Cloudflare Worker): hält die Schlüssel, eingeladene Geräte brauchen keine eigenen.
// Die Adresse ist kein Geheimnis; Zugang gibt es nur mit dem Einladungscode.
export const DEFAULT_SERVER = 'https://boersenspiel.paulmaenner288.workers.dev';
const INVITE_MSG = 'boersenspiel-einladung-v1';

// Finnhub erlaubt 60 Abrufe/Minute (und 30/Sekunde). Wir bleiben mit Puffer darunter.
export const FINNHUB_PER_MINUTE = 50;
// Twelve Data (gratis): 8 Abrufe/Minute, 800/Tag.
export const TWELVE_PER_MINUTE = 7;
export const TWELVE_PER_DAY = 800;

export class ApiError extends Error {
  constructor(code, message, source) {
    super(message);
    this.code = code;
    this.source = source;
  }
}

const MSG = {
  offline: 'Keine Internetverbindung. Angezeigt werden die zuletzt geladenen Kurse mit ihrer Uhrzeit. Kaufen und Verkaufen geht erst wieder online.',
  network: 'Finnhub ist gerade nicht erreichbar. Die App versucht es automatisch erneut.',
  auth: 'Finnhub hat deinen API-Schlüssel abgelehnt. Bitte prüfe ihn in den Einstellungen.',
  limit: 'Abruf-Limit von Finnhub erreicht (60 pro Minute). Neue Kurse kommen gleich automatisch.',
  nokey: 'Es ist noch kein Finnhub-Schlüssel hinterlegt.',
  invite: 'Deine Einladung gilt nicht mehr. Bitte lass dir einen neuen Einladungslink schicken.',
  serverAuth: 'Der Spiel-Server hat gerade ein Problem mit seinem Zugang zu den Kursen. Bitte gib der Person Bescheid, die dich eingeladen hat.',
  serverDown: 'Der Spiel-Server ist gerade nicht erreichbar. Die App versucht es automatisch erneut.',
};

// ---------------- Schlüssel (nur lokal auf diesem Gerät) ----------------
let keys = lsGet(KEYS_LS, {}) || {};
export function getKeys() {
  return { finnhub: keys.finnhub || '', twelve: keys.twelve || '' };
}
// Eingefügte Schlüssel säubern (Leerzeichen/Zeilenumbrüche beim Kopieren).
export function cleanKey(value) {
  return String(value || '').replace(/\s+/g, '');
}
// Hinweis, wenn jemand den Schlüssel des anderen Dienstes einfügt.
export function keyMixup(name, value) {
  const other = name === 'finnhub' ? keys.twelve : keys.finnhub;
  if (!other || cleanKey(value) !== other) return '';
  return name === 'finnhub'
    ? 'Das ist dein Twelve-Data-Schlüssel. Hier gehört der Schlüssel von finnhub.io hin.'
    : 'Das ist dein Finnhub-Schlüssel. Für Charts brauchst du einen eigenen, kostenlosen Schlüssel von twelvedata.com.';
}
export function setKey(name, value) {
  const v = cleanKey(value);
  keys = { ...keys };
  if (v) keys[name] = v;
  else delete keys[name];
  lsSet(KEYS_LS, keys);
  if (name === 'finnhub') {
    setStatus('finnhub', v ? 'ok' : 'nokey', v ? '' : MSG.nokey);
    live.restart();
  } else {
    setStatus('twelve', 'ok');
  }
  emit('keys', getKeys());
}
// ---------------- Einladung / Spiel-Server ----------------
let server = lsGet(SERVER_LS, null);
if (!server?.url || !server?.invite) server = null;
export function getServer() {
  return server ? { ...server } : null;
}
export function setServer(value) {
  server = value?.url && value?.invite ? { url: String(value.url).replace(/\/+$/, ''), invite: String(value.invite), at: value.at || Date.now() } : null;
  if (server) lsSet(SERVER_LS, server);
  else localStorage.removeItem(SERVER_LS);
  if (!keys.finnhub) setStatus('finnhub', server ? 'ok' : 'nokey', server ? '' : MSG.nokey);
  emit('keys', getKeys());
}
// Läuft der Abruf über den Server? Eigene Schlüssel haben Vorrang (schneller, mit Live-Kursen).
export const fhViaServer = () => !keys.finnhub && !!server;
export const tdViaServer = () => !keys.twelve && !!server;
export const hasFinnhub = () => !!keys.finnhub || !!server;
export const hasTwelve = () => !!keys.twelve || !!server;

// Einladungscode aus einem eigenen Finnhub-Schlüssel (gleiche Rechnung wie auf dem Server).
export async function inviteCodeFor(finnhubKey = keys.finnhub) {
  if (!finnhubKey) return '';
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey('raw', enc.encode(finnhubKey), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(INVITE_MSG)));
  return btoa(String.fromCharCode(...sig)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, 16);
}
// Einladungslink: …/#/einladung/<code> – der Teil nach # wird nie an GitHub geschickt.
export function inviteLink(code) {
  const base = location.href.split('#')[0].replace(/\?.*$/, '');
  return `${base}#/einladung/${code}`;
}
// Code aus einem eingefügten Link oder dem reinen Code lesen
export function parseInvite(text) {
  const s = String(text || '').trim();
  const m = /#\/einladung\/([A-Za-z0-9_-]{12,64})/.exec(s) || /^([A-Za-z0-9_-]{12,64})$/.exec(s);
  return m ? m[1] : '';
}
// Einladung prüfen (1 Abruf beim Server, ohne Kurs-Limit)
export async function testInvite(code, url = DEFAULT_SERVER) {
  let res;
  try {
    res = await fetchWithTimeout(`${url.replace(/\/+$/, '')}/ping`, 12000, { 'X-Invite': code });
  } catch {
    throw new ApiError(navigator.onLine ? 'network' : 'offline', navigator.onLine ? MSG.serverDown : MSG.offline, 'server');
  }
  if (res.status === 403) throw new ApiError('invite', 'Diese Einladung ist ungültig. Bitte lass dir den Link noch einmal schicken.', 'server');
  if (!res.ok) throw new ApiError('server', `Der Spiel-Server meldet einen Fehler (${res.status}).`, 'server');
  return res.json();
}
export async function serverInfo() {
  if (!server) return null;
  try {
    const res = await fetchWithTimeout(`${server.url}/ping`, 8000, { 'X-Invite': server.invite });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// ---------------- Status ----------------
const status = {
  finnhub: { code: keys.finnhub ? 'ok' : 'nokey', message: keys.finnhub ? '' : MSG.nokey },
  twelve: { code: 'ok', message: '' },
  live: { code: 'off', message: '' },
};
function setStatus(src, code, message = '', extra = {}) {
  const prev = status[src];
  if (prev.code === code && prev.message === message && !extra.until) return;
  status[src] = { code, message, at: Date.now(), ...extra };
  emit('apistatus', getStatus());
}
export function getStatus() {
  return { finnhub: { ...status.finnhub }, twelve: { ...status.twelve }, live: { ...status.live } };
}

// ---------------- Abruf-Begrenzer ----------------
export class RateLimiter {
  constructor(perMinute, perSecond) {
    this.perMinute = perMinute;
    this.perSecond = perSecond;
    this.stamps = [];
    this.queue = [];
    this.pausedUntil = 0;
    this.timer = null;
    this.seq = 0;
  }
  run(fn, priority = 0) {
    return new Promise((resolve, reject) => {
      this.queue.push({ fn, priority, resolve, reject, seq: this.seq++ });
      this.queue.sort((a, b) => b.priority - a.priority || a.seq - b.seq);
      this.pump();
    });
  }
  usedLastMinute() {
    const now = Date.now();
    return this.stamps.filter((t) => now - t < 60e3).length;
  }
  pause(ms) {
    this.pausedUntil = Math.max(this.pausedUntil, Date.now() + ms);
  }
  dropBelow(priority, reason) {
    const keep = [];
    for (const j of this.queue) {
      if (j.priority < priority) j.reject(reason);
      else keep.push(j);
    }
    this.queue = keep;
  }
  pump() {
    if (this.timer || !this.queue.length) return;
    const now = Date.now();
    this.stamps = this.stamps.filter((t) => now - t < 60e3);
    let wait = 0;
    if (now < this.pausedUntil) wait = this.pausedUntil - now;
    else if (this.stamps.length >= this.perMinute) wait = 60e3 - (now - this.stamps[0]) + 50;
    else {
      const inSec = this.stamps.filter((t) => now - t < 1000);
      if (inSec.length >= this.perSecond) wait = 1000 - (now - inSec[0]) + 20;
    }
    if (wait > 0) {
      this.timer = setTimeout(() => {
        this.timer = null;
        this.pump();
      }, wait);
      return;
    }
    const job = this.queue.shift();
    this.stamps.push(now);
    Promise.resolve()
      .then(job.fn)
      .then(job.resolve, job.reject)
      .finally(() => this.pump());
    if (this.queue.length) this.pump();
  }
}

const fhLimiter = new RateLimiter(FINNHUB_PER_MINUTE, 20);
const tdLimiter = new RateLimiter(TWELVE_PER_MINUTE, 2);

export function usage() {
  return {
    finnhubLastMinute: fhLimiter.usedLastMinute(),
    finnhubQueue: fhLimiter.queue.length,
    twelveToday: tdUsage().used,
    twelveLastMinute: tdLimiter.usedLastMinute(),
  };
}

async function fetchWithTimeout(url, ms = 12000, headers = undefined) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { cache: 'no-store', signal: ctrl.signal, credentials: 'omit', headers });
  } finally {
    clearTimeout(t);
  }
}

// ---------------- Finnhub REST ----------------
async function fhGet(path, params = {}, { priority = 0, key } = {}) {
  const token = key || keys.finnhub;
  const via = !token && server ? server : null;
  if (!token && !via) throw new ApiError('nokey', MSG.nokey, 'finnhub');
  if (!navigator.onLine) {
    setStatus('finnhub', 'offline', MSG.offline);
    throw new ApiError('offline', MSG.offline, 'finnhub');
  }
  return fhLimiter.run(async () => {
    const url = new URL(via ? `${via.url}/fh${path}` : FH + path);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    if (!via) url.searchParams.set('token', token);
    let res;
    try {
      res = await fetchWithTimeout(url, 12000, via ? { 'X-Invite': via.invite } : undefined);
    } catch {
      const offline = !navigator.onLine;
      const msg = offline ? MSG.offline : via ? MSG.serverDown : MSG.network;
      if (!key) {
        setStatus('finnhub', offline ? 'offline' : 'network', msg);
        fhLimiter.pause(5e3); // kurz durchatmen statt den Dienst mit Wiederholungen zu fluten
      }
      throw new ApiError(offline ? 'offline' : 'network', msg, 'finnhub');
    }
    if (via && res.status === 403 && res.headers.get('X-Invite-Error')) {
      setStatus('finnhub', 'invite', MSG.invite);
      throw new ApiError('invite', MSG.invite, 'finnhub');
    }
    if (res.status === 401 || (via && res.status === 503)) {
      const msg = via ? MSG.serverAuth : MSG.auth;
      if (!key) setStatus('finnhub', 'auth', msg);
      throw new ApiError('auth', msg, 'finnhub');
    }
    if (res.status === 429) {
      const msg = via ? 'Gerade fragen viele Mitspieler gleichzeitig Kurse ab (Finnhub erlaubt 60 pro Minute). Neue Kurse kommen gleich automatisch.' : MSG.limit;
      fhLimiter.pause(via ? 10e3 : 20e3);
      setStatus('finnhub', 'limit', msg, { until: Date.now() + (via ? 10e3 : 20e3) });
      throw new ApiError('limit', msg, 'finnhub');
    }
    if (res.status === 403) {
      throw new ApiError('forbidden', 'Diese Daten sind im kostenlosen Finnhub-Tarif nicht enthalten.', 'finnhub');
    }
    if (!res.ok) {
      const msg = `Finnhub meldet einen Fehler (${res.status}). Die App versucht es automatisch erneut.`;
      if (!key) setStatus('finnhub', 'server', msg);
      throw new ApiError('server', msg, 'finnhub');
    }
    let data;
    try {
      data = await res.json();
    } catch {
      throw new ApiError('server', 'Unerwartete Antwort von Finnhub.', 'finnhub');
    }
    if (!key) setStatus('finnhub', 'ok');
    // Über den Server: Zeitpunkt, zu dem der Server den Kurs bei Finnhub abgerufen hat
    const at = via ? Number(res.headers.get('X-Fetched-At')) : 0;
    if (at > 0 && data && typeof data === 'object') Object.defineProperty(data, '__at', { value: at });
    return data;
  }, priority);
}

// ---------------- Kurse ----------------
const quotes = new Map();
for (const [sym, q] of Object.entries(lsGet(QUOTES_LS, {}) || {})) {
  if (q && Number.isFinite(q.price)) quotes.set(sym, { ...q, sym, restored: true, source: 'saved' });
}
let persistTimer = null;
function persistQuotes() {
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    const o = {};
    for (const [s, q] of quotes) {
      o[s] = { price: q.price, prevClose: q.prevClose, open: q.open, high: q.high, low: q.low, t: q.t, fetchedAt: q.fetchedAt };
    }
    lsSet(QUOTES_LS, o);
  }, 3000);
}

// Kurs-Ereignisse gebündelt (max. ~5x pro Sekunde), damit die Oberfläche flüssig bleibt
const pendingEmit = new Set();
let emitTimer = null;
function queueEmit(sym) {
  pendingEmit.add(sym);
  if (emitTimer) return;
  emitTimer = setTimeout(() => {
    emitTimer = null;
    const syms = [...pendingEmit];
    pendingEmit.clear();
    emit('quotes', syms);
  }, 200);
}

export function getQuote(sym) {
  return quotes.get(sym) || null;
}

export function changeOf(q) {
  if (!q || !q.prevClose || !Number.isFinite(q.price)) return null;
  const abs = q.price - q.prevClose;
  return { abs, pct: abs / q.prevClose };
}

export function normalizeQuote(sym, d, now = Date.now()) {
  if (!d || typeof d.c !== 'number' || !Number.isFinite(d.c) || d.c <= 0 || !d.t) return null;
  const crypto = isCrypto(sym);
  return {
    sym,
    price: d.c,
    prevClose: d.pc > 0 ? d.pc : null,
    open: d.o > 0 ? d.o : null,
    high: d.h > 0 ? d.h : null,
    low: d.l > 0 ? d.l : null,
    // Bei Krypto liefert Coinbase als „t“ nur den Tagesbeginn (00:00 UTC). Der Kurs „c“ ist aber
    // der aktuelle – maßgeblich ist daher der Abrufzeitpunkt.
    t: crypto ? now : d.t * 1000,
    dayStart: crypto ? d.t * 1000 : null,
    fetchedAt: now,
    source: 'rest',
    restored: false,
  };
}

function mergeQuote(q) {
  const cur = quotes.get(q.sym);
  // Ein neuerer Live-Handel (WebSocket) hat Vorrang vor einem älteren REST-Kurs.
  // Krypto: REST-Zeit ist die Uhr dieses Geräts, deshalb zählt dort „vor höchstens 5 s live empfangen“.
  const liveNewer = cur && cur.source === 'live' && !cur.restored
    && (isCrypto(q.sym) ? Date.now() - (cur.liveAt || 0) < 5000 : cur.t > q.t);
  if (liveNewer) {
    quotes.set(q.sym, {
      ...q,
      price: cur.price,
      t: cur.t,
      source: 'live',
      liveAt: cur.liveAt,
      tradeT: cur.tradeT,
      high: Math.max(q.high ?? cur.price, cur.price),
      low: Math.min(q.low ?? cur.price, cur.price),
    });
  } else {
    quotes.set(q.sym, cur?.liveAt ? { ...q, liveAt: cur.liveAt, tradeT: cur.tradeT } : q);
  }
  persistQuotes();
  queueEmit(q.sym);
  return quotes.get(q.sym);
}

const quoteInflight = new Map();
const quoteErrors = new Map(); // sym -> { at, code, message }

export function quoteError(sym) {
  return quoteErrors.get(sym) || null;
}

export function fetchQuote(sym, { priority = 0, fresh = false } = {}) {
  sym = String(sym).toUpperCase();
  if (!fresh && quoteInflight.has(sym)) return quoteInflight.get(sym);
  const p = fhGet('/quote', { symbol: fhSymbol(sym) }, { priority })
    .then((d) => {
      const q = normalizeQuote(sym, d, Math.min(d?.__at || Date.now(), Date.now()));
      if (!q) {
        throw new ApiError('nodata', isCrypto(sym)
          ? `Für ${cryptoCode(sym)} gibt es gerade keinen Kurs von der Krypto-Börse Coinbase.`
          : `Für „${sym}“ liefert Finnhub keinen Kurs. Im Gratis-Tarif gibt es nur US-Aktien, US-ETFs und die Kryptowährungen aus der Liste.`, 'finnhub');
      }
      quoteErrors.delete(sym);
      return mergeQuote(q);
    })
    .catch((e) => {
      quoteErrors.set(sym, { at: Date.now(), code: e.code, message: e.message });
      queueEmit(sym);
      throw e;
    })
    .finally(() => {
      if (quoteInflight.get(sym) === p) quoteInflight.delete(sym);
    });
  quoteInflight.set(sym, p);
  return p;
}

export function isFetching(sym) {
  return quoteInflight.has(sym);
}

// Für Kauf/Verkauf: garantiert frisch abgerufener Kurs (höchste Priorität).
export async function freshQuote(sym) {
  const q = await fetchQuote(sym, { priority: 100, fresh: true });
  return { ...q };
}

// ---------------- Live-Kurse (WebSocket) ----------------
class LiveStream {
  constructor() {
    this.ws = null;
    this.want = new Set();
    this.subs = new Set();
    this.attempt = 0;
    this.timer = null;
    this.stopped = true;
    this.lastTradeAt = 0;
  }
  get connected() {
    return !!this.ws && this.ws.readyState === 1;
  }
  setSymbols(list) {
    this.want = new Set([...list].slice(0, 50)); // Gratis-Tarif: max. 50 Symbole
    this.sync();
  }
  start() {
    this.stopped = false;
    this.connect();
  }
  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    const ws = this.ws;
    this.ws = null;
    this.subs.clear();
    if (ws) {
      try { ws.close(); } catch { /* egal */ }
    }
    setStatus('live', 'off');
  }
  restart() {
    const wasRunning = !this.stopped;
    this.stop();
    if (wasRunning) this.start();
  }
  connect() {
    if (this.stopped || this.ws || !keys.finnhub || !navigator.onLine) return;
    let ws;
    try {
      ws = new WebSocket(`${FH_WS}?token=${encodeURIComponent(keys.finnhub)}`);
    } catch {
      this.retry();
      return;
    }
    this.ws = ws;
    setStatus('live', 'connecting');
    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.attempt = 0;
      this.subs.clear();
      setStatus('live', 'ok');
      this.sync();
    };
    ws.onmessage = (ev) => this.onMessage(ev.data);
    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.ws = null;
      this.subs.clear();
      setStatus('live', 'off');
      if (!this.stopped) this.retry();
    };
    ws.onerror = () => { /* onclose folgt */ };
  }
  retry() {
    clearTimeout(this.timer);
    const delay = Math.min(60e3, 2000 * 2 ** this.attempt++);
    this.timer = setTimeout(() => this.connect(), delay);
  }
  sync() {
    const ws = this.ws;
    if (!ws || ws.readyState !== 1) return;
    for (const s of [...this.subs]) {
      if (!this.want.has(s)) {
        ws.send(JSON.stringify({ type: 'unsubscribe', symbol: fhSymbol(s) }));
        this.subs.delete(s);
      }
    }
    for (const s of this.want) {
      if (!this.subs.has(s)) {
        ws.send(JSON.stringify({ type: 'subscribe', symbol: fhSymbol(s) }));
        this.subs.add(s);
      }
    }
  }
  onMessage(raw) {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === 'trade' && Array.isArray(msg.data)) {
      const latest = new Map();
      for (const raw of msg.data) {
        if (!acceptTrade(raw)) continue;
        const tr = { ...raw, s: fromFh(raw.s) };
        const cur = latest.get(tr.s);
        if (!cur || tr.t >= cur.t) latest.set(tr.s, tr);
      }
      for (const tr of latest.values()) applyTrade(tr);
    } else if (msg.type === 'error') {
      setStatus('live', 'error', String(msg.msg || 'Live-Kurse sind gerade nicht verfügbar.'));
    }
  }
}

// Nur echte, reguläre Abschlüsse übernehmen.
function acceptTrade(tr) {
  return tr && typeof tr.s === 'string' && Number.isFinite(tr.p) && tr.p > 0 && Number.isFinite(tr.t) && tr.t > 0;
}

function applyTrade(tr) {
  const crypto = isCrypto(tr.s);
  // Aktien: außerhalb der regulären Handelszeit gilt der offizielle Kurs aus /quote.
  // Krypto wird rund um die Uhr gehandelt.
  if (!crypto && !market.isRegular(tr.t)) return;
  if (Math.abs(Date.now() - tr.t) > 10 * 60e3) return; // verspätete Meldung ignorieren
  const cur = quotes.get(tr.s);
  if (!cur || cur.restored) return; // erst nach einem echten REST-Kurs (für Vortag/Tagesdaten)
  // Nur neuere Abschlüsse übernehmen (Krypto: Vergleich mit dem letzten Abschluss, da die REST-Zeit die Geräteuhr ist)
  if (crypto ? tr.t < (cur.tradeT || 0) : cur.t && tr.t < cur.t) return;
  live.lastTradeAt = Date.now();
  quotes.set(tr.s, {
    ...cur,
    price: tr.p,
    t: tr.t,
    tradeT: tr.t,
    high: cur.high != null ? Math.max(cur.high, tr.p) : cur.high,
    low: cur.low != null ? Math.min(cur.low, tr.p) : cur.low,
    liveAt: Date.now(),
    source: 'live',
  });
  persistQuotes();
  queueEmit(tr.s);
}

export const live = new LiveStream();

// ---------------- Suche & Profile ----------------
const searchCache = new Map();
const SKIP_TYPES = new Set(['Warrant', 'Right', 'Unit', 'Preference', 'PUBLIC']);

export async function searchSymbols(query) {
  const q = query.trim();
  if (!q) return [];
  const ck = q.toUpperCase();
  if (searchCache.has(ck)) return searchCache.get(ck);
  // Finnhub findet „Coca-Cola“ nicht als „coca cola“: bei 0 Treffern Varianten probieren.
  const variants = [q];
  if (/\s/.test(q)) variants.push(q.replace(/\s+/g, '-'), q.split(/\s+/)[0]);
  let d = null;
  for (const v of variants) {
    if (v.length < 2) continue;
    d = await fhGet('/search', { q: v, exchange: 'US' }, { priority: 50 });
    if (d?.result?.length) break;
  }
  const out = [];
  const seen = new Set();
  for (const r of d?.result || []) {
    const sym = String(r.symbol || '').toUpperCase();
    // Nur normale US-Kürzel (inkl. Aktienklassen wie BRK.B), keine Optionsscheine o. Ä.
    if (!sym || seen.has(sym) || !/^[A-Z]{1,5}(\.[A-Z])?$/.test(sym) || SKIP_TYPES.has(r.type)) continue;
    seen.add(sym);
    out.push({ sym, name: r.description || sym, rawType: r.type || '', type: r.type === 'ETP' ? 'etf' : 'stock' });
    if (out.length >= 25) break;
  }
  searchCache.set(ck, out);
  return out;
}

let profiles = lsGet(PROFILES_LS, {}) || {};
const profileInflight = new Map();
export function getProfile(sym) {
  return profiles[sym]?.data || null;
}
export async function fetchProfile(sym, { priority = 10 } = {}) {
  const cached = profiles[sym];
  if (cached && Date.now() - cached.at < 7 * 864e5) return cached.data;
  if (profileInflight.has(sym)) return profileInflight.get(sym);
  const p = fhGet('/stock/profile2', { symbol: sym }, { priority })
    .then((d) => {
      const data = d && d.name
        ? {
          name: d.name, logo: d.logo || '', industry: d.finnhubIndustry || '',
          marketCap: Number(d.marketCapitalization) || null, weburl: d.weburl || '',
          exchange: d.exchange || '', country: d.country || '', ipo: d.ipo || '',
        }
        : {};
      profiles = { ...profiles, [sym]: { at: Date.now(), data } };
      lsSet(PROFILES_LS, profiles);
      return data;
    })
    .finally(() => profileInflight.delete(sym));
  profileInflight.set(sym, p);
  return p;
}

// ---------------- Börsenstatus ----------------
let statusUnavailable = false;
let lastStatusFetch = 0;
export async function refreshMarketStatus() {
  if (statusUnavailable || !hasFinnhub() || Date.now() - lastStatusFetch < 5 * 60e3) return;
  lastStatusFetch = Date.now();
  try {
    market.setRemoteStatus(await fhGet('/stock/market-status', { exchange: 'US' }, { priority: 20 }));
  } catch (e) {
    if (e.code === 'forbidden') statusUnavailable = true;
  }
}
let holidaysUnavailable = false;
export async function refreshHolidays() {
  if (holidaysUnavailable || !hasFinnhub() || Date.now() - market.holidaysFetchedAt() < 7 * 864e5) return;
  try {
    const d = await fhGet('/stock/market-holiday', { exchange: 'US' }, { priority: 5 });
    market.setRemoteHolidays(d?.data);
  } catch (e) {
    if (e.code === 'forbidden') holidaysUnavailable = true;
  }
}

// ---------------- Schlüssel prüfen ----------------
export async function testFinnhubKey(key) {
  const d = await fhGet('/quote', { symbol: 'AAPL' }, { priority: 100, key: cleanKey(key) });
  const q = normalizeQuote('AAPL', d);
  if (!q) throw new ApiError('nodata', 'Der Schlüssel funktioniert, aber Finnhub liefert gerade keinen Kurs.', 'finnhub');
  return q;
}

// ---------------- Twelve Data: Kursverläufe ----------------
function tdUsage() {
  const day = new Date().toISOString().slice(0, 10); // Twelve Data zählt nach UTC-Tagen
  const u = lsGet(TD_USAGE_LS, null);
  return u && u.day === day ? u : { day, used: 0 };
}
function tdCount() {
  const u = tdUsage();
  u.used += 1;
  lsSet(TD_USAGE_LS, u);
}

async function tdGet(path, params, { priority = 0, key } = {}) {
  const token = key || keys.twelve;
  const via = !token && server ? server : null;
  if (!token && !via) throw new ApiError('nokey', 'Für Kursverläufe fehlt der kostenlose Twelve-Data-Schlüssel (Einstellungen).', 'twelve');
  if (!via && tdUsage().used >= TWELVE_PER_DAY - 5) {
    throw new ApiError('limit', 'Das Tageslimit von Twelve Data (800 Abrufe) ist erreicht. Charts gibt es ab 1:00 Uhr wieder.', 'twelve');
  }
  if (!navigator.onLine) throw new ApiError('offline', 'Keine Internetverbindung – der Kursverlauf kann nicht geladen werden.', 'twelve');
  return tdLimiter.run(async () => {
    const url = new URL(via ? `${via.url}/td${path}` : TD + path);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    if (!via) url.searchParams.set('apikey', token);
    let res;
    try {
      res = await fetchWithTimeout(url, 15000, via ? { 'X-Invite': via.invite } : undefined);
    } catch {
      throw new ApiError('network', via ? MSG.serverDown : 'Twelve Data ist gerade nicht erreichbar.', 'twelve');
    }
    if (via && res.status === 403 && res.headers.get('X-Invite-Error')) throw new ApiError('invite', MSG.invite, 'twelve');
    if (via && res.status === 503) throw new ApiError('auth', MSG.serverAuth, 'twelve');
    if (!via) tdCount();
    let data = null;
    try { data = await res.json(); } catch { /* unten behandelt */ }
    const code = data?.status === 'error' ? Number(data.code) || res.status : res.ok ? 0 : res.status;
    if (code === 401 || code === 403) {
      const plan = /plan|upgrade|available starting/i.test(data?.message || '');
      if (plan) throw new ApiError('forbidden', 'Für dieses Symbol gibt es im Gratis-Tarif von Twelve Data keinen Kursverlauf.', 'twelve');
      if (!key) setStatus('twelve', 'auth', via ? MSG.serverAuth : 'Twelve Data hat deinen Schlüssel abgelehnt. Bitte prüfe ihn in den Einstellungen.');
      throw new ApiError('auth', via ? MSG.serverAuth : 'Twelve Data hat den Schlüssel abgelehnt. Bitte prüfe ihn.', 'twelve');
    }
    if (code === 429) {
      tdLimiter.pause(via ? 20e3 : 60e3);
      throw new ApiError('limit', via
        ? 'Gerade laden viele Mitspieler Charts (Twelve Data erlaubt 8 Abrufe pro Minute). Der Chart lädt gleich automatisch.'
        : 'Twelve-Data-Limit erreicht (8 Abrufe pro Minute). Der Chart lädt gleich automatisch.', 'twelve');
    }
    if (code === 400 || code === 404) throw new ApiError('nodata', 'Für dieses Symbol gibt es keinen Kursverlauf.', 'twelve');
    if (code) throw new ApiError('server', `Twelve Data meldet einen Fehler (${code}).`, 'twelve');
    if (!data) throw new ApiError('server', 'Unerwartete Antwort von Twelve Data.', 'twelve');
    if (!key) setStatus('twelve', 'ok');
    return data;
  }, priority);
}

export async function testTwelveKey(key) {
  const d = await tdGet('/time_series', { symbol: 'AAPL', interval: '1day', outputsize: 1, timezone: 'UTC' }, { priority: 100, key: cleanKey(key) });
  if (!Array.isArray(d.values) || !d.values.length) throw new ApiError('nodata', 'Der Schlüssel funktioniert, aber es kamen keine Daten zurück.', 'twelve');
  return d;
}

// Zeiträume der Charts. Ein Abruf kostet bei Twelve Data immer 1 von 800 Tages-Abrufen –
// lange Zeiträume ändern sich langsam und werden deshalb länger zwischengespeichert.
// bar: Länge einer Kerze in ms bei Tages-/Wochen-/Monatswerten (Zeitpunkt = Beginn der Kerze).
export const RANGES = {
  '1T': { label: '1 Tag', interval: '5min', size: 160, stepMs: 5 * 60e3, ttlOpen: 2 * 60e3, ttlClosed: 30 * 60e3,
    crypto: { size: 300 } },
  '1W': { label: '1 Woche', interval: '30min', size: 120, stepMs: 30 * 60e3, ttlOpen: 15 * 60e3, ttlClosed: 2 * 3600e3, days: 7,
    crypto: { interval: '1h', size: 170, stepMs: 3600e3 } },
  '1M': { label: '1 Monat', interval: '1h', size: 180, stepMs: 3600e3, ttlOpen: 60 * 60e3, ttlClosed: 6 * 3600e3, days: 31,
    crypto: { interval: '4h', size: 190, stepMs: 4 * 3600e3 } },
  '1J': { label: '1 Jahr', interval: '1day', size: 260, bar: 864e5, ttlOpen: 6 * 3600e3, ttlClosed: 12 * 3600e3, days: 366,
    crypto: { size: 370 } },
  '5J': { label: '5 Jahre', interval: '1week', size: 262, bar: 7 * 864e5, ttlOpen: 12 * 3600e3, ttlClosed: 24 * 3600e3, days: 5 * 365 + 2 },
  // Gesamt: alle Wochenkurse seit Börsengang (1 Abruf), bei mehr als 10 Jahren zu Monatswerten zusammengefasst
  Gesamt: { label: 'Gesamt', interval: '1week', size: 5000, bar: 7 * 864e5, ttlOpen: 24 * 3600e3, ttlClosed: 24 * 3600e3, all: true },
};

export function rangeFor(sym, range) {
  const r = RANGES[range];
  return r && isCrypto(sym) && r.crypto ? { ...r, ...r.crypto } : r;
}

let histCache = lsGet(HIST_LS, {}) || {};
const histInflight = new Map();

// Zeitangabe von Twelve Data (timezone=UTC) in ms umrechnen.
// Mit Uhrzeit: Kerzen-Ende. Nur Datum: Beginn des Handelstags (Aktien 9:30 New York, Krypto 0:00 UTC).
export function parseTdTime(s, stepMs = 0, crypto = false) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(String(s || ''));
  if (!m) return NaN;
  if (m[4] == null) return crypto ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : market.nyToUtc(+m[1], +m[2], +m[3], 9, 30);
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) + stepMs;
}

// Wochenkurse zu Monatskursen zusammenfassen (Schlusskurs = letzte Woche, die im Monat beginnt)
export function toMonthly(pts) {
  const out = [];
  for (const p of pts) {
    const d = new Date(p.t + 12 * 3600e3); // Mitte des Tages, damit die Zeitzone den Monat nicht verschiebt
    const key = d.getUTCFullYear() * 12 + d.getUTCMonth();
    if (out.length && out.at(-1).key === key) out.at(-1).v = p.v;
    else out.push({ key, t: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1, 12), v: p.v });
  }
  return out.map(({ t, v }) => ({ t, v }));
}

export function cachedHistory(sym, range) {
  return histCache[`${sym}|${range}`] || null;
}

function storeHist(key, entry) {
  histCache[key] = entry;
  const entries = Object.entries(histCache).sort((a, b) => b[1].fetchedAt - a[1].fetchedAt).slice(0, 30);
  histCache = Object.fromEntries(entries);
  if (!lsSet(HIST_LS, histCache)) {
    histCache = { [key]: entry };
    lsSet(HIST_LS, histCache);
  }
}

function tdParams(sym, r) {
  const p = { symbol: sym, interval: r.interval, outputsize: r.size, timezone: 'UTC', order: 'asc' };
  if (isCrypto(sym)) {
    p.symbol = `${cryptoCode(sym)}/USD`;
    p.exchange = 'Coinbase Pro'; // dieselbe Börse wie die Live-Kurse
  }
  return p;
}

// Kurs zu einem früheren Zeitpunkt t (für den Depot-Vergleich ab Spielstart):
// Schlusskurs der letzten Minute vor t; liegt t zu weit zurück, der letzte Tagesschlusskurs davor.
const priceAtFail = new Set();
export function priceAtFailed(sym) {
  return priceAtFail.has(sym);
}
export async function fetchPriceAt(sym, t) {
  const fmt = (ms) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
  const base = tdParams(sym, { interval: '1min', size: 1 });
  base.order = 'desc';
  const tries = [
    // Minutenkerze, die spätestens bei t endet (end_date schließt den Zeitpunkt ein)
    { ...base, interval: '1min', start_date: fmt(t - 5 * 864e5), end_date: fmt(t - 60e3), src: 'minute' },
    // Tageskerzen vor dem Tag von t (end_date schließt den Tag aus)
    { ...base, interval: '1day', end_date: fmt(t).slice(0, 10), src: 'tag' },
  ];
  for (const { src, ...params } of tries) {
    try {
      const d = await tdGet('/time_series', params, { priority: 8 });
      const price = parseFloat(d.values?.[0]?.close);
      if (price > 0) return { price, t, src };
    } catch (e) {
      if (e.code !== 'nodata' && e.code !== 'forbidden') throw e; // Limit/Netz: später erneut
    }
  }
  priceAtFail.add(sym);
  throw new ApiError('nodata', 'Für den Spielstart gibt es keinen Kurs dieses Vergleichswerts.', 'twelve');
}

export async function fetchHistory(sym, range, { force = false } = {}) {
  const r = rangeFor(sym, range);
  if (!r) throw new ApiError('nodata', 'Unbekannter Zeitraum.', 'twelve');
  const crypto = isCrypto(sym);
  const key = `${sym}|${range}`;
  const cached = histCache[key];
  const ttl = crypto || market.isRegular() ? r.ttlOpen : r.ttlClosed;
  if (cached && !force && Date.now() - cached.fetchedAt < ttl) return cached;
  if (histInflight.has(key)) return histInflight.get(key);
  const load = async () => {
    try {
      return await tdGet('/time_series', tdParams(sym, r), { priority: 10 });
    } catch (e) {
      // Falls Coinbase bei Twelve Data nicht verfügbar ist: Standard-Börse von Twelve Data
      if (crypto && (e.code === 'nodata' || e.code === 'forbidden')) {
        const p = tdParams(sym, r);
        delete p.exchange;
        return tdGet('/time_series', p, { priority: 10 });
      }
      throw e;
    }
  };
  const p = load()
    .then((d) => {
      const now = Date.now();
      // Die laufende Kerze endet erst in der Zukunft – ihr Schlusskurs ist der Kurs beim Abruf.
      const tOf = (s) => {
        const t = parseTdTime(s, r.stepMs || 0, crypto);
        return r.stepMs ? Math.min(t, now) : t;
      };
      let pts = (d.values || [])
        .map((v) => ({ t: tOf(v.datetime), v: parseFloat(v.close) }))
        .filter((x) => Number.isFinite(x.t) && Number.isFinite(x.v) && x.v > 0)
        .sort((a, b) => a.t - b.t);
      if (!pts.length) throw new ApiError('nodata', 'Für diesen Zeitraum gibt es keine Kursdaten.', 'twelve');
      let prevClose = null;
      let sessionKey = null;
      let bar = r.bar || 0;
      if (range === '1T' && crypto) {
        // Krypto: die letzten 24 Stunden, Bezug = Kurs vor 24 Stunden
        const from = pts.at(-1).t - 24 * 3600e3;
        const before = pts.filter((x) => x.t <= from);
        prevClose = before.length ? before.at(-1).v : null;
        pts = pts.filter((x) => x.t >= from);
      } else if (range === '1T') {
        sessionKey = market.nyParts(pts.at(-1).t - 1).key;
        const before = pts.filter((x) => market.nyParts(x.t - 1).key !== sessionKey && x.t < pts.at(-1).t);
        prevClose = before.length ? before.at(-1).v : null;
        pts = pts.filter((x) => market.nyParts(x.t - 1).key === sessionKey);
      } else if (r.all) {
        if (pts.at(-1).t - pts[0].t > 10 * 365 * 864e5) {
          pts = toMonthly(pts);
          bar = 31 * 864e5;
        }
      } else {
        const from = Date.now() - r.days * 864e5;
        pts = pts.filter((x) => x.t >= from);
      }
      if (!pts.length) throw new ApiError('nodata', 'Für diesen Zeitraum gibt es keine Kursdaten.', 'twelve');
      const entry = { sym, range, points: pts, prevClose, sessionKey, bar, monthly: bar > 7 * 864e5, fetchedAt: Date.now() };
      storeHist(key, entry);
      return entry;
    })
    .finally(() => histInflight.delete(key));
  histInflight.set(key, p);
  return p;
}
