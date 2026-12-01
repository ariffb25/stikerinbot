# AGENTS.md

## Overview & Runtime

- WhatsApp multi-device bot (AMBATRON) built on `zapo-js` (engine), `@zapo-js/*`, and native **Bun** runtime (ES modules).
- Package manager & test runner is strictly **Bun** (`bun install`, `bun test`). Do not use npm/yarn/pnpm commands.

## Key Developer Commands

```bash
# Install dependencies
bun install

# Full quality gate (CI pipeline): lint → i18n:check → unit tests
bun run test

# Full CI pipeline locally — sama persis dengan .github/workflows/ci.yml
# (lint 0 warning → format → i18n → test+coverage → report gate → smoke → audit)
bun run ci

# Unit tests only (DB diarahkan ke tmp/test-db via test/setup.js preload)
bun test

# Unit tests + coverage lcov + JUnit report (dipakai CI)
bun run test:coverage --reporter=junit --reporter-outfile=coverage/junit.xml
bun run test:report     # tolak test yang di-skip / laporan kosong
bun run coverage:gate   # ratchet coverage (lihat scripts/ci/coverage-gate.js)

# Boot smoke: import graph lib/, plugin loader, command unik, paritas locale
bun run smoke

# Run a single focused test
bun test test/v201_test.js

# Development with file watch (hot reload for index.js)
bun dev          # bun --watch index.js

# Production / start directly
bun start        # bun index.js

# Interactive setup wizard
bash setup.sh    # or bun run setup

# Sync zapo documentation
bun run docs:update

# Lint only
bun run lint

# Format check (prettier: single quotes, no trailing comma, 100 width)
bun run format:check
```

## System Dependencies & Prerequisites

- System packages required on Linux/Debian: `ffmpeg`, `webp` (`libwebp-tools`), `imagemagick`.
- `better-sqlite3` native bindings must be present (resolved via `bun install`).
- Database directory is `./db/` (`database.sqlite`, `user-names.json`, `settings-*.json`).

## Architecture & Conventions

- **Entrypoint:** `index.js`. Initializes `lib/config.js`, `lib/database.js`, connection auth (`SESSION_DIR`), message listener, and plugin watcher.
- **Plugins (`plugins/`):** Auto-discovered dynamically across subdirectories (`general/`, `group/`, `maker/`, `tools/`, `downloader/`, `owner/`, `games/`, `internet/`, `user/`).
  - Files prefixed with `_` or `.` are skipped by the plugin loader.
  - Runtime has a built-in fs watcher (`lib/plugin_manager.js`) that hot-reloads plugins on change without restarting the bot.
  - Plugin structure: export default function handler `handler(m, extra)`, with metadata attached:
    ```js
    const handler = async (m, { client, reply, text, args, usedPrefix, isOwner }) => { ... };
    handler.command = ['cmd1', 'cmd2'];
    handler.owner = false;  // owner-only guard
    handler.group = false;  // group-only guard
    handler.admin = false;  // group admin guard
    handler.private = false;// private DM only guard
    export default handler;
    ```
- **Status Reactions (no wait messages):** Command status reactions are handled globally — `lib/plugin_manager.js` sends `⏳` on start, `✅` on success (when bot responded), `⚠️` on warning; `lib/error_handler.js` sends `❌` on error. Do NOT add user-facing wait/processing text (e.g. "tunggu sebentar", "sedang diproses", "please wait", "loading...") in plugins/features. Rely on reactions for status; send only meaningful result/error content.
- **Self-Hosted / Zero Paid APIs Policy:**
  - Removed external commercial API dependencies (`api.zansxart.me`, limit quotas, rent, VIP/premium). See `deleted.md`.
  - Use local utilities, scrapers, or free endpoints only. Do not reintroduce paid third-party API dependencies or limit counters.
  - EXP gamification (`user.exp`, `user.level`), daily claim, profile, and leaderboard are maintained in `global.db`.
- **API Builder Standard (`global.API` & `global.APIs`):**
  - Always register external REST API providers in `global.APIs` (`lib/config.js`), e.g.:
    ```js
    global.APIs = {
      waifu: 'https://waifu.imnb.cn:8443'
    };
    ```
  - Map API keys to base URLs in `global.APIKeys` (`lib/config.js`), e.g.:
    ```js
    global.APIKeys = {
      ['https://waifu.imnb.cn:8443']: process.env.WAIFU_API_KEY || ''
    };
    ```
  - Always build endpoints with `global.API(name, path, query, apikeyqueryname)` or `requestApi()` (`lib/api_client.js`) instead of hardcoding URL strings:
    ```js
    const url = global.API('waifu', '/api/open/image/random-info', query, 'apiKey');
    ```
  - Rule: Never write raw domain URLs inside plugins/handlers. When adding any new API integration:
    1. Register base URL in `global.APIs` (`lib/config.js`).
    2. Register API key mapping in `global.APIKeys` if required.
    3. Call via `global.API(name, path, query, apikeyQueryParamName)` in plugin/handler.
