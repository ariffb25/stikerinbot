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

async function loadLocale(lang, bust = false) {
    if (_locale && _lang === lang && !bust) return _locale;
    try {
        // ponytail: cache-buster bumps the module cache per reload (dev hot-reload);
        // bounded by edit count, harmless in prod since reload only runs on setLang.
        // NOTE: Bun ignores the query on `file://` URLs but honors it on absolute paths.
        const spec = path.join(LOCALES_DIR, `${lang}.js`) + (bust ? `?v=${++_bust}` : '');
        const mod = await import(spec);
        _locale = mod.default || mod;
        _lang = lang;
        _localeCache[lang] = _locale;
    } catch (e) {
        if (lang !== 'id') {
            return loadLocale('id');
        }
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
    const str = (_locale && _locale[key] != null) ? _locale[key] : key;
    if (!vars) return str;
    return str.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/**
 * Per-user translate. Looks up user's preferred language from global.db,
 * falls back to the active global locale.
 * @param {string} key
 * @param {Record<string,string|number>} [vars]
 * @param {string} [jid]  sender JID e.g. "628xxx@s.whatsapp.net"
 */
export function tu(key, vars, jid) {
    const userLang = jid && global.db?.data?.users?.[jid]?.lang;
    if (userLang && userLang !== _lang) {
        const cached = _localeCache[userLang];
        if (cached) {
            const str = cached[key] != null ? cached[key] : key;
            if (!vars) return str;
            return str.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
        }
    }
    return t(key, vars);
}

/**
 * Load a locale into the cache without changing the active one.
 * @param {string} lang
 */
export async function preloadLocale(lang) {
    if (_localeCache[lang]) return;
    try {
        const mod = await import(path.join(LOCALES_DIR, `${lang}.js`));
        _localeCache[lang] = mod.default || mod;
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
    const target = lang || _lang || process.env.BOT_LANG || 'id';
    _locale = null;
    _lang = null;
    _ready = loadLocale(target, true);
    await _ready;
}

export { _ready as localeReady };

/** Bahasa global aktif saat ini. */
export function getLang() {
    return _lang || process.env.BOT_LANG || 'id';
}
