import './config.js';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { reloadLocale } from './i18n.js';
import { resolveGroupAccess } from './group_utils.js';
import { printCommandLog } from './logger.js';
import { handlePluginError } from './error_handler.js';

let _pluginCache = [];
let _pluginMap = new Map();
let _customHandlers = [];
const PLUGINS_DIR = path.join(process.cwd(), 'plugins');
const LOCALES_DIR = path.join(process.cwd(), 'locales');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Anti-Spam Queue / Promise Chain per user
const userQueueMap = new Map();
const COMMAND_COOLDOWN_MS = process.env.COMMAND_COOLDOWN_MS ? parseInt(process.env.COMMAND_COOLDOWN_MS, 10) : 1500;
const COMMAND_REGEX = /^([./!#$])\s*(\w+)(?:\s+([\s\S]*))?$/;
// Deteksi dini respons peringatan/gagal (hanya cek awal string, tanpa trim penuh)
const WARNING_RE = /^\s*(?:⚠️|❌|⛔|🚫|ℹ️)/;

export const loadPlugins = async (dir = PLUGINS_DIR, isSub = false) => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        return [];
    }

    if (!isSub) {
        _pluginCache = [];
        _pluginMap.clear();
        _customHandlers = [];
    }

    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            await loadPlugins(filePath, true);
        } else if (file.endsWith('.js') && !file.startsWith('_') && !file.startsWith('.')) {
            try {
                const module = await import(`${pathToFileURL(filePath).href}?t=${Date.now()}`);
                const plugin = module.default || module;

                if (typeof plugin === 'function') {
                    plugin.filePath = filePath;
                    plugin.relPath = path.relative(PLUGINS_DIR, filePath);
                    _pluginCache.push(plugin);

                    if (Array.isArray(plugin.command)) {
                        for (const cmd of plugin.command) {
                            _pluginMap.set(cmd.toLowerCase(), plugin);
                        }
                    }
                    if (plugin.custom) {
                        _customHandlers.push(plugin);
                    }
                }
            } catch (err) {
                console.error(`[Plugin] Gagal load '${filePath}':`, err.message);
            }
        }
    }

    if (!isSub) {
        console.log(`[Plugin] ✅ Berhasil memuat ${_pluginCache.length} plugins (${_pluginMap.size} commands)`);
    }
    return _pluginCache;
};

export const getLoadedPlugins = () => _pluginCache;

// ─── Watcher Hot Reload ────────────────────────────────────────────────────────
const watchedDirs = new Set();
let debounceTimer = null;

const watchDir = (dir, onChange) => {
    if (watchedDirs.has(dir) || !fs.existsSync(dir)) return;
    watchedDirs.add(dir);

    fs.watch(dir, { persistent: true }, (eventType, filename) => {
        if (!filename || !filename.endsWith('.js') || filename.startsWith('.') || filename.startsWith('_')) return;
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
            try {
                await onChange(filename);
            } catch (e) {
                console.error('[Plugin Watcher] Gagal reload:', e.message);
            }
        }, 500);
    });
};

const onPluginChange = async (filename) => {
    console.log(`[Plugin Watcher] 🔄 Perubahan file: ${filename}, me-reload plugins...`);
    await loadPlugins();
    watchAllDirs(PLUGINS_DIR);
};

// Locale edits: refresh the active locale first, then reload plugins so values
// frozen at import time (e.g. werewolf TEAM/ROLE_INFO) pick up the new strings.
const onLocaleChange = async (filename) => {
    await reloadLocale();
    console.log(`[Locale Watcher] 🔄 ${filename} berubah, locale di-reload`);
    await loadPlugins();
};

const watchAllDirs = (baseDir) => {
    if (!fs.existsSync(baseDir)) return;
    watchDir(baseDir, onPluginChange);
    const entries = fs.readdirSync(baseDir, { withFileTypes: true });
    for (const entry of entries) {
        if (entry.isDirectory()) {
            watchAllDirs(path.join(baseDir, entry.name));
        }
    }
};