- **Zapo Protocol & MCP Guidelines:**
  - Always consult and query Zapo documentation via MCP (`tools.zapo.query_docs_filesystem_zapo`) for any WhatsApp message handling, media streaming/sending, client methods, connection lifecycle, and event behaviors.
  - Follow official zapo patterns (e.g. `client.message.send`, typed payloads, stream-first media).
- **Environment (`.env`):**
  - Bun natively loads `.env` into `process.env`.
  - Key vars: `SESSION_DIR` (default `session_auth`), `OWNER_NUMBER` (comma-separated digits), `DB_DRIVER` (`sqlite` default), `COMMAND_COOLDOWN_MS` (default 1500).

## Internationalization (i18n)

**Aturan wajib:** tidak ada string user-facing yang dikirim mentah. Semua pesan ke pengguna lewat `global.t()`.

### Per-user vs global translate

| Fungsi                | Dipakai untuk                                                                             |
| --------------------- | ----------------------------------------------------------------------------------------- |
| `tu(key, vars)`       | pesan ke user — otomatis pakai bahasa user (`db.users[jid].lang`), fallback bahasa global |
| `global.t(key, vars)` | bahasa global saja: log, laporan owner, nilai module-scope                                |

Di plugin, `tu` sudah di-inject via `extra`:

```js
const handler = async (m, { reply, tu }) => { ... reply(tu('menu.header')) ... };
```

- Handler command: `tu` selalu ada.
- Custom handler (`handler.custom`): beri default `tu = global.t` supaya aman saat dipanggil di test.
- `lib/` dan module scope: tetap `global.t`.

Pengguna ganti bahasa sendiri dengan `.lang <kode>` (tersimpan di `db.users[jid].lang`), reset `.lang reset`, owner ganti global `.lang global <kode>`. Daftar locale dibaca otomatis dari `locales/*.js` (`global.availableLocales()`).

**Saat menambah fitur/teks baru:** setiap string yang berpotensi muncul ke user (balasan command, caption media, `text:`/`caption:` payload, judul tombol, narasi game, pesan error/laporan ke user, label statistik) **wajib** dibuat lewat `global.t()` sejak awal — jangan tulis literal lalu menunggu guard menangkapnya. Langkah wajib sebelum selesai:

1. Definisikan key baru di **kedua** locale (`id.js` + `en.js`), placeholder identik.
2. Panggil `global.t('ns.key', { var })` di kode, jangan literal.
3. Jalankan `bun run i18n:check` — **wajib hijau** (exit 0). Ini gate merge, bukan opsional.

### Sumber

- `locales/id.js` — Bahasa Indonesia (default), `locales/en.js` — English.
- `lib/i18n.js` — loader + `t(key, vars)`, `setLang(lang)`, `localeReady`.
- `global.t` / `global.setLang` diekspos oleh `lib/config.js` (sudah di-load pertama di `index.js`), jadi plugin **tidak perlu import**.
- Bahasa aktif: `BOT_LANG` di `.env` (`id` default). Ganti runtime: `await global.setLang('en')`.

### Pemakaian

```js
reply(global.t('error.group_only')); // tanpa variabel
reply(global.t('member.add_success', { n: '6281234567' })); // dengan interpolasi
```

Placeholder di locale ditulis `{nama}`; `global.t` mengganti semua `{nama}` dari object argumen kedua. Argumen kedua **harus object literal**.

### Key yang sudah ada (pakai dulu, jangan duplikasi)

Namespace: `error.*`, `owner.*`, `group.*`, `groupinfo.*`, `member.*`, `member.err_*`, `approval.*`, `antilink.*`, `hidetag.*`, `setwelcome.*`, `setleave.*`, `setpromote.*`, `setdemote.*`, `claim.*`, `profile.*`, `lb.*`, `menu.*`, `ping.*`, `afk.*`, `qc.*`, `rvo.*`, `hd.*`, `toimg.*`, `sticker.*`, `q.*`, `downloader.*`, `waifu.*`, `jadibot.*`, `ban.*`, `unban.*`, `bcg.*`, `blbcg.*`, `botmode.*`, `toggle.*`, `mutebot.*`, `setbio.*`, `setname.*`, `setpp.*`, `getprofile.*`, `join.*`, `multisend.*`, `upsw.*`, `eval.*`, `exec.*`, `srv.*`, `ww.*`, `anticall.*`, `revoke.*`, `guard.*`, `levelup.*`, `spotify.err_*`, `sticker_audio.err_*`, `database.*`, `common.*`, `brat.*`, `doi.*`, `isbn.*`, `lang.*`, `btn.*`, `time.*`, `api.*`.

### Menambah key baru

1. Tambah ke **kedua** file locale, sisipkan **sebelum** baris `};` penutup (jangan append setelahnya).
2. Key wajib ada di `id.js` DAN `en.js` dengan placeholder identik.
3. Verifikasi: `bun run i18n:check`.

