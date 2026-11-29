import './lib/config.js';
import { WaClient, createStore, createPinoLogger, fetchLatestWaWebVersion, downloadMediaMessage, unwrapMessage, getContentType } from 'zapo-js';
import { createSqliteStore } from '@zapo-js/store-sqlite';
import { createMediaProcessor } from '@zapo-js/media-utils';
import './lib/database.js';
import fs from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import axios from 'axios';
import qrcode from 'qrcode-terminal';

import { resolvePhoneNumberFromMsg, resolvePhoneNumberFromLid } from './lib/lid_helper.js';
import { restoreClonedSessions } from './lib/jadibot_zapo.js';
import { loadPlugins, startPluginWatcher, handlePluginMessage, getLoadedPlugins } from './lib/plugin_manager.js';
import { smsg, downloadMedia } from './lib/simple.js';
import { getRichHandler } from './lib/rich_handler.js';
import { handleDeadPlayerChat, restoreWwGames } from './lib/werewolf.js';
import { getBotSettings, isAccessAllowed } from './lib/settings.js';
import { startBannedExpiryScheduler } from './lib/banned_scheduler.js';
import { evaluateAntiCall } from './lib/anti_call.js';
import { messageCache } from './lib/message_cache.js';
import { printMessageLog, logger } from './lib/logger.js';
import { renderTerminalImage } from './lib/terminal_image.js';
import { getGroupName, invalidateGroupCache } from './lib/group_utils.js';

const AUTH_DIR_NAME = process.env.SESSION_DIR || "session_auth";
const CHAT_LOG_FILE = path.join('db', `chat-${AUTH_DIR_NAME}.log`);

function appendChatLog(line) {
    fs.promises.appendFile(CHAT_LOG_FILE, line, 'utf8').catch(() => {});
}

let client = null;
const MAX_CHAT_NAME_CACHE = 500;
const chatNameCache = new Map();

function setChatName(id, name) {
    if (!id || !name) return;
    if (chatNameCache.size >= MAX_CHAT_NAME_CACHE) {
        const oldest = chatNameCache.keys().next().value;
        if (oldest) chatNameCache.delete(oldest);
    }
    chatNameCache.set(id, name);
}

async function resolveChatTargetName(cli, chatJid, defaultName = '') {
    if (!chatJid) return defaultName || 'Unknown';
    let chatTargetName = chatNameCache.get(chatJid) || '';
    const isGroup = chatJid.endsWith('@g.us');
    if (!chatTargetName && isGroup) {
        chatTargetName = await getGroupName(cli, chatJid);
        if (chatTargetName) setChatName(chatJid, chatTargetName);
    }
    if (!chatTargetName && !isGroup) {
        const pn = chatJid.endsWith('@lid') ? resolvePhoneNumberFromLid(chatJid) : (chatJid.split('@')[0] || '');
        chatTargetName = (pn && chatNameCache.get(pn + '@s.whatsapp.net')) || defaultName || pn;
        if (chatTargetName && chatTargetName !== pn) setChatName(chatJid, chatTargetName);
    }
    return chatTargetName || defaultName || chatJid.split('@')[0] || 'Unknown';
}

const MAX_SENT_MESSAGE_IDS = 1000;
const sentMessageIds = new Set();
function markSentMessageId(id) {
    if (!id) return;
    if (sentMessageIds.size >= MAX_SENT_MESSAGE_IDS) {
        const oldest = sentMessageIds.values().next().value;
        if (oldest) sentMessageIds.delete(oldest);
    }
    sentMessageIds.add(id);
}

async function cleanOldCache() {
    messageCache.clean();
    try {
        const tmp = tmpdir();
        const now = Date.now();
        // async: scan /tmp bisa ratusan entri, jangan blok event loop
        const files = await fs.promises.readdir(tmp);
        await Promise.all(files.map(async (file) => {
            if (!/^[a-z0-9]+_(in|out|stk|pp|timg)/i.test(file)) return;
            const fp = path.join(tmp, file);
            try {
                const st = await fs.promises.stat(fp);
                if (now - st.mtimeMs > 30 * 60 * 1000) await fs.promises.unlink(fp);
            } catch {}
        }));
    } catch {}
    if (typeof Bun !== 'undefined' && typeof Bun.gc === 'function') {
        Bun.gc(true);
    }
}

// Scheduled maintenance: bersihkan cache pesan lama, temp files, dan Bun GC tiap 30 menit
const maintenanceTimer = setInterval(() => cleanOldCache().catch(() => {}), 30 * 60 * 1000);
if (maintenanceTimer.unref) maintenanceTimer.unref();
cleanOldCache().catch(() => {});

// In-memory cache untuk user-names.json & settings untuk eliminasi sync I/O di loop pesan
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

