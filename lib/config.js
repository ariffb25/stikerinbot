// Bun otomatis membaca file .env ke process.env secara native

// i18n — expose global.t supaya semua plugin bisa pakai tanpa import
import { t, setLang, localeReady, tu, availableLocales, preloadLocale, getLang } from './i18n.js';
global.t = t;
global.setLang = setLang;
global.localeReady = localeReady;
global.tu = tu;
global.availableLocales = availableLocales;
global.preloadLocale = preloadLocale;
global.getLang = getLang;

// Tunggu locale siap sebelum modul lain memakai global.t (hindari output berupa key mentah)
await localeReady;
// Preload semua locale agar tu() bisa langsung melayani bahasa personal user
await Promise.all(availableLocales().map((l) => preloadLocale(l)));

// Parse OWNER_NUMBER dari string comma-separated, JSON array, atau string tunggal
const parseOwnerList = (raw) => {
  if (!raw) return [];
  raw = raw.trim();
  if (raw.startsWith('[') && raw.endsWith(']')) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed))
        return parsed.map((n) => String(n).replace(/[^0-9]/g, '')).filter(Boolean);
    } catch (e) {}
  }
  return raw
    .split(',')
    .map((n) => n.replace(/[^0-9]/g, ''))
    .filter(Boolean);
};

global.owner = parseOwnerList(process.env.OWNER_NUMBER || '');
global.isOwner = (numOrJid = '') => {
  if (!numOrJid) return false;
  const num = String(numOrJid)
    .split('@')[0]
    .split(':')[0]
    .replace(/[^0-9]/g, '');
  return global.owner.includes(num);
};

// Daftar Registry Provider REST API
global.APIs = {
  waifu: 'https://waifu.imnb.cn:8443',
  cobalt: (process.env.COBALT_API || 'http://localhost:9000').replace(/\/+$/, ''),
  cobaltPublic: (process.env.COBALT_PUBLIC_API || 'https://api.cobalt.tools').replace(/\/+$/, ''),
  openlibrary: 'https://openlibrary.org',
  openlibraryCovers: 'https://covers.openlibrary.org',
  // ponytail: mirror list tetap; tambah/inspect via LIBGEN_API bila ada mirror baru
  libgen: (process.env.LIBGEN_API || 'https://libgen.li').replace(/\/+$/, '')
};
global.LIBGEN_MIRRORS = [
  global.APIs.libgen,
  'https://libgen.vg',
  'https://libgen.gl',
  'https://libgen.bz'
];

// Mapping API Key dari Environment
global.APIKeys = {
  ['https://waifu.imnb.cn:8443']: process.env.WAIFU_API_KEY || ''
};

// Builder URL REST API Universal
global.API = (name, path = '/', query = {}, apikeyqueryname = 'apikey') => {
  const baseURL = name in global.APIs ? global.APIs[name] : name;
  const apikey = global.APIKeys[baseURL] || '';
  const cleanQuery = {};
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== '') {
      cleanQuery[k] = v;
    }
  }
  const searchParams = new URLSearchParams(
    Object.entries({
      ...cleanQuery,
      ...(apikeyqueryname && apikey ? { [apikeyqueryname]: apikey } : {})
    })
  );
  const qs = searchParams.toString();
  return baseURL + path + (qs ? '?' + qs : '');
};
