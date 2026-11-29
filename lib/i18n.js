/**
 * i18n.js — minimal locale helper
 * Usage: t('key') or t('key', { var: value })
 * Loaded locale defaults to process.env.BOT_LANG (default: 'id').
 */

import { pathToFileURL } from 'url';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let _locale = null;
let _lang = null;

async function loadLocale(lang) {
    if (_locale && _lang === lang) return _locale;
    try {
        const mod = await import(pathToFileURL(path.join(__dirname, '..', 'locales', `${lang}.js`)).href);
        _locale = mod.default || mod;
        _lang = lang;
    } catch (e) {
        if (lang !== 'id') {
            return loadLocale('id');
        }
        _locale = {};
        _lang = lang;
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
 * Change active language at runtime and reload the locale file.
 * @param {string} lang  e.g. 'id' | 'en'
 */
export async function setLang(lang) {
    _locale = null;
    _lang = null;
    _ready = loadLocale(lang);
    await _ready;
}

/**
 * Reload locale (call after changing BOT_LANG at runtime).
 */
export async function reloadLocale(lang) {
    await setLang(lang || process.env.BOT_LANG || 'id');
}

export { _ready as localeReady };
