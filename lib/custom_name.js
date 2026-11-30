import fs from 'fs';

/**
 * Manajemen nama custom pengguna (user-names.json) dengan in-memory cache
 * untuk eliminasi sync I/O di loop pesan.
 */

const CUSTOM_NAME_FILE = `./${process.env.DB_DIR || 'db'}/user-names.json`;
let customNamesCache = null;
let saveCustomNameTimer = null;

function getCustomNameDb() {
  if (customNamesCache !== null) return customNamesCache;
  if (fs.existsSync(CUSTOM_NAME_FILE)) {
    try {
      customNamesCache = JSON.parse(fs.readFileSync(CUSTOM_NAME_FILE, 'utf8'));
      return customNamesCache;
    } catch (e) {}
  }
  customNamesCache = {};
  return customNamesCache;
}

/**
 * Flush sinkron saat beforeExit (cache masih ada; timer belum jatuh tempo).
 * Dipanggil oleh index.js sebelum proses keluar.
 */
export function flushCustomNameDbSync() {
  if (saveCustomNameTimer) {
    clearTimeout(saveCustomNameTimer);
    saveCustomNameTimer = null;
    try {
      const db = getCustomNameDb();
      fs.writeFileSync(CUSTOM_NAME_FILE, JSON.stringify(db, null, 2), 'utf8');
    } catch (e) {
      console.error('[CustomName DB Flush Error]', e.message);
    }
  }
}

/**
 * Simpan nama custom pengguna (debounce 1 detik).
 */
export function setCustomName(userId, name) {
  const db = getCustomNameDb();
  const cleanId = String(userId)
    .split('@')[0]
    .split(':')[0]
    .replace(/[^0-9]/g, '');
  db[cleanId] = name.trim();
  clearTimeout(saveCustomNameTimer);
  saveCustomNameTimer = setTimeout(async () => {
    try {
      const content = JSON.stringify(db, null, 2);
      if (typeof Bun !== 'undefined' && typeof Bun.write === 'function') {
        await Bun.write(CUSTOM_NAME_FILE, content);
      } else {
        fs.writeFileSync(CUSTOM_NAME_FILE, content, 'utf8');
      }
    } catch (e) {
      console.error('[CustomName DB Write Error]', e.message);
    }
  }, 1000);
}

/**
 * Resolve nama tampilan pengguna dari custom name -> kontak -> pushName -> nomor.
 * `resolvePhoneNumberFromMsg` diimpor lokal untuk menghindari siklus impor.
 */
export async function resolveUserDisplayName(senderJid, pushName = null) {
  const db = getCustomNameDb();
  const cleanJid = String(senderJid || '')
    .split('@')[0]
    .split(':')[0]
    .replace(/[^0-9]/g, '');
  if (db[cleanJid]) return db[cleanJid];

  const { resolvePhoneNumberFromMsg } = await import('./lid_helper.js');
  const realPhone = resolvePhoneNumberFromMsg({
    key: { participant: senderJid, remoteJid: senderJid }
  });
  if (realPhone && db[realPhone]) return db[realPhone];

  if (
    pushName &&
    typeof pushName === 'string' &&
    pushName.trim().length > 0 &&
    !pushName.startsWith('+') &&
    !/^[0-9]{14,}$/.test(pushName)
  ) {
    return pushName.trim();
  }
  if (realPhone) return '+' + realPhone;
  if (cleanJid && cleanJid.length >= 10 && cleanJid.length <= 13) return '+' + cleanJid;
  return 'User';
}

export { CUSTOM_NAME_FILE };
