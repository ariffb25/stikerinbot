# AGENTS.md

## Overview & Runtime
- WhatsApp multi-device bot (AMBATRON) built on `zapo-js` (engine), `@zapo-js/*`, and native **Bun** runtime (ES modules).
- Package manager & test runner is strictly **Bun** (`bun install`, `bun test`). Do not use npm/yarn/pnpm commands.

## Key Developer Commands
```bash
# Install dependencies
bun install

# Run unit tests
bun test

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
```

## System Dependencies & Prerequisites
- System packages required on Linux/Debian: `ffmpeg`, `webp` (`libwebp-tools`), `imagemagick`.
- `better-sqlite3` native bindings must be present (resolved via `bun install`).
- Database directory is `./db/` (`database.sqlite`, `user-names.json`, `settings-*.json`).

## Architecture & Conventions
- **Entrypoint:** `index.js`. Initializes `lib/config.js`, `lib/database.js`, connection auth (`SESSION_DIR`), message listener, and plugin watcher.
- **Plugins (`plugins/`):** Auto-discovered dynamically across subdirectories (`general/`, `group/`, `maker/`, `tools/`, `downloader/`, `owner/`, `games/`).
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
- **Self-Hosted / Zero Paid APIs Policy:**
  - Removed external commercial API dependencies (`api.zansxart.me`, limit quotas, rent, VIP/premium). See `deleted.md`.
  - Use local utilities, scrapers, or free endpoints only. Do not reintroduce paid third-party API dependencies or limit counters.
  - EXP gamification (`user.exp`, `user.level`), daily claim, profile, and leaderboard are maintained in `global.db`.
- **API Builder Standard (`global.API` & `global.APIs`):**
  - Always register external REST API providers in `global.APIs` (`lib/config.js`), e.g.:
    ```js
    global.APIs = {
      waifu: 'https://api.waifu.best'
    };
    ```
  - Always build endpoints with `global.API(name, path, query, apikeyqueryname)` or `requestApi()` (`lib/api_client.js`) instead of hardcoded URL strings:
    ```js
    const url = global.API('waifu', '/images', { SortBy: 'Random', IncludedTags: 'waifu' });
    ```
- **Zapo Protocol & MCP Guidelines:**
  - Always consult and query Zapo documentation via MCP (`tools.zapo.query_docs_filesystem_zapo`) for any WhatsApp message handling, media streaming/sending, client methods, connection lifecycle, and event behaviors.
  - Follow official zapo patterns (e.g. `client.message.send`, typed payloads, stream-first media).
- **Environment (`.env`):**
  - Bun natively loads `.env` into `process.env`.
  - Key vars: `SESSION_DIR` (default `session_auth`), `OWNER_NUMBER` (comma-separated digits), `DB_DRIVER` (`sqlite` default), `COMMAND_COOLDOWN_MS` (default 1500).
