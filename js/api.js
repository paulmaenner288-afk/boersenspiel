// Datenschicht: Finnhub (Echtzeitkurse per REST + WebSocket) und Twelve Data (Kursverläufe).
// Grundsätze: Limits einhalten, nur echte Daten anzeigen, Fehler klar melden – niemals Kurse erfinden.

import { emit, lsGet, lsSet } from './util.js';
import * as market from './market.js';

const FH = 'https://finnhub.io/api/v1';
const FH_WS = 'wss://ws.finnhub.io';
const TD = 'https://api.twelvedata.com';

const KEYS_LS = 'boersenspiel.keys';
const QUOTES_LS = 'boersenspiel.quotes';
const PROFILES_LS = 'boersenspiel.profiles';
const HIST_LS = 'boersenspiel.history-cache';
const TD_USAGE_LS = 'boersenspiel.twelvedata-usage';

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
export const hasFinnhub = () => !!keys.finnhub;
export const hasTwelve = () => !!keys.twelve;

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

async function fetchWithTimeout(url, ms = 12000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { cache: 'no-store', signal: ctrl.signal, credentials: 'omit' });
  } finally {
    clearTimeout(t);
  }
}

// ---------------- Finnhub REST ----------------
async function fhGet(path, params = {}, { priority = 0, key } = {}) {
  const token = key || keys.finnhub;
  if (!token) throw new ApiError('nokey', MSG.nokey, 'finnhub');
  if (!navigator.onLine) {
    setStatus('finnhub', 'offline', MSG.offline);
    throw new ApiError('offline', MSG.offline, 'finnhub');
  }
  return fhLimiter.run(async () => {
    const url = new URL(FH + path);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    url.searchParams.set('token', token);
    let res;
    try {
      res = await fetchWithTimeout(url);
    } catch {
      const offline = !navigator.onLine;
      const msg = offline ? MSG.offline : MSG.network;
      if (!key) {
        setStatus('finnhub', offline ? 'offline' : 'network', msg);
        fhLimiter.pause(5e3); // kurz durchatmen statt den Dienst mit Wiederholungen zu fluten
      }
      throw new ApiError(offline ? 'offline' : 'network', msg, 'finnhub');
    }
    if (res.status === 401) {
      if (!key) setStatus('finnhub', 'auth', MSG.auth);
      throw new ApiError('auth', MSG.auth, 'finnhub');
    }
    if (res.status === 429) {
      fhLimiter.pause(20e3);
      setStatus('finnhub', 'limit', MSG.limit, { until: Date.now() + 20e3 });
      throw new ApiError('limit', MSG.limit, 'finnhub');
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

function normalizeQuote(sym, d) {
  if (!d || typeof d.c !== 'number' || !Number.isFinite(d.c) || d.c <= 0 || !d.t) return null;
  return {
    sym,
    price: d.c,
    prevClose: d.pc > 0 ? d.pc : null,
    open: d.o > 0 ? d.o : null,
    high: d.h > 0 ? d.h : null,
    low: d.l > 0 ? d.l : null,
    t: d.t * 1000,
    fetchedAt: Date.now(),
    source: 'rest',
    restored: false,
  };
}

function mergeQuote(q) {
  const cur = quotes.get(q.sym);
  // Ein neuerer Live-Handel (WebSocket) hat Vorrang vor einem älteren REST-Kurs.
  if (cur && cur.source === 'live' && cur.t > q.t) {
    quotes.set(q.sym, {
      ...q,
      price: cur.price,
      t: cur.t,
      source: 'live',
      liveAt: cur.liveAt,
      high: Math.max(q.high ?? cur.price, cur.price),
      low: Math.min(q.low ?? cur.price, cur.price),
    });
  } else {
    quotes.set(q.sym, cur?.liveAt ? { ...q, liveAt: cur.liveAt } : q);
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
  const p = fhGet('/quote', { symbol: sym }, { priority })
    .then((d) => {
      const q = normalizeQuote(sym, d);
      if (!q) {
        throw new ApiError('nodata', `Für „${sym}“ liefert Finnhub keinen Kurs. Im Gratis-Tarif gibt es nur US-Aktien und US-ETFs.`, 'finnhub');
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
        ws.send(JSON.stringify({ type: 'unsubscribe', symbol: s }));
        this.subs.delete(s);
      }
    }
    for (const s of this.want) {
      if (!this.subs.has(s)) {
        ws.send(JSON.stringify({ type: 'subscribe', symbol: s }));
        this.subs.add(s);
      }
    }
  }
  onMessage(raw) {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === 'trade' && Array.isArray(msg.data)) {
      const latest = new Map();
      for (const tr of msg.data) {
        if (!acceptTrade(tr)) continue;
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
  // Außerhalb der regulären Handelszeit gilt der offizielle Kurs aus /quote.
  if (!market.isRegular(tr.t)) return;
  if (Math.abs(Date.now() - tr.t) > 10 * 60e3) return; // verspätete Meldung ignorieren
  const cur = quotes.get(tr.s);
  if (!cur || cur.restored) return; // erst nach einem echten REST-Kurs (für Vortag/Tagesdaten)
  if (cur.t && tr.t < cur.t) return;
  live.lastTradeAt = Date.now();
  quotes.set(tr.s, {
    ...cur,
    price: tr.p,
    t: tr.t,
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
  if (statusUnavailable || !keys.finnhub || Date.now() - lastStatusFetch < 5 * 60e3) return;
  lastStatusFetch = Date.now();
  try {
    market.setRemoteStatus(await fhGet('/stock/market-status', { exchange: 'US' }, { priority: 20 }));
  } catch (e) {
    if (e.code === 'forbidden') statusUnavailable = true;
  }
}
let holidaysUnavailable = false;
export async function refreshHolidays() {
  if (holidaysUnavailable || !keys.finnhub || Date.now() - market.holidaysFetchedAt() < 7 * 864e5) return;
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
  if (!token) throw new ApiError('nokey', 'Für Kursverläufe fehlt der kostenlose Twelve-Data-Schlüssel (Einstellungen).', 'twelve');
  if (tdUsage().used >= TWELVE_PER_DAY - 5) {
    throw new ApiError('limit', 'Das Tageslimit von Twelve Data (800 Abrufe) ist erreicht. Charts gibt es ab 1:00 Uhr wieder.', 'twelve');
  }
  if (!navigator.onLine) throw new ApiError('offline', 'Keine Internetverbindung – der Kursverlauf kann nicht geladen werden.', 'twelve');
  return tdLimiter.run(async () => {
    const url = new URL(TD + path);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    url.searchParams.set('apikey', token);
    let res;
    try {
      res = await fetchWithTimeout(url, 15000);
    } catch {
      throw new ApiError('network', 'Twelve Data ist gerade nicht erreichbar.', 'twelve');
    }
    tdCount();
    let data = null;
    try { data = await res.json(); } catch { /* unten behandelt */ }
    const code = data?.status === 'error' ? Number(data.code) || res.status : res.ok ? 0 : res.status;
    if (code === 401 || code === 403) {
      const plan = /plan|upgrade|available starting/i.test(data?.message || '');
      if (plan) throw new ApiError('forbidden', 'Für dieses Symbol gibt es im Gratis-Tarif von Twelve Data keinen Kursverlauf.', 'twelve');
      if (!key) setStatus('twelve', 'auth', 'Twelve Data hat deinen Schlüssel abgelehnt. Bitte prüfe ihn in den Einstellungen.');
      throw new ApiError('auth', 'Twelve Data hat den Schlüssel abgelehnt. Bitte prüfe ihn.', 'twelve');
    }
    if (code === 429) {
      tdLimiter.pause(60e3);
      throw new ApiError('limit', 'Twelve-Data-Limit erreicht (8 Abrufe pro Minute). Der Chart lädt gleich automatisch.', 'twelve');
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

export const RANGES = {
  '1T': { label: '1 Tag', interval: '5min', size: 160, stepMs: 5 * 60e3, ttlOpen: 2 * 60e3, ttlClosed: 30 * 60e3 },
  '1W': { label: '1 Woche', interval: '30min', size: 120, stepMs: 30 * 60e3, ttlOpen: 15 * 60e3, ttlClosed: 2 * 3600e3, days: 7 },
  '1M': { label: '1 Monat', interval: '1h', size: 180, stepMs: 3600e3, ttlOpen: 60 * 60e3, ttlClosed: 6 * 3600e3, days: 31 },
  '1J': { label: '1 Jahr', interval: '1day', size: 260, stepMs: 0, ttlOpen: 6 * 3600e3, ttlClosed: 12 * 3600e3, days: 366 },
};

let histCache = lsGet(HIST_LS, {}) || {};
const histInflight = new Map();

function parseTdTime(s, stepMs) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
  if (!m) return NaN;
  if (m[4] == null) return market.nyToUtc(+m[1], +m[2], +m[3], 16, 0); // Tageskurs = Schlusskurs 16:00 NY
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) + stepMs; // Kerzen-Ende
}

export function cachedHistory(sym, range) {
  return histCache[`${sym}|${range}`] || null;
}

function storeHist(key, entry) {
  histCache[key] = entry;
  const entries = Object.entries(histCache).sort((a, b) => b[1].fetchedAt - a[1].fetchedAt).slice(0, 24);
  histCache = Object.fromEntries(entries);
  if (!lsSet(HIST_LS, histCache)) {
    histCache = { [key]: entry };
    lsSet(HIST_LS, histCache);
  }
}

export async function fetchHistory(sym, range, { force = false } = {}) {
  const r = RANGES[range];
  const key = `${sym}|${range}`;
  const cached = histCache[key];
  const ttl = market.isRegular() ? r.ttlOpen : r.ttlClosed;
  if (cached && !force && Date.now() - cached.fetchedAt < ttl) return cached;
  if (histInflight.has(key)) return histInflight.get(key);
  const p = tdGet('/time_series', { symbol: sym, interval: r.interval, outputsize: r.size, timezone: 'UTC', order: 'asc' }, { priority: 10 })
    .then((d) => {
      let pts = (d.values || [])
        .map((v) => ({ t: parseTdTime(v.datetime, r.stepMs), v: parseFloat(v.close) }))
        .filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v) && p.v > 0)
        .sort((a, b) => a.t - b.t);
      if (!pts.length) throw new ApiError('nodata', 'Für diesen Zeitraum gibt es keine Kursdaten.', 'twelve');
      let prevClose = null;
      let sessionKey = null;
      if (range === '1T') {
        sessionKey = market.nyParts(pts.at(-1).t - 1).key;
        const before = pts.filter((p) => market.nyParts(p.t - 1).key !== sessionKey && p.t < pts.at(-1).t);
        prevClose = before.length ? before.at(-1).v : null;
        pts = pts.filter((p) => market.nyParts(p.t - 1).key === sessionKey);
      } else {
        const from = Date.now() - r.days * 864e5;
        pts = pts.filter((p) => p.t >= from);
      }
      const entry = { sym, range, points: pts, prevClose, sessionKey, fetchedAt: Date.now() };
      storeHist(key, entry);
      return entry;
    })
    .finally(() => histInflight.delete(key));
  histInflight.set(key, p);
  return p;
}