export const startPluginWatcher = () => {
    watchAllDirs(PLUGINS_DIR);
    watchDir(LOCALES_DIR, onLocaleChange);
};

// ─── Dispatcher ────────────────────────────────────────────────────────────────
export const handlePluginMessage = async (m, extra) => {
    const text = m.cleanText || m.text || extra.cleanText || '';

    const fullExtra = {
        ...extra,
        conn: extra.client,
        getPlugins: () => _pluginCache,
        // per-user translate: pakai bahasa si pengirim (custom handler juga butuh)
        tu: (key, vars) => global.tu(key, vars, m.sender),
        handleError: (err) => handlePluginError(err, m, { ...extra, conn: extra.client })
    };

    // 1. Command handler (misal: .menu, /ping, $ ls)
    const match = text.match(COMMAND_REGEX);
    if (match) {
        const usedPrefix = match[1];
        const cmdName = match[2].toLowerCase();
        const textParam = (match[3] || '').trim();
        const plugin = _pluginMap.get(cmdName);

        if (plugin) {
            const isOwner = m.isOwner !== undefined ? m.isOwner : extra.isOwner;
            const user = global.db?.data?.users?.[m.sender];

            // ─── BANNED GUARD (Kecuali Owner & Command unban) ───────────
            if (user?.banned && !isOwner && cmdName !== 'unban') {
                let bannedInfo = global.tu('guard.banned_info', undefined, m.sender);
                if (user.bannedExpiry && user.bannedExpiry > Date.now()) {
                    const sisaHari = Math.ceil((user.bannedExpiry - Date.now()) / (24 * 60 * 60 * 1000));
                    const expDateStr = new Date(user.bannedExpiry).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta'
                    });
                    bannedInfo += global.tu('guard.banned_expiry', { days: sisaHari, date: expDateStr }, m.sender);
                }
                bannedInfo += global.tu('guard.banned_contact', undefined, m.sender);

                await (m.reply ? m.reply(bannedInfo) : extra.reply(bannedInfo));
                return true;
            }

            // ─── CHAT MUTE GUARD (Kecuali Owner) ────────────────────────────
            const chatData = global.db?.data?.chats?.[m.chat];
            if (chatData?.isMuted && !isOwner) {
                return true;
            }

            // ─── ANTI-SPAM QUEUE SEQUENTIAL RUNNER (Kecuali Owner) ───────────
            if (!isOwner) {
                // Delay hanya bila sudah ada task pending — command pertama langsung dieksekusi
                const hasPending = userQueueMap.has(m.sender);
                const prevPromise = userQueueMap.get(m.sender) || Promise.resolve();
                const currentTask = prevPromise
                    .catch(() => {})
                    .then(async () => {
                        if (hasPending) await delay(COMMAND_COOLDOWN_MS);
                        return executePlugin(m, plugin, cmdName, textParam, usedPrefix, fullExtra, isOwner);
                    });

                userQueueMap.set(m.sender, currentTask);
                currentTask.finally(() => {
                    if (userQueueMap.get(m.sender) === currentTask) {
                        userQueueMap.delete(m.sender);
                    }
                });

                return await currentTask;
            }

            return await executePlugin(m, plugin, cmdName, textParam, usedPrefix, fullExtra, isOwner);
        }
    }

    // 2. Custom handlers
    for (const customPlugin of _customHandlers) {
        try {
            const handled = await customPlugin(m, fullExtra);
            if (handled) return true;
        } catch (err) {
            console.error('[Custom Plugin Error]', err);
            await handlePluginError(err, m, {
                ...fullExtra,
                command: customPlugin.command?.[0] || 'customHandler',
                isOwner: m.isOwner !== undefined ? m.isOwner : extra.isOwner
            });
            return true;
        }
    }

    return false;
};

/**
 * Bungkus client lewat Proxy untuk melacak apakah bot benar-benar merespons
 * pesan pengguna (chat/sender saat ini) tanpa memutasi objek client bersama.
 */
