/**
 * mention.js — normalizer mention WhatsApp terpusat untuk semua jalur kirim.
 *
 * Tujuan: SETIAP nomor/ID yang dikirim bot diparse otomatis menjadi tag
 * `@<angka>` + JID di `mentions` yang benar-benar cocok (PN atau LID), termasuk
 * saat nomor bukan anggota chat/grup. Tidak boleh ada tag palsu / nomor bocor.
 *
 * Kunci render WhatsApp: token `@<angka>` di teks HARUS sama dengan bagian
 * angka JID di `mentions`. Resolver di sini memilih JID (PN/LID) yang angkanya
 * identik dengan token teks, jadi hasilnya selalu konsisten.
 *
 * Format zapo: `options.mentions` di-merge `resolveSendContextInfo` ke
 * `contextInfo.mentionedJids`.
 */

import { getGroupMetadata } from './group_utils.js';

const PHONE_PLUS = /(?<![\w/@=+.])\+(\d[\d\s().-]{6,22}\d)(?!\d)/g;
const PHONE_AT = /(?<![A-Za-z0-9._%+-])@(\d{7,15})(?!\w)/g;
const TEXT_KEYS = new Set(['text', 'caption', 'conversation']);

const digitsOnly = (v) => String(v ?? '').replace(/[^0-9]/g, '');
const pnJid = (num) => `${num}@s.whatsapp.net`;
const numOf = (jid) => digitsOnly(String(jid).replace(/@.+/, '').split(':')[0]);

const isPlain = (o) =>
  o &&
  typeof o === 'object' &&
  !Array.isArray(o) &&
  !Buffer.isBuffer(o) &&
  !(o instanceof Uint8Array) &&
  (Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);

function extractTextNumbers(text, out) {
  if (typeof text !== 'string' || !text) return;
  for (const m of text.matchAll(PHONE_PLUS)) {
    const d = digitsOnly(m[1]);
    if (d.length >= 9 && d.length <= 15) out.add(d);
  }
  for (const m of text.matchAll(PHONE_AT)) out.add(m[1]);
}

function walkCollect(node, out, depth = 0) {
  if (depth > 8 || node == null || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const v of node) walkCollect(v, out, depth + 1);
    return;
  }
  if (!isPlain(node)) return;
  for (const [k, v] of Object.entries(node)) {
    if (typeof v === 'string' && TEXT_KEYS.has(k)) extractTextNumbers(v, out);
    else if (v && typeof v === 'object') walkCollect(v, out, depth + 1);
  }
}

function collectExplicitJids(content, options, out) {
  const sources = [options?.mentions, content?.mentions, content?.contextInfo?.mentionedJid];
  for (const src of sources) {
    if (!src) continue;
    for (const j of Array.isArray(src) ? src : [src]) {
      if (!j) continue;
      const s = String(j);
      if (s.includes('@')) out.add(s);
      else {
        const d = digitsOnly(s);
        if (d) out.add(pnJid(d));
      }
    }
  }
}

function rewriteText(str) {
  if (typeof str !== 'string' || !str) return str;
  let out = str.replace(PHONE_PLUS, (_, raw) => `@${digitsOnly(raw)}`);
  out = out.replace(PHONE_AT, (_, num) => `@${num}`);
  return out;
}

function walkRewrite(node, depth = 0) {
  if (depth > 8 || node == null || typeof node !== 'object') return node;
  if (Array.isArray(node)) return node.map((v) => walkRewrite(v, depth + 1));
  if (!isPlain(node)) return node;
  const out = {};
  for (const [k, v] of Object.entries(node)) {
    if (typeof v === 'string' && TEXT_KEYS.has(k)) out[k] = rewriteText(v);
    else if (v && typeof v === 'object') out[k] = walkRewrite(v, depth + 1);
    else out[k] = v;
  }
  return out;
}

const participantJids = (p) =>
  [p?.phoneNumber, p?.jid, p?.lid, p?.id].filter(Boolean).map((j) => String(j));

/** JID peserta yang angka-nya persis sama dengan token teks (PN atau LID). */
function jidForToken(participant, token) {
  const cands = participantJids(participant);
  for (const c of cands) if (c.includes('@') && numOf(c) === token) return c;
  const pn = cands.find((c) => c.endsWith('@s.whatsapp.net'));
  if (pn) return pn;
  return cands.find((c) => c.includes('@')) || null;
}

function findParticipantForToken(meta, token) {
  for (const p of meta?.participants || []) {
    if (participantJids(p).some((j) => numOf(j) === token)) return p;
  }
  return null;
}

/** token -> JID terbaik; fallback PN bila tak ada di grup (tetap ditag). */
async function resolveTokens(textNums, { client, jid } = {}) {
  const map = new Map();
  let meta = null;
  if (client && typeof jid === 'string' && jid.endsWith('@g.us')) {
    try {
      meta = await getGroupMetadata(client, jid);
    } catch {
      meta = null;
    }
  }
  for (const token of textNums) {
    const p = meta ? findParticipantForToken(meta, token) : null;
    map.set(token, (p && jidForToken(p, token)) || pnJid(token));
  }
  return map;
}

/**
 * @param {string|object} content isi pesan
 * @param {object} options opsi kirim zapo
 * @param {{client?: any, jid?: string}} ctx konteks target chat (opsional)
 * @returns {Promise<{content: string|object, options: object}>}
 */
export async function normalizeMentions(content, options = {}, ctx = {}) {
  const textNums = new Set();
  if (typeof content === 'string') extractTextNumbers(content, textNums);
  else walkCollect(content, textNums);

  const explicit = new Set();
  collectExplicitJids(content, options, explicit);

  const next = typeof content === 'string' ? rewriteText(content) : walkRewrite(content);

  if (textNums.size === 0 && explicit.size === 0) {
    const cleaned = { ...options };
    delete cleaned.mentions;
    if (cleaned.contextInfo) {
      const ci = { ...cleaned.contextInfo };
      delete ci.mentionedJid;
      cleaned.contextInfo = ci;
    }
    return { content: next, options: cleaned };
  }

  const resolved = await resolveTokens(textNums, ctx);
  const mentions = new Set(explicit);
  const explicitNums = new Set([...explicit].map(numOf));
  for (const token of textNums) {
    if (explicitNums.has(token)) continue; // JID eksplisit menang (hindari fake tag)
    mentions.add(resolved.get(token) || pnJid(token));
  }

  const finalMentions = [...mentions];
  const opts = { ...options, mentions: finalMentions };
  if (content?.contextInfo?.mentionedJid || options?.contextInfo?.mentionedJid) {
    opts.contextInfo = { ...(options.contextInfo || {}), mentionedJid: finalMentions };
  }
  return { content: next, options: opts };
}

export default normalizeMentions;
