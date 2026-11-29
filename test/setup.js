/**
 * setup.js — preload khusus `bun test`.
 * Selalu arahkan DB ke folder sementara; test tidak boleh menyentuh db/ produksi
 * walau `.env` berisi DB_DIR.
 */
import fs from 'node:fs';
import path from 'node:path';

process.env.DB_DIR = path.join('tmp', 'test-db');
fs.mkdirSync(path.resolve(process.cwd(), process.env.DB_DIR), { recursive: true });
