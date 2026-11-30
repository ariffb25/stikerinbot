import { tmpdir } from 'os';
import fs from 'fs';
import path from 'path';
import { messageCache } from './message_cache.js';
import { getGroupName } from './group_utils.js';
import { resolvePhoneNumberFromLid } from './lid_helper.js';

/**
 * Cache nama chat & ID pesan terkirim — state terisolasi, bounded agar tidak bocor memori.
 * Digunakan oleh index.js (orchestrator) dan siap dipakai modul lain tanpa duplikasi.
 */

const MAX_CHAT_NAME_CACHE = 500;
const chatNameCache = new Map(); // jid -> display name

const MAX_SENT_MESSAGE_IDS = 1000;
const sentMessageIds = new Set(); // pesan yang dikirim bot sendiri (hindari double-log)

export function setChatName(id, name) {
  if (!id || !name) return;
  if (chatNameCache.size >= MAX_CHAT_NAME_CACHE) {
    const oldest = chatNameCache.keys().next().value;
    if (oldest) chatNameCache.delete(oldest);
  }
  chatNameCache.set(id, name);
}

export function markSentMessageId(id) {
  if (!id) return;
  if (sentMessageIds.size >= MAX_SENT_MESSAGE_IDS) {
    const oldest = sentMessageIds.values().next().value;
    if (oldest) sentMessageIds.delete(oldest);
  }
  sentMessageIds.add(id);
}

export function hasSentMessageId(id) {
  return sentMessageIds.has(id);
}

/**
 * Resolve nama target chat: cache -> nama grup -> LID/PN -> kontak -> default.
 * `cli` diperlukan untuk query nama grup melalui zapo.
 */
export async function resolveChatTargetName(cli, chatJid, defaultName = '') {
  if (!chatJid) return defaultName || 'Unknown';
  let chatTargetName = chatNameCache.get(chatJid) || '';
  const isGroup = chatJid.endsWith('@g.us');
  if (!chatTargetName && isGroup) {
    chatTargetName = await getGroupName(cli, chatJid);
    if (chatTargetName) setChatName(chatJid, chatTargetName);
  }
  if (!chatTargetName && !isGroup) {
    const pn = chatJid.endsWith('@lid')
      ? resolvePhoneNumberFromLid(chatJid)
      : chatJid.split('@')[0] || '';
    chatTargetName = (pn && chatNameCache.get(pn + '@s.whatsapp.net')) || defaultName || pn;
    if (chatTargetName && chatTargetName !== pn) setChatName(chatJid, chatTargetName);
  }
  return chatTargetName || defaultName || chatJid.split('@')[0] || 'Unknown';
}

/**
 * Maintenance berkala: bersihkan cache pesan lama, temp file, dan trigger Bun GC.
 */
export async function cleanOldCache() {
  messageCache.clean();
  try {
    const tmp = tmpdir();
    const now = Date.now();
    // async: scan /tmp bisa ratusan entri, jangan blok event loop
    const files = await fs.promises.readdir(tmp);
    await Promise.all(
      files.map(async (file) => {
        if (!/^[a-z0-9]+_(in|out|stk|pp|timg)/i.test(file)) return;
        const fp = path.join(tmp, file);
        try {
          const st = await fs.promises.stat(fp);
          if (now - st.mtimeMs > 30 * 60 * 1000) await fs.promises.unlink(fp);
        } catch {}
      })
    );
  } catch {}
  if (typeof Bun !== 'undefined' && typeof Bun.gc === 'function') {
    Bun.gc(true);
  }
}
