import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import './config.js';

const DB_DIR = path.join(process.cwd(), process.env.DB_DIR || 'db');
if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
}

const DEFAULT_SQLITE_FILE = path.join(DB_DIR, 'database.sqlite');

/**
 * SQLite Adapter (Default)
 */
export class SqliteAdapter {
    constructor(filePath = DEFAULT_SQLITE_FILE) {
        this.filePath = filePath;
        this.db = null;
        this.lastSavedCache = new Map();
    }

    async init() {
        this.db = new Database(this.filePath);
        this.db.pragma('journal_mode = WAL');
        this.db.pragma('synchronous = NORMAL');
        this.db.pragma('busy_timeout = 5000');
        this.db.pragma('temp_store = MEMORY');
        this.db.pragma('mmap_size = 30000000000');
        this.db.pragma('cache_size = -2000'); // 2MB in-memory cache

        this.db.exec(`
            CREATE TABLE IF NOT EXISTS bot_data (
                category TEXT,
                id TEXT,
                data TEXT,
                PRIMARY KEY (category, id)
            )
        `);

        this.readStmt = this.db.prepare('SELECT category, id, data FROM bot_data');
        this.insertStmt = this.db.prepare(`
            INSERT INTO bot_data (category, id, data)
            VALUES (?, ?, ?)
            ON CONFLICT(category, id) DO UPDATE SET data = excluded.data
        `);
        this.deleteStmt = this.db.prepare('DELETE FROM bot_data WHERE category = ? AND id = ?');

        this.saveTransaction = this.db.transaction((data) => {
            for (const category of Object.keys(data)) {
                if (typeof data[category] !== 'object' || data[category] === null) continue;

                for (const id of Object.keys(data[category])) {
                    const val = data[category][id];
                    const cacheKey = `${category}:${id}`;
                    if (val === undefined) {
                        if (this.lastSavedCache.has(cacheKey)) {
                            this.deleteStmt.run(category, id);
                            this.lastSavedCache.delete(cacheKey);
                        }
                    } else {
                        const str = typeof val === 'string' ? val : JSON.stringify(val);
                        if (this.lastSavedCache.get(cacheKey) !== str) {
                            this.insertStmt.run(category, id, str);
                            this.lastSavedCache.set(cacheKey, str);
                        }
                    }
                }
            }
        });
    }

    async read() {
        if (!this.db || !this.readStmt) return {};
        const rows = this.readStmt.all();
        const result = {};

        for (const row of rows) {
            if (!result[row.category]) result[row.category] = {};
            this.lastSavedCache.set(`${row.category}:${row.id}`, row.data);
            try {
                result[row.category][row.id] = JSON.parse(row.data);
            } catch {
                result[row.category][row.id] = row.data;
            }
        }
        return result;
    }

    async write(data) {
        if (!this.db || !data || !this.saveTransaction) return false;
        this.saveTransaction(data);
        return true;
    }

    async close() {
        if (this.db) {
            try { this.db.close(); } catch {}
            this.db = null;
        }
    }
}

/**
 * Main Pluggable Database Orchestrator
 */
class BotDatabase {
    constructor() {
        this.adapter = this._resolveAdapter();
        this.data = {
            users: {},
            chats: {},
            settings: {},
            stats: {},
            msgs: {},
            games: {},
            accounts: {}
        };
        this.isLoaded = false;
        this.dirty = false;
        this.lastWriteAt = 0;
        this.saveTimer = null;
        this.init();
    }

    _resolveAdapter() {
        const driver = (process.env.DB_DRIVER || 'sqlite').toLowerCase();
        if (driver !== 'sqlite') {
            // ponytail: only sqlite is implemented; add a real adapter when a deployment needs it
            throw new Error(global.t('database.err_unsupported', { driver }));
        }
        return new SqliteAdapter();
    }

    async init() {
        try {
            await this.adapter.init();
            await this.read();
        } catch (e) {
            console.error('[Database Init Error]', e);
        }
    }

    async read() {
        try {
            const rawData = await this.adapter.read();
            const categories = ['users', 'chats', 'settings', 'stats', 'msgs', 'games', 'accounts', 'werewolf'];
            for (const cat of categories) {
                this.data[cat] = { ...this.data[cat], ...(rawData[cat] || {}) };
            }
            this.isLoaded = true;
            return this.data;
        } catch (err) {
            console.error('[Database Read Error]', err);
            return this.data;
        }
    }

    async write() {
        if (!this.isLoaded) return false;
        try {
            await this.adapter.write(this.data);
            this.dirty = false;
            this.lastWriteAt = Date.now();
            return true;
        } catch (err) {
            console.error('[Database Write Error]', err);
            return false;
        }
    }

    scheduleSave() {
        this.dirty = true;
        if (this.saveTimer) clearTimeout(this.saveTimer);
        this.saveTimer = setTimeout(() => {
            this.write().catch(() => {});
        }, 1000);
    }
}

// Inisialisasi Database instance
export const db = new BotDatabase();
global.db = db;

const autoSaveTimer = setInterval(() => {
    // Tulis bila ada perubahan tertandai, atau paksa tiap 5 menit sebagai jaring pengaman
    // (menangkap mutasi yang lupa memanggil scheduleSave).
    const db = global.db;
    const forceDue = db && Date.now() - (db.lastWriteAt || 0) > 5 * 60 * 1000;
    if (db?.isLoaded && (db.dirty || forceDue)) {
        db.write().catch(() => {});
        if (typeof Bun !== 'undefined' && typeof Bun.gc === 'function') {
            Bun.gc(false); // Non-blocking GC cycle setelah sync database berkala
        }
    }
}, 60 * 1000);
if (autoSaveTimer.unref) autoSaveTimer.unref();

const handleShutdown = async () => {
    try {
        await global.onShutdown?.();
    } catch (e) {}
    if (global.db) {
        try {
            await global.db.write();
        } catch (e) {}
    }
};

process.on('SIGINT', () => { handleShutdown().finally(() => process.exit(0)); });
process.on('SIGTERM', () => { handleShutdown().finally(() => process.exit(0)); });
process.on('beforeExit', () => { handleShutdown(); });

export default db;