function flushCustomNameDbSync() {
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

process.on('beforeExit', flushCustomNameDbSync);
// lib/database.js memegang SIGINT/SIGTERM; hook ini dipanggil sebelum DB flush + exit.
global.onShutdown = async () => {
    flushCustomNameDbSync();
    try {
        // jangan biarkan disconnect menggantung shutdown
        await Promise.race([
            client ? client.disconnect() : Promise.resolve(),
            new Promise((r) => { const t = setTimeout(r, 5000); t.unref?.(); })
        ]);
    } catch (e) {}
};

function setCustomName(userId, name) {
    const db = getCustomNameDb();
    const cleanId = String(userId).split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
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

function resolveUserDisplayName(senderJid, pushName = null) {
    const db = getCustomNameDb();
    const cleanJid = String(senderJid || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
    if (db[cleanJid]) return db[cleanJid];
    const realPhone = resolvePhoneNumberFromMsg({ key: { participant: senderJid, remoteJid: senderJid } });
    if (realPhone && db[realPhone]) return db[realPhone];
    if (pushName && typeof pushName === 'string' && pushName.trim().length > 0 && !pushName.startsWith('+') && !/^[0-9]{14,}$/.test(pushName)) {
        return pushName.trim();
    }
    if (realPhone) return '+' + realPhone;
    if (cleanJid && cleanJid.length >= 10 && cleanJid.length <= 13) return '+' + cleanJid;
    return 'User';
}

function getRealMessage(message) {
    if (!message) return message;
    if (message.ephemeralMessage?.message) return getRealMessage(message.ephemeralMessage.message);
    if (message.viewOnceMessage?.message) return getRealMessage(message.viewOnceMessage.message);
    if (message.viewOnceMessageV2?.message) return getRealMessage(message.viewOnceMessageV2.message);
    if (message.viewOnceMessageV2Extension?.message) return getRealMessage(message.viewOnceMessageV2Extension.message);
    if (message.documentWithCaptionMessage?.message) return getRealMessage(message.documentWithCaptionMessage.message);
    return message;
}

function getMessageType(msg) {
    const content = getRealMessage(msg.message);
    if (!content) return 'Other';
    if (content.conversation || content.extendedTextMessage?.text) return 'Text';
    if (content.imageMessage) return 'Image';
    if (content.stickerMessage) return 'Sticker';
    if (content.audioMessage) return 'Audio';
    if (content.videoMessage) return content.videoMessage.gifPlayback ? 'GIF' : 'Video';
    if (content.documentMessage) {
        const mime = content.documentMessage.mimetype || '';
        if (mime.startsWith('image/')) return 'Image (File)';
        if (mime.startsWith('video/')) return 'Video (File)';
        return 'Document';
    }
    return 'Other';
}

function getMessageText(msg) {
    const content = getRealMessage(msg.message);
    if (!content) return '';
    return content.conversation ||
           content.extendedTextMessage?.text ||
           content.imageMessage?.caption ||
           content.videoMessage?.caption ||
           content.documentMessage?.caption ||
           content.buttonsResponseMessage?.selectedButtonId ||
           content.listResponseMessage?.singleSelectReply?.selectedRowId ||
           content.templateButtonReplyMessage?.selectedId ||
           '';
}

function parseOutgoingContent(content) {
    if (typeof content === 'string') {
        return {
            mtype: 'conversation',
            text: content,
            media: null
        };
    }
    if (!content || typeof content !== 'object') {
        return { mtype: 'Other', text: String(content || ''), media: null };
    }
    if (content.type) {
        let mtype = 'Other';
        let text = '';
        const media = content.media || null;
        switch (content.type) {
            case 'text':
                mtype = 'extendedTextMessage';
                text = content.text || '';
                break;
            case 'image':
                mtype = 'imageMessage';
                text = content.caption || '';
                break;
            case 'video':
                mtype = 'videoMessage';
                text = content.caption || '';
                break;
            case 'sticker':
                mtype = 'stickerMessage';
                text = '';
                break;
            case 'audio':
                mtype = 'audioMessage';
                text = content.ptt ? '(Voice Note)' : '(Audio)';
                break;
            case 'document':
                mtype = 'documentMessage';
                text = content.caption || content.fileName || '';
                break;
            case 'reaction':
                mtype = 'reactionMessage';
                text = content.emoji || '';
                break;
            case 'revoke':
                mtype = 'protocolMessage';
                text = '(Revoke Message)';
                break;
            default:
                mtype = `${content.type}Message`;
                text = content.text || content.caption || content.body || '';
                break;
        }
        return { mtype, text, media };
    }

    if (content.interactiveMessage) {
        return {
            mtype: 'interactiveMessage',
            text: content.interactiveMessage.body?.text || '',
            media: null
        };
    }

    const mtype = getMessageType({ message: content }) || 'Other';
    const text = getMessageText({ message: content }) || '';
    return { mtype, text, media: null };
}

function toProtoMessage(content, parsed) {
    if (typeof content === 'string') {
        return { conversation: content };
    }
    if (content && typeof content === 'object') {
        if (content.type) {
            switch (content.type) {
                case 'text':
                    return { conversation: content.text };
                case 'image':
                    return { imageMessage: { caption: content.caption } };
                case 'video':
                    return { videoMessage: { caption: content.caption } };
                case 'sticker':
                    return { stickerMessage: {} };
                case 'audio':
                    return { audioMessage: {} };
                case 'document':
                    return { documentMessage: { caption: content.caption, fileName: content.fileName } };
                default:
                    return content;
            }
        }
        return content;
    }
    return { conversation: String(content || '') };
}

function setupClientMessageLogging(cli) {
    if (!cli?.message || cli.message._sendWrapped) return;

    const originalSend = cli.message.send.bind(cli.message);

    cli.message.send = async (to, content, options = {}) => {
        const res = await originalSend(to, content, options);

        try {
            const msgId = res?.id || `out_${Date.now()}`;
            markSentMessageId(msgId);

            const parsed = parseOutgoingContent(content);
            const mType = parsed.mtype || 'Other';
            const isGroup = typeof to === 'string' && to.endsWith('@g.us');

            const myJid = cli.user?.id || cli.auth?.credentials?.pnJid || cli.auth?.credentials?.meJid || `${process.env.PHONE_NUMBER || 'bot'}@s.whatsapp.net`;
            const myNumber = myJid ? myJid.split('@')[0].split(':')[0] : '';
            const myName = cli.user?.name || cli.auth?.credentials?.meDisplayName || 'Me (Bot)';

            const chatTargetName = await resolveChatTargetName(cli, to);

            const protoMsg = toProtoMessage(content, parsed);
            const rawMsgObj = {
                key: {
                    remoteJid: to,
                    id: msgId,
                    fromMe: true
                },
                message: protoMsg,
                messageTimestamp: Math.floor(Date.now() / 1000),
                pushName: myName
            };

            const mObj = {
                raw: rawMsgObj,
                message: protoMsg,
                key: rawMsgObj.key,
                id: msgId,
                chat: to,
                isGroup,
                sender: myJid,
                senderNumber: myNumber,
                realPhone: myNumber,
                name: myName,
                pushName: myName,
                mtype: mType,
                text: parsed.text || '',
                cleanText: parsed.text || '',
                quoted: options?.quote || options?.quoted || null,
                mentionedJid: Array.isArray(options?.mentions) ? options.mentions : (content?.contextInfo?.mentionedJid || [])
            };

            printMessageLog(mObj, {
                mtype: mType,
                senderName: myName,
                chatName: chatTargetName
            });

            // Preview media (foto/stiker) keluar jika ada buffer
            if (['imageMessage', 'stickerMessage'].includes(mType) && parsed.media) {
                (async () => {
                    try {
                        const buf = parsed.media;
                        if (Buffer.isBuffer(buf) || buf instanceof Uint8Array) {
                            const rendered = await renderTerminalImage(buf);
                            if (rendered) process.stdout.write(rendered + '\n');
                        }
                    } catch (_) {}
                })();
            }

            // Tulis ke chat.log (non-blocking)
            appendChatLog(`[${new Date().toISOString()}] [${mType}] From: (${myName} <${myJid}>) | Chat: (${chatTargetName}) | Msg: ${parsed.text || ''}\n`);

            if (res?.id) {
                messageCache.save(rawMsgObj);
            }
        } catch (err) {
            console.error('[Outgoing Log Error]', err);
        }

        return res;
    };

    cli.message._sendWrapped = true;
}

// zapo tidak auto-reconnect: backoff kita sendiri (lihat handler 'connection')
const MAX_RECONNECT_ATTEMPTS = 10;
let reconnectAttempt = 0;

async function connectToWhatsApp() {
    const authDir = process.env.SESSION_DIR ? String(process.env.SESSION_DIR).trim() : 'session_auth';
    console.log(`[WA-BOT-CONNECT] Starting with zapo, sessionDir: ${authDir}`);

    const sqlitePath = path.join('db', `zapo-${authDir}.sqlite`);
    const store = createStore({
        backends: {
            sqlite: createSqliteStore({ path: sqlitePath, driver: 'auto' })
        },
        providers: {
            auth: 'sqlite', signal: 'sqlite', senderKey: 'sqlite', appState: 'sqlite',
            messages: 'sqlite', threads: 'sqlite', contacts: 'sqlite', privacyToken: 'sqlite',
            preKey: 'sqlite', session: 'sqlite', identity: 'sqlite',
            retry: 'sqlite', groupMetadata: 'sqlite', deviceList: 'sqlite', messageSecret: 'sqlite'
        }
    });

    const pinoLogger = await createPinoLogger({ level: 'silent' });

    const mediaProcessor = createMediaProcessor();

    client = new WaClient({
        store,
        sessionId: authDir,
        version: async () => (await fetchLatestWaWebVersion()).version,
        recoverFromClientTooOld: true,
        connectTimeoutMs: 30000,
        nodeQueryTimeoutMs: 30000,
        deviceBrowser: 'Safari',
        deviceOsDisplayName: 'macOS',
        history: { enabled: false },
        media: { processor: mediaProcessor }
    }, pinoLogger);

    setupClientMessageLogging(client);

    client.on('auth_qr', ({ qr }) => {
        console.log(`[QR] Scan QR code:`);
        qrcode.generate(qr, { small: true });
    });

    client.on('auth_pairing_code', ({ code }) => {
        const fmt = code?.match(/.{1,4}/g)?.join('-') || code;
        console.log('\n====================================================');
        console.log(`  KODE PAIRING BOT: [  ${fmt}  ]`);
        console.log('====================================================\n');
    });

    client.on('auth_paired', ({ credentials }) => {
        logger.success('PAIR', `Berhasil terhubung ke akun! JID: ${credentials?.meJid}`);
    });

    client.on('connection', async (event) => {
        if (event.status === 'open') {
            reconnectAttempt = 0;
            logger.success('CONNECT', 'Koneksi WhatsApp berhasil tersambung!');
            const myJidRaw = client.auth?.credentials?.pnJid || client.auth?.credentials?.meJid || `${process.env.PHONE_NUMBER || '628567611130'}@s.whatsapp.net`;
            const cleanMyNumber = myJidRaw.split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
            client.user = {
                id: `${cleanMyNumber}@s.whatsapp.net`,
                lid: client.auth?.credentials?.meLid || '',
                name: client.auth?.credentials?.meDisplayName || 'AMBATRON'
            };
            setupClientMessageLogging(client);


            // Helper to resolve media input (Buffer, local file path, stream, or remote URL)
            const resolveMediaSource = async (mediaInput, defaultMime = '') => {
                if (!mediaInput) return { media: null, mimetype: defaultMime };
                if (Buffer.isBuffer(mediaInput) || mediaInput instanceof Uint8Array) {
                    return { media: mediaInput, mimetype: defaultMime };
                }
                if (typeof mediaInput === 'object' && typeof mediaInput.pipe === 'function') {
                    return { media: mediaInput, mimetype: defaultMime };
                }
                if (typeof mediaInput === 'object' && mediaInput.url) {
                    const res = await axios.get(mediaInput.url, { responseType: 'stream', timeout: 60000 });
                    const mime = res.headers?.['content-type']?.split(';')?.[0] || defaultMime;
                    const cl = res.headers?.['content-length'];
                    if (cl && parseInt(cl, 10) === 0) {
                        throw new Error(global.t('error.media_stream_empty'));
                    }
                    return { media: res.data, mimetype: mime };
                }
                if (typeof mediaInput === 'string') {
                    if (mediaInput.startsWith('http://') || mediaInput.startsWith('https://')) {
                        const res = await axios.get(mediaInput, { responseType: 'stream', timeout: 60000 });
                        const mime = res.headers?.['content-type']?.split(';')?.[0] || defaultMime;
                        const cl = res.headers?.['content-length'];
                        if (cl && parseInt(cl, 10) === 0) {
                            throw new Error(global.t('error.media_stream_empty'));
                        }
                        return { media: res.data, mimetype: mime };
                    }
                    if (fs.existsSync(mediaInput)) {
                        return { media: mediaInput, mimetype: defaultMime };
                    }
                }
                return { media: mediaInput, mimetype: defaultMime };
            };

            // Baileys-compatible sendMessage wrapper for Zapo
            client.sendMessage = async (jid, content, options = {}) => {
                const quoted = options.quoted || content.contextInfo?.quoted;
                const sendOpts = quoted ? { quote: quoted } : {};

                // Support mentions forwarding
                const rawMentions = options.mentions || content.mentions || content.contextInfo?.mentionedJid || [];
                const mentions = Array.isArray(rawMentions) ? rawMentions.filter(Boolean) : [];
                if (mentions.length > 0) {
                    sendOpts.mentions = mentions;
                }

                let res = null;

                // Reaction
                if (content.reactionMessage) {
                    return client.message.send(jid, { type: 'reaction', emoji: content.reactionMessage.text, target: content.reactionMessage.key });
                }

                // Revoke / Delete Message
                if (content.delete) {
                    const d = content.delete;
                    const targetId = d?.id || (typeof d === 'string' ? d : '');
                    if (targetId) {
                        return client.message.send(jid, {
                            type: 'revoke',
                            target: {
                                id: targetId,
                                remoteJid: d?.remoteJid || jid,
                                fromMe: d?.fromMe ?? true,
                                participant: d?.participant
                            }
                        }, sendOpts).catch(() => {});
                    }
                }

                // Sticker from buffer or file path
                if (content.sticker) {
                    const resolved = await resolveMediaSource(content.sticker, 'image/webp');
                    const payload = { type: 'sticker', media: resolved.media };
                    res = await client.message.send(jid, payload, sendOpts);
                }
                // Image from buffer, file path, or URL
                else if (content.image) {
                    const resolved = await resolveMediaSource(content.image, content.mimetype || 'image/jpeg');
                    const payload = {
                        type: 'image',
                        media: resolved.media,
                        caption: content.caption || '',
                        mimetype: content.mimetype || resolved.mimetype || 'image/jpeg'
                    };
                    res = await client.message.send(jid, payload, sendOpts);
                }
                // Video from buffer, file path, or URL
                else if (content.video) {
                    const resolved = await resolveMediaSource(content.video, content.mimetype || 'video/mp4');
                    const payload = {
                        type: 'video',
                        media: resolved.media,
                        caption: content.caption || '',
                        mimetype: content.mimetype || resolved.mimetype || 'video/mp4'
                    };
                    res = await client.message.send(jid, payload, sendOpts);
                }
                // Audio
                else if (content.audio) {
                    const resolved = await resolveMediaSource(content.audio, content.mimetype || 'audio/mp4');
                    const payload = {
                        type: 'audio',
                        media: resolved.media,
                        mimetype: content.mimetype || resolved.mimetype || 'audio/mp4',
                        ptt: content.ptt || false
                    };
                    res = await client.message.send(jid, payload, sendOpts);
                }
                // Document
                else if (content.document) {
                    const resolved = await resolveMediaSource(content.document, content.mimetype || 'application/octet-stream');
                    const payload = {
                        type: 'document',
                        media: resolved.media,
                        mimetype: content.mimetype || resolved.mimetype || 'application/octet-stream',
                        fileName: content.fileName || 'file',
                        caption: content.caption || ''
                    };
                    res = await client.message.send(jid, payload, sendOpts);
                }
                // Text (plain string or { text: '...' })
                else if (typeof content === 'string' || content.text || content.conversation || content.extendedTextMessage?.text) {
                    const text = typeof content === 'string' ? content : (content.text || content.conversation || content.extendedTextMessage?.text || '');
                    const payload = { type: 'text', text };
                    if (mentions.length > 0) {
                        payload.contextInfo = payload.contextInfo || {};
                        payload.contextInfo.mentionedJid = mentions;
                    }
                    res = await client.message.send(jid, payload, sendOpts);
                }
                // Interactive / Native Flow / Rich message / Raw passthrough
                else if (content && typeof content === 'object') {
                    res = await client.message.send(jid, content, sendOpts);
                } else {
                    console.warn('[sendMessage] Unhandled content type:', content);
                }

                if (res?.id) {
                    messageCache.save({
                        key: { remoteJid: jid, id: res.id, fromMe: true },
                        message: typeof content === 'string' ? { conversation: content } : content
                    });
                }
                return res;
            };
            await loadPlugins();
            startPluginWatcher();
            startBannedExpiryScheduler(client);
            setTimeout(() => {
                restoreClonedSessions().catch(console.error);
                try { restoreWwGames(client); } catch (e) { console.error('[Werewolf Restore]', e.message); }
            }, 3000);
        } else if (event.status === 'close') {
            logger.warn('CONNECT', `Koneksi terputus: ${event.reason || 'Closed'}`);
            if (event.reason === 'failure_client_too_old') {
                logger.info('CONNECT', 'Mendeteksi client_too_old, menjalankan auto-recover...');
                await client.runClientTooOldRecover().catch((e) => console.error('[AutoRecover Error]', e.message || e));
                return;
            }
            // zapo tidak auto-reconnect; backoff eksponensial, stop saat logout/fatal
            if (event.isLogout || event.reason === 'loggedOut' || event.reason === 'loggedOutElsewhere') {
                logger.warn('CONNECT', 'Sesi logout — perlu pairing ulang, reconnect dihentikan.');
                return;
            }
            if (reconnectAttempt >= MAX_RECONNECT_ATTEMPTS) {
                console.error(`[Reconnect] Menyerah setelah ${reconnectAttempt} percobaan.`);
                return;
            }
            const delayMs = Math.min(30_000, 1_000 * 2 ** reconnectAttempt);
            reconnectAttempt += 1;
            logger.info('CONNECT', `Reconnect dalam ${delayMs}ms (percobaan ${reconnectAttempt}/${MAX_RECONNECT_ATTEMPTS})`);
            setTimeout(() => {
                client?.connect().catch((e) => console.error('[Reconnect Error]', e.message || e));
            }, delayMs);
        }
    });

    client.on('contacts.update', (updates) => {
        for (const update of updates) {
            if (update.id && (update.name || update.notify || update.verifiedName)) {
                setChatName(update.id, update.name || update.notify || update.verifiedName);
            }
        }
    });

    // ─── ANTI-CALL HANDLER ──────────────────────────────────────────────────
    client.on('call', async (callEvent) => {
        const botSettings = getBotSettings();
        if (!botSettings.antiCall) return;

        const callerJid = callEvent.callerPnJid || callEvent.callCreatorJid || callEvent.from || '';
        if (!callerJid || (global.isOwner && global.isOwner(callerJid))) return; // Jangan blokir owner

        // 1 panggilan memancarkan banyak event (offer/transport/terminate) →
        // gate ini hanya memproses OFFER pertama & membatasi pesan per caller
        const gate = evaluateAntiCall(callEvent, callerJid);
        if (!gate.handle) return;

        logger.warn('Anti-Call', `Menolak panggilan dari: ${callerJid} (tipe: ${callEvent.type || 'unknown'}, id: ${callEvent.callId || '-'})`);
        try {
            // Tolak panggilan via lowLevelCoordinator jika ada
            if (client.lowLevel?.sendNode && callEvent.callId) {
                await client.lowLevel.sendNode({
                    tag: 'call',
                    attrs: {
                        to: callerJid,
                        id: callEvent.callId
                    },
                    content: [{
                        tag: 'reject',
                        attrs: {
                            'call-id': callEvent.callId,
                            'call-creator': callEvent.callCreatorJid || callerJid,
                            count: '0'
                        }
                    }]
                }).catch(() => {});
            }

            // Jika panggilan dari grup (group call), cukup reject saja tanpa ban & tanpa pesan
            const isGroupCall = (callEvent.chatId || callEvent.from || '').endsWith('@g.us');
            if (!isGroupCall) {
                const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
                const now = Date.now();

                if (!global.db.data.users) global.db.data.users = {};
                const existingUser = global.db.data.users[callerJid];
                
                // Akumulatif: jika sudah banned dan masih ada sisa waktu, tambahkan 30 hari dari expiry sebelumnya
                const currentExpiry = (existingUser?.banned && existingUser?.bannedExpiry && existingUser.bannedExpiry > now)
                    ? existingUser.bannedExpiry
                    : now;
                const expiryTime = currentExpiry + thirtyDaysMs;
                const wasAlreadyBanned = Boolean(existingUser?.banned && existingUser?.bannedExpiry && existingUser.bannedExpiry > now);

                if (!existingUser) {
                    global.db.data.users[callerJid] = {
                        name: callerJid.split('@')[0],
                        exp: 0,
                        level: 1,
                        banned: true,
                        bannedExpiry: expiryTime,
                        bannedReason: 'Call Bot'
                    };
                } else {
                    existingUser.banned = true;
                    existingUser.bannedExpiry = expiryTime;
                    existingUser.bannedReason = 'Call Bot';
                }
                global.db.scheduleSave();

                // Kirim pesan peringatan (maksimal 1x per 5 menit untuk caller yang sama)
                if (gate.notify) {
                    const expDateStr = new Date(expiryTime).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta'
                    });
                    const sisaHariTotal = Math.ceil((expiryTime - now) / (24 * 60 * 60 * 1000));
                    const tambahMsg = wasAlreadyBanned
                        ? global.t('anticall.extra_repeat', { total: sisaHariTotal, date: expDateStr })
                        : global.t('anticall.extra_first', { date: expDateStr });

                    await client.sendMessage(callerJid, {
                        text: global.t('anticall.warn', { tambah: tambahMsg })
                    }).catch(() => {});
                }
            }
        } catch (err) {
            console.error('[Anti-Call Error]', err.message);
        }
    });

    // ─── GROUP MEMBERSHIP CHANGE LISTENER (WELCOME / BYE / PROMOTE / DEMOTE) ───
    client.on('group', async (event) => {
        try {
            if (!event.groupJid || !event.participants?.length) return;
            if (!isAccessAllowed({ isOwner: false, isGroup: true, chat: event.groupJid })) return;
            const chatJid = event.groupJid;
            invalidateGroupCache(chatJid);
            const chatData = global.db?.data?.chats?.[chatJid];

            let groupMeta = null;
            try {
                groupMeta = await client.group.queryGroupMetadata(chatJid);
            } catch (_) {}

            const groupSubject = groupMeta?.subject || chatData?.subject || global.t('common.group_default');
            const groupDesc = groupMeta?.desc || groupMeta?.description || chatData?.desc || '-';

            // 1. ACTION: ADD (GABUNG / DITAMBAHKAN)
            if (event.action === 'add') {
                if (chatData?.welcome === false) return;

                const newMembers = [];
                for (const p of event.participants) {
                    const userJid = typeof p === 'string' ? p : (p.jid || p.id);
                    if (!userJid) continue;
                    if (!event.simulate && userJid === client.user?.id) continue;
                    newMembers.push(userJid);
                }

                if (newMembers.length === 0) return;

                const userTags = newMembers.map(j => `@${j.split('@')[0].split(':')[0]}`).join(', ');
                let welcomeTemplate = chatData?.sWelcome || global.t('group.default_welcome');

                const welcomeText = welcomeTemplate
                    .replace(/@user/g, userTags)
                    .replace(/@subject/g, groupSubject)
                    .replace(/@desc/g, groupDesc);

                await client.sendMessage(chatJid, {
                    text: welcomeText,
                    mentions: newMembers
                }).catch(() => {});
                return;
            }

            // 2. ACTION: REMOVE / PROMOTE / DEMOTE
            for (const p of event.participants) {
                const userJid = typeof p === 'string' ? p : (p.jid || p.id);
                if (!userJid) continue;
                if (!event.simulate && userJid === client.user?.id) continue;
                const userNum = userJid.split('@')[0].split(':')[0];

                if (event.action === 'remove') {
                    if (chatData?.leave === false) continue;
                    let byeTemplate = chatData?.sBye || global.t('group.default_leave');
                    const byeText = byeTemplate
                        .replace(/@user/g, `@${userNum}`)
                        .replace(/@subject/g, groupSubject)
                        .replace(/@desc/g, groupDesc);

                    await client.sendMessage(chatJid, {
                        text: byeText,
                        mentions: [userJid]
                    }).catch(() => {});
                } else if (event.action === 'promote') {
                    if (chatData?.detect === false) continue;
                    let promoteTemplate = chatData?.sPromote || global.t('group.default_promote');
                    const promoteText = promoteTemplate
                        .replace(/@user/g, `@${userNum}`)
                        .replace(/@subject/g, groupSubject)
                        .replace(/@desc/g, groupDesc);

                    await client.sendMessage(chatJid, {
                        text: promoteText,
                        mentions: [userJid]
                    }).catch(() => {});
                } else if (event.action === 'demote') {
                    if (chatData?.detect === false) continue;
                    let demoteTemplate = chatData?.sDemote || global.t('group.default_demote');
                    const demoteText = demoteTemplate
                        .replace(/@user/g, `@${userNum}`)
                        .replace(/@subject/g, groupSubject)
                        .replace(/@desc/g, groupDesc);

                    await client.sendMessage(chatJid, {
                        text: demoteText,
                        mentions: [userJid]
                    }).catch(() => {});
                }
            }
        } catch (err) {
            console.error('[Group Event Error]', err.message);
        }
    });

    client.on('message', async (event) => {
        const rawMsg = event.raw || event;
        if (!rawMsg.message) return;

        // Skip duplicate logging/processing jika pesan sudah tercatat saat dikirim bot sendiri
        if (rawMsg.key?.id && sentMessageIds.has(rawMsg.key.id)) {
            return;
        }

        let m;
        try {
            m = await smsg(client, event);
        } catch (e) {
            console.error('[smsg error]', e);
            m = rawMsg;
        }

        const mType = m.mtype || getMessageType(rawMsg);
        const mText = m.text || '';
        const text = mText;
        const cleanText = m.cleanText || text.trim();

        const sender = m.sender || rawMsg.key.participant || rawMsg.key.remoteJid || '';
        const senderName = m.name || (rawMsg.key.fromMe ? 'Me (Bot)' : (rawMsg.pushName || sender.split('@')[0] || 'Unknown'));

        // Nama chat: cache kontak → nama grup (ter-cache) → LID→PN→kontak → pushName → nomor
        let chatTargetName = await resolveChatTargetName(client, m.chat, m.name || m.pushName);
        if (!m.isGroup && !rawMsg.key.fromMe && (m.name || m.pushName)) {
            setChatName(m.chat, m.name || m.pushName);
        }

        printMessageLog(m, {
            mtype: mType,
            senderName,
            chatName: chatTargetName
        });

        // ─── TAMPILKAN PREVIEW MEDIA (FOTO/STIKER) SECARA DEFAULT ────────────
        const isMediaImg = ['imageMessage', 'stickerMessage', 'videoMessage'].includes(mType) ||
            Boolean(rawMsg.message?.imageMessage || rawMsg.message?.stickerMessage || rawMsg.message?.videoMessage);

        if (isMediaImg) {
            (async () => {
                try {
                    let buf = null;
                    if (typeof m.download === 'function') {
                        buf = await m.download().catch(() => null);
                    }
                    if (!buf && m.quoted && typeof m.quoted.download === 'function') {
                        buf = await m.quoted.download().catch(() => null);
                    }
                    if (!buf) {
                        buf = await downloadMedia(rawMsg, client).catch(() => null);
                    }
                    if (buf && buf.length > 0) {
                        const rendered = await renderTerminalImage(buf);
                        if (rendered) process.stdout.write(rendered + '\n');
                    }
                } catch (_) {}
            })();
        }

        // Tulis ke chat.log (non-blocking)
        appendChatLog(`[${new Date().toISOString()}] [${mType}] From: (${senderName} <${sender}>) | Chat: (${chatTargetName}) | Msg: ${mText}\n`);

        const myJid = client.user?.id || '';
        const myNumber = myJid.split('@')[0].split(':')[0];
        const myLid = client.user?.lid || '';
        const senderNumber = sender.split('@')[0].split(':')[0];

        // ─── PENGATURAN MODE BOT (PUBLIC / SELF & GROUP ACCESS) ────────────────
        const isOwner = Boolean(m.isOwner);
        if (!isAccessAllowed({ isOwner, isGroup: m.isGroup, chat: m.chat })) return;

        // ─── Rich Reply (Tombol/List native flow) Intercept ───────────────────
        if (m.richReply) {
            const richHandler = getRichHandler(m.richReply.id);
            if (richHandler) {
                try {
                    await richHandler(m, m.richReply);
                } catch (err) {
                    console.error('[RichReply Handler Error]', err);
                }
                return;
            }
        }

        // ─── Werewolf: cegah pemain yang sudah gugur chat di grup ─────────────
        try {
            if (await handleDeadPlayerChat(client, m)) return;
        } catch (e) {}

        const isCommand = Boolean(m.richReply) || cleanText.startsWith('.') || cleanText.startsWith('!') || cleanText.startsWith('/') || cleanText.startsWith('#') || cleanText.startsWith('$') || cleanText.startsWith('>') || /https?:\/\/[^\s]+/i.test(cleanText);

        // Cek apakah pesan ini bagian dari session interaktif plugin (misal kirim VN untuk stiker audio saat mode self)
        let isPluginSession = false;
        try {
            const loaded = getLoadedPlugins();
            for (const p of loaded) {
                if (typeof p.hasActiveSession === 'function' && p.hasActiveSession(m)) {
                    isPluginSession = true;
                    break;
                }
            }
        } catch (_) {}

        // Hanya skip pesan bot sendiri jika BUKAN command / link dari Owner / session interaktif aktif
        if (!isCommand && !isPluginSession && (sender === myJid || sender === myLid || (myNumber && senderNumber === myNumber))) {
            return;
        }

        if (rawMsg.key?.remoteJid === 'status@broadcast') {
            if (getBotSettings().autoReadStatus) {
                try {
                    const statusSender = rawMsg.key.participant || sender;
                    await client.message.sendReceipt('status@broadcast', [rawMsg.key.id], {
                        participant: statusSender,
                        type: 'read'
                    });
                    logger.info('Auto-Read Status', `Tandai status dibaca: ${statusSender} (${rawMsg.key.id})`);
                } catch (e) {
                    console.error('[Auto-Read Status Error]', e.message || e);
                }
            }
            return;
        }

        messageCache.save(rawMsg);

        let remoteJid = rawMsg.key.remoteJid;

        if (rawMsg.key.fromMe && !remoteJid.endsWith('@g.us')) {
            remoteJid = myJid ? myJid.split(':')[0] + '@s.whatsapp.net' : remoteJid;
        }

        const from = m.chat || rawMsg.key.remoteJidAlt || rawMsg.key.remoteJid;
        const quotedMsg = { ...rawMsg, key: { ...rawMsg.key, remoteJid: from } };

        const senderJid = m.sender || rawMsg.key.participant || rawMsg.key.remoteJid || '';
        const realPhone = m.realPhone || resolvePhoneNumberFromMsg(rawMsg, client) || senderJid.split('@')[0].split(':')[0];

        // Auto-Read Message (Centang Biru) jika fitur autoReadMessage aktif
        if (getBotSettings().autoReadMessage && !rawMsg.key.fromMe && rawMsg.key.id && m.chat !== 'status@broadcast') {
            try {
                const participant = m.isGroup ? (rawMsg.key.participant || sender) : undefined;
                await client.message.sendReceipt(m.chat, [rawMsg.key.id], {
                    participant,
                    type: 'read'
                }).catch(() => {});
            } catch (e) {}
        }

        const reply = m.reply;

        const pluginHandled = await handlePluginMessage(m, {
            client,
            from,
            quotedMsg,
            cleanText,
            senderJid,
            realPhone,
            isOwner,
            reply,
            chatName: chatTargetName
        });
        if (pluginHandled) return;

        // ─── AUTO DOWNLOADER SOSMED (DIPINDAH KE PLUGIN DOWNLOADER) ───────────
    });

    const rawPhone = (process.env.PHONE_NUMBER || process.env.SESSION_DIR || '').replace(/[^0-9]/g, '');

    let hasStoredSession = false;
    try {
        const checkDb = new (await import('better-sqlite3')).default(sqlitePath, { readonly: true });
        const row = checkDb.prepare("SELECT me_jid FROM auth_credentials WHERE session_id = ?").get(authDir);
        hasStoredSession = Boolean(row?.me_jid);
        checkDb.close();
    } catch(e) {}

    const connectPromise = client.connect();

    if (!hasStoredSession && rawPhone && rawPhone.length >= 10) {
        try {
            console.log(`[Pairing] Waiting for auth_qr... (phone: ${rawPhone})`);
            const pairingReady = new Promise((resolve) => {
                const onQr = () => { cleanup(); resolve(true); };
                const onTimeout = () => { cleanup(); resolve(false); };
                const cleanup = () => {
                    client.removeListener('auth_qr', onQr);
                    clearTimeout(timer);
                };
                client.once('auth_qr', onQr);
                const timer = setTimeout(onTimeout, 10000);
            });
            const ready = await pairingReady;
            if (ready) {
                const code = await Promise.race([
                    client.auth.requestPairingCode(rawPhone),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('requestPairingCode timeout')), 20000))
                ]);
                const formatted = code.match(/.{1,4}/g)?.join('-') || code;
                console.log(`[Pairing] Code for ${rawPhone}: ${code} (${formatted})`);
            } else {
                console.log('[Pairing] auth_qr not received within 10s');
            }
        } catch (err) {
            console.error('[Auto Pairing Error]', err.message);
        }
    } else {
        console.log(`[Pairing] Skipping pairing (hasStoredSession=${hasStoredSession})`);
    }

    await connectPromise;
}


// Jangan biarkan rejection/exception lolos tanpa jejak (listener plugin async).
process.on('unhandledRejection', (e) => console.error('[Unhandled Rejection]', e?.stack || e));
process.on('uncaughtException', (e) => console.error('[Uncaught Exception]', e?.stack || e));

connectToWhatsApp().catch((e) => {
    console.error('[Boot] Gagal start:', e?.stack || e);
    process.exit(1);
});