function wrapClientForTracking(clientInst, m, markResponse) {
    if (!clientInst) return clientInst;

    const isTargetChat = (jid) => jid === m.chat || jid === m.sender;
    const extractText = (content) => {
        if (typeof content === 'string') return content;
        if (content && typeof content === 'object') return content.text || content.caption || '';
        return '';
    };

    // Precompute wrapper sekali (hindari alokasi per-akses)
    let messageProxy = clientInst.message;
    if (clientInst.message && typeof clientInst.message.send === 'function') {
        const origSend = clientInst.message.send.bind(clientInst.message);
        messageProxy = new Proxy(clientInst.message, {
            get(target, prop) {
                if (prop === 'send') {
                    return async (jid, content, ...rest) => {
                        const res = await origSend(jid, content, ...rest);
                        if (isTargetChat(jid)) markResponse(extractText(content));
                        return res;
                    };
                }
                return Reflect.get(target, prop, target);
            }
        });
    }

    let sendMessageWrapper = null;
    if (typeof clientInst.sendMessage === 'function') {
        const origSendMessage = clientInst.sendMessage.bind(clientInst);
        sendMessageWrapper = async (jid, content, ...rest) => {
            const res = await origSendMessage(jid, content, ...rest);
            if (isTargetChat(jid)) markResponse(extractText(content));
            return res;
        };
    }

    return new Proxy(clientInst, {
        get(target, prop) {
            if (prop === 'sendMessage' && sendMessageWrapper) return sendMessageWrapper;
            if (prop === 'message') return messageProxy;
            // Delegasi mentah: kembalikan apa adanya agar identitas & this tetap benar
            return Reflect.get(target, prop, target);
        }
    });
}

/**
 * Eksekusi plugin dengan permission check
 */
