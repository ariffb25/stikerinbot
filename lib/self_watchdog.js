/**
 * lib/self_watchdog.js — logika watchdog restart (bagian yang bisa diuji).
 * Bahasa: JavaScript (ESM, Bun). Target: repo ini (runtime Bun).
 *
 * Kenapa ada watchdog, bukan relauncher sekali jalan:
 *  `bun build` hanya membuktikan import graph statis. Kode baru bisa lolos lalu
 *  crash saat boot (koneksi, native module, top-level await). Kalau relauncher
 *  hanya menjalankan bot SEKALI, hasilnya bot mati permanen — dan `.update
 *  rollback` mustahil dijalankan karena bot-nya sudah tidak hidup.
 *
 *  Jadi watchdog: jalankan bot, ukur berapa lama dia bertahan. Crash cepat =
 *  masalah boot → coba lagi, lalu rollback git ke SHA sebelum update, lalu coba
 *  sekali lagi. Berhenti sendiri setelah batas, supaya tidak loop selamanya.
 *
 * Modul ini murni: tidak menyentuh proses atau filesystem saat di-import.
 */

/** Batas percobaan sebelum menyerah (total, termasuk percobaan setelah rollback). */
export const MAX_ATTEMPTS = 4;
/** Dianggap "sehat" kalau bertahan selama ini; crash setelahnya bukan masalah boot. */
export const STABLE_MS = 120_000;
/** Percobaan ke berapa rollback dijalankan (butuh satu percobaan lagi untuk membuktikan). */
export const ROLLBACK_AT_ATTEMPT = MAX_ATTEMPTS - 1;

/**
 * Putuskan apa yang harus dilakukan setelah proses bot keluar.
 *
 * @param {{ code:number, ranMs:number, attempts:number,
 *           maxAttempts?:number, stableMs?:number, canRollback?:boolean }} p
 * @returns {{ action:'stop'|'restart'|'rollback-and-restart'|'give-up', attempts:number }}
 *   - stop:                keluar bersih (exit 0) atau sudah hidup cukup lama → jangan ganggu.
 *   - restart:             crash cepat, masih ada jatah → jalankan lagi.
 *   - rollback-and-restart: crash cepat berulang dan ada SHA rollback → kembalikan kode lalu jalankan lagi.
 *   - give-up:             jatah habis → berhenti, biarkan log jadi bukti.
 */
export function decideAfterExit({
  code,
  ranMs,
  attempts,
  maxAttempts = MAX_ATTEMPTS,
  stableMs = STABLE_MS,
  canRollback = false
}) {
  // Exit 0 = berhenti yang disengaja (mis. `.restart` lain, SIGTERM manual).
  if (code === 0) return { action: 'stop', attempts };
  // Bertahan lama lalu mati: bukan masalah boot. Mulai hitungan baru.
  if (ranMs >= stableMs) return { action: 'restart', attempts: 0 };

  const next = attempts + 1;
  if (next >= maxAttempts) return { action: 'give-up', attempts: next };
  if (canRollback && next >= ROLLBACK_AT_ATTEMPT) {
    return { action: 'rollback-and-restart', attempts: next };
  }
  return { action: 'restart', attempts: next };
}

/**
 * Parse argumen watchdog. Nilai posisional, bukan flag library, supaya bisa
 * dipanggil dari shell mana pun tanpa parsing tambahan.
 *
 * Urutan: parentPid cwd entry rollbackSha maxAttempts stableMs logFile
 */
export function parseWatchdogArgs(argv = process.argv.slice(2)) {
  const [parentPid, cwd, entry, rollbackTo, maxAttempts, stableMs, logFile] = argv;
  return {
    parentPid: Number(parentPid) || 0,
    cwd: cwd || process.cwd(),
    entry: entry || 'index.js',
    rollbackTo: rollbackTo && rollbackTo !== '-' ? rollbackTo : null,
    maxAttempts: Number(maxAttempts) || MAX_ATTEMPTS,
    stableMs: Number(stableMs) || STABLE_MS,
    logFile: logFile && logFile !== '-' ? logFile : null
  };
}

/** Argumen shell-escaped untuk spawnRelauncher(). */
export function watchdogArgs({ pid, cwd, entry = 'index.js', rollbackTo = null, logFile }) {
  return [
    String(pid),
    cwd,
    entry,
    rollbackTo || '-',
    String(MAX_ATTEMPTS),
    String(STABLE_MS),
    logFile || '-'
  ];
}