### Cakupan wajib i18n

Semua string yang berpotensi diterima oleh **manusia mana pun** lewat WhatsApp:

| Kategori                                                           | Contoh                             | Wajib i18n? |
| ------------------------------------------------------------------ | ---------------------------------- | ----------- |
| Balasan command ke user                                            | `reply(...)`, `text:`, `caption:`  | ✅ Ya       |
| Pesan event grup (welcome, leave, promote, demote)                 | template default & custom          | ✅ Ya       |
| Narasi game / tombol interaktif                                    | Werewolf, button label             | ✅ Ya       |
| Label statistik owner (`.srv`, `.ping`)                            | header, row label                  | ✅ Ya       |
| `throw new Error('...')` — masuk owner DM via `error.report_error` | pesan error Indonesia              | ✅ Ya       |
| Level up, QR jadibot, notif unban                                  | pesan sistem otomatis              | ✅ Ya       |
| `console.log/warn/error`                                           | log terminal developer             | ❌ Tidak    |
| `handler.desc` / `handler.help`                                    | tidak dicetak ke chat              | ❌ Tidak    |
| JID, mime type, URL, vcard, emoji reaksi murni                     | teknis/passthrough                 | ❌ Tidak    |
| Passthrough konten user                                            | `content.text`, `q.text`, `result` | ❌ Tidak    |

**Aturan `throw new Error()`:** selalu pakai `global.t()` di dalam argumen — pesan ini berpotensi dikirim ke owner DM oleh `lib/error_handler.js` lewat `error.report_error`. File yang perlu `global.t` sebelum `throw` tapi tidak di-import-chain `config.js` wajib tambah `import './config.js';` di atas.

### Guard otomatis (wajib lulus sebelum merge)

```bash
bun run i18n:check   # scripts/check-i18n.js
```

Menangkap 5 kelas pelanggaran:

1. Hardcoded `reply()` / `text:` / `caption:` literal
2. `sendButtons()` title literal
3. `const NAME = '<literal>'` yang dikirim ke user (termasuk prefix/suffix template)
4. `throw new Error('<kata Indonesia>')` — bocor ke owner DM
5. Paritas key id↔en, placeholder mismatch, `global.t('key')` yang tidak ada di locale

Exit 1 bila ada pelanggaran. Suppress satu baris dengan `// i18n-ignore` **hanya** untuk passthrough murni.

Audit manual tambahan (semua literal berkalimat di luar `global.t`): `bun scripts/audit-literal.js`.

### Hot-reload locale saat development

Edit file di `locales/` → watcher otomatis (`startPluginWatcher` di `index.js`) mendeteksi perubahan, reload locale aktif (cache-bust via `?v=N`), lalu reload semua plugin sehingga nilai module-scope beku juga terupdate. Tidak perlu restart proses.

### Catatan `setLang` runtime

Nilai `global.t()` yang dievaluasi di **module scope** (contoh `TEAM`/`ROLE_INFO` di `lib/werewolf.js`) ter-freeze pada bahasa saat modul di-import. Hot-reload watcher (edit `locales/`) menangani ini dengan reload plugin setelah reload locale — sehingga nilai module-scope ikut refresh. Bahasa boot via `BOT_LANG` aman karena locale dimuat sebelum modul lain (`await localeReady` di `lib/config.js`).

## Memory Efficiency & Anti-Leak Guidelines (Bun Runtime)

- **Bounded In-Memory Caches:**
  - Never use unbounded `Map` or `Set` collections for events/chats (`chatNameCache`, `richHandlers`, `groupMetadata`, `anti_call`).
  - Always enforce bounded LRU, maximum size cap (e.g. 500-1000 items), or explicit TTL expiration with automated pruning.
  - Event listeners and interactive callbacks (e.g. `richHandlers` in Werewolf/Games) must explicitly unbind (`offRichReply`) on completion, timeout, or game teardown.
- **Native Bun Memory Management:**
  - Prefer `Bun.file()` / `Bun.write()` over heavy sync Node `fs` operations where streaming is possible.
  - Periodic garbage collection trigger: Bun exposes `Bun.gc(true)` for aggressive manual GC cycles (ideal during scheduled hourly cleanup or idle connection intervals).
- **Buffer & Stream Handling:**
  - Avoid accumulating large media buffers in memory (`Buffer.concat` on multi-megabyte streams). Stream directly to disk or consumer when handling videos/audio.
  - Clean up all temporary files created under `/tmp` or `os.tmpdir()` immediately inside `finally` blocks.
- **Database & Disk I/O:**
  - Keep `better-sqlite3` databases in WAL mode (`journal_mode = WAL`, `synchronous = NORMAL`).
  - Keep `message_cache.sqlite` bounded via periodic indexed `DELETE WHERE timestamp < ?` pruning and avoid duplicated in-memory JSON caching.
  - Avoid synchronous `fs.readFileSync` inside tight message loops (e.g. `user-names.json` and settings files should be cached in-memory and persisted debounced).