async function executePlugin(m, plugin, cmdName, textParam, usedPrefix, fullExtra, isOwner) {
    // Kirim penolakan sesuai bahasa aktif
    const deny = (key) => (m.reply ? m : fullExtra).reply(global.tu(key, undefined, m.sender));

    // 1. Owner Only
    if (plugin.owner && !isOwner) {
        await deny('owner.only');
        return true;
    }

    // 2. Group Only
    if (plugin.group && !m.isGroup) {
        await deny('error.group_only');
        return true;
    }

    // 2b. Group Admin Only
    if (plugin.admin && m.isGroup && !isOwner) {
        let isAdmin = false;
        try {
            ({ isAdmin } = await resolveGroupAccess(fullExtra.conn || fullExtra.client, m));
        } catch (e) {
            console.error('[Admin Guard Error]', e.message);
        }
        if (!isAdmin) {
            await deny('error.admin_only');
            return true;
        }
    }

    // 3. Private Chat Only
    if (plugin.private && m.isGroup) {
        await deny('error.private_only');
        return true;
    }

    let startExec = 0;
    let hasSentWarning = false;
    let responseCount = 0;

    const markResponse = (textContent) => {
        responseCount++;
        if (typeof textContent === 'string' && WARNING_RE.test(textContent)) {
            hasSentWarning = true;
        }
    };

    // Bungkus reply & send helper agar respons terhitung dan status peringatan/gagal input dapat terdeteksi
    const interceptReply = (originalReply) => {
        if (!originalReply) return originalReply;
        return async (...args) => {
            const firstArg = args[0];
            const textContent = typeof firstArg === 'string'
                ? firstArg
                : (firstArg && typeof firstArg === 'object' && firstArg.text) ? firstArg.text : '';
            markResponse(textContent);
            return await originalReply(...args);
        };
    };

    const interceptSendButtons = (originalSendButtons) => {
        if (!originalSendButtons) return originalSendButtons;
        return async (...args) => {
            const textContent = typeof args[0] === 'string' ? args[0] : '';
            markResponse(textContent);
            return await originalSendButtons(...args);
        };
    };

    const interceptSendList = (originalSendList) => {
        if (!originalSendList) return originalSendList;
        return async (...args) => {
            const textContent = typeof args[0] === 'string' ? args[0] : '';
            markResponse(textContent);
            return await originalSendList(...args);
        };
    };

    // Satu wrapper dipakai bersama bila m.reply & extra.reply merujuk fungsi yang sama
    const origExtraReply = fullExtra.reply;
    const origMReply = m.reply;
    const wrappedReply = interceptReply(origExtraReply || origMReply);
    if (m.reply) {
        m.reply = (origMReply === origExtraReply) ? wrappedReply : interceptReply(origMReply);
    }
    if (m.sendButtons) {
        m.sendButtons = interceptSendButtons(m.sendButtons);
    }
    if (m.sendList) {
        m.sendList = interceptSendList(m.sendList);
    }

    // Bungkus client per-eksekusi via Proxy (bukan mutasi objek bersama) agar aman saat konkuren
    const clientInst = fullExtra.conn || fullExtra.client;
    const wrappedClient = wrapClientForTracking(clientInst, m, markResponse);

    const execExtra = {
        ...fullExtra,
        client: wrappedClient,
        conn: wrappedClient,
        reply: wrappedReply
    };

    startExec = Date.now();

    // Reaksi loading TIDAK di-await: eksekusi plugin langsung jalan agar responsif.
    // Finalisasi (✅/❌) menunggu loading selesai demi urutan yang benar.
    let loadingPromise = null;
    if (!plugin.manageReact && typeof m.react === 'function') {
        loadingPromise = (async () => { try { await m.react('⏳'); } catch (_) {} })();
    }

    try {
        await plugin(m, {
            ...execExtra,
            command: cmdName,
            text: textParam,
            args: textParam.split(' ').filter(Boolean),
            usedPrefix,
            isOwner,
            tu: (key, vars) => global.tu(key, vars, m.sender)
        });

        // ✅ HANYA jika benar-benar berhasil, tidak ada warning/error, DAN bot telah merespon pesan
        if (!plugin.manageReact && typeof m.react === 'function') {
            if (loadingPromise) await loadingPromise;
            if (hasSentWarning) {
                try { await m.react('❌'); } catch (_) {}
            } else if (responseCount > 0) {
                try { await m.react('✅'); } catch (_) {}
            }
        }

        const durationMs = Date.now() - startExec;
        printCommandLog({
            cmdName,
            sender: m.sender,
            senderName: m.name || m.pushName,
            isGroup: m.isGroup,
            chatName: fullExtra.chatName || m.chat,
            durationMs
        });

        // ─── REWARD EXP & LEVEL UP ───────────────────────────────────
        if (!hasSentWarning && responseCount > 0) {
            const user = global.db?.data?.users?.[m.sender];
            if (user) {
                const gainedExp = Math.floor(Math.random() * 9) + 1;
                user.exp = (user.exp || 0) + gainedExp;

                const currentLevel = user.level || 1;
                const neededExp = currentLevel * 1000;
                if (user.exp >= neededExp) {
                    user.level = currentLevel + 1;
                    global.db?.scheduleSave();

                    const levelUpMsg = global.t('levelup.message', {
                        num: m.sender.split('@')[0],
                        level: user.level,
                        exp: user.exp.toLocaleString('id-ID')
                    });
                    await (m.reply ? m.reply(levelUpMsg) : fullExtra.reply(levelUpMsg));
                } else {
                    global.db?.scheduleSave();
                }
            }
        }

        return true;
    } catch (err) {
        const durationMs = Date.now() - startExec;
        printCommandLog({
            cmdName,
            sender: m.sender,
            senderName: m.name || m.pushName,
            isGroup: m.isGroup,
            chatName: fullExtra.chatName || m.chat,
            durationMs,
            error: err
        });
        if (loadingPromise) await loadingPromise;
        await handlePluginError(err, m, {
            ...fullExtra,
            command: cmdName,
            isOwner
        });
        return true;
    }
}
