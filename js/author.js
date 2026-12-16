// Verfasser-Bereich: Zugang nur mit dem Code des Verfassers.
// Gespeichert ist nur ein PBKDF2-Hash (SHA-256, 600.000 Runden, zufälliges Salz) – der Code selbst
// steht weder im Code noch auf GitHub. Groß-/Kleinschreibung und Leerzeichen spielen keine Rolle.
// Nach Fehlversuchen wächst die Wartezeit (auf diesem Gerät).

import { lsGet, lsSet } from './util.js';

export const AUTHOR_SPEC = {
  salt: 'f600d4fd6b35c14a7b13a05c41d95e6d',
  iter: 600000,
  hash: '801cfb7790e0cd6a15375ffbf79c9079bf2937558526ae5e834eaa52177a6990',
};
const LOCK_LS = 'boersenspiel.verfasser';
export const MAX_DEPOSIT = 10_000_000;

export function normCode(s) {
  return String(s ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, '');
}

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const unhex = (h) => new Uint8Array((h.match(/../g) || []).map((x) => parseInt(x, 16)));

export async function hashCode(code, { salt, iter }) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(normCode(code)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(salt), iterations: iter }, key, 256);
  return hex(bits);
}

// Vergleich in konstanter Zeit
export async function checkCode(code, spec = AUTHOR_SPEC) {
  if (!normCode(code)) return false;
  const h = await hashCode(code, spec);
  let d = h.length ^ spec.hash.length;
  for (let i = 0; i < Math.min(h.length, spec.hash.length); i++) d |= h.charCodeAt(i) ^ spec.hash.charCodeAt(i);
  return d === 0;
}

// Wartezeit: ab dem 3. Fehlversuch 30 Sekunden, danach jeweils doppelt so lang (höchstens 15 Minuten)
export function waitAfter(fails) {
  return fails >= 3 ? Math.min(15 * 60e3, 30e3 * 2 ** (fails - 3)) : 0;
}
export function lockInfo(now = Date.now()) {
  const s = lsGet(LOCK_LS, null) || {};
  const until = +s.until || 0;
  return { fails: +s.fails || 0, until, wait: Math.max(0, until - now) };
}
export function noteFail(now = Date.now()) {
  const fails = lockInfo(now).fails + 1;
  const wait = waitAfter(fails);
  lsSet(LOCK_LS, { fails, until: now + wait });
  return { fails, wait };
}
export function noteSuccess() {
  lsSet(LOCK_LS, { fails: 0, until: 0 });
}

// Angemeldet sein gilt nur im Arbeitsspeicher – nach dem Verlassen der Einstellungen,
// einem Neuladen oder dem Schließen der App ist der Bereich wieder gesperrt.
export const authorSession = { unlocked: false, at: 0 };
export function unlockAuthor() {
  authorSession.unlocked = true;
  authorSession.at = Date.now();
}
export function lockAuthor() {
  authorSession.unlocked = false;
  authorSession.at = 0;
}
// Nach 10 Minuten ohne Aufladung automatisch sperren
export function authorActive(now = Date.now()) {
  if (authorSession.unlocked && now - authorSession.at > 10 * 60e3) lockAuthor();
  return authorSession.unlocked;
}
export function touchAuthor() {
  if (authorSession.unlocked) authorSession.at = Date.now();
}
