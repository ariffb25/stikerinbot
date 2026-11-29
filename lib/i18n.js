/**
 * i18n.js — minimal locale helper
 * Usage: t('key') or t('key', { var: value })
 * Loaded locale defaults to process.env.BOT_LANG (default: 'id').
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCALES_DIR = path.join(__dirname, '..', 'locales');

let _locale = null;
let _lang = null;
let _bust = 0;
const _localeCache = {}; // { 'id': {...}, 'en': {...} }

// Interpolasi `{var}` — satu implementasi untuk t() dan tu().
const interpolate = (str, vars) => {
    if (!vars) return str;
    return String(str).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
};
const pick = (table, key) => (table && table[key] != null ? table[key] : key);

async function importLocale(lang, bust = false) {
    // ponytail: cache-buster menambah entri module cache per reload (hot-reload dev);
    // terbatas jumlah edit. NOTE: Bun mengabaikan query pada `file://`, menghormatinya di path absolut.
    const spec = path.join(LOCALES_DIR, `${lang}.js`) + (bust ? `?v=${++_bust}` : '');
    const mod = await import(spec);
    return mod.default || mod;
}

async function loadLocale(lang, bust = false) {
    if (_locale && _lang === lang && !bust) return _locale;
    try {
        _locale = await importLocale(lang, bust);
        _lang = lang;
        _localeCache[lang] = _locale;
    } catch (e) {
        if (lang !== 'id') return loadLocale('id');
        _locale = {};
        _lang = lang;
        _localeCache[lang] = _locale;
    }
    return _locale;
}

// Pre-load on import (non-blocking; t() falls back to key until ready)
const _defaultLang = process.env.BOT_LANG || 'id';
let _ready = loadLocale(_defaultLang);

/**
 * Translate a key with optional interpolation.
 * @param {string} key
 * @param {Record<string, string|number>} [vars]
 * @returns {string}
 */
export function t(key, vars) {
    return interpolate(pick(_locale, key), vars);
}

/**
 * Per-user translate. Uses the sender's personal language (db.users[jid].lang)
 * when its locale is cached, otherwise falls back to the active global locale.
 * @param {string} key
 * @param {Record<string,string|number>} [vars]
 * @param {string} [jid]  sender JID e.g. "628xxx@s.whatsapp.net"
 */
export function tu(key, vars, jid) {
    const userLang = jid && global.db?.data?.users?.[jid]?.lang;
    const table = userLang && userLang !== _lang ? _localeCache[userLang] : null;
    return interpolate(pick(table || _locale, key), vars);
}

/**
 * Load a locale into the cache without changing the active one.
 * @param {string} lang
 */
export async function preloadLocale(lang) {
    if (_localeCache[lang]) return;
    try {
        _localeCache[lang] = await importLocale(lang);
    } catch (_) {}
}

/**
 * Returns list of available locale codes by scanning locales/ directory.
 * @returns {string[]}
 */
export function availableLocales() {
    try {
        return fs.readdirSync(LOCALES_DIR)
            .filter(f => f.endsWith('.js'))
            .map(f => f.replace('.js', ''));
    } catch (_) {
        return [];
    }
}

/**
 * Change active language at runtime and reload the locale file.
 * @param {string} lang  e.g. 'id' | 'en'
 */
export async function setLang(lang) {
    _locale = null;
    _lang = null;
    _ready = loadLocale(lang, true);
    await _ready;
}

/**
 * Reload the active locale from disk (cache-busted) — used by the file watcher.
 */
export async function reloadLocale(lang) {
    await setLang(lang || getLang());
}

export { _ready as localeReady };

/** Bahasa global aktif saat ini. */
export function getLang() {
    return _lang || process.env.BOT_LANG || 'id';
}
