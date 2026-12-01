// plugins/maker/brat.js — teks → gambar gaya "brat" → stiker WhatsApp.
// Runtime: Bun · Deps: @napi-rs/canvas (via lib/brat.js) · Target: chat pribadi/grup.
import { renderBratWebp, BRAT_MAX_CHARS } from '../../lib/brat.js';
import { addExif } from '../../lib/converter.js';

const PACK = 'AMBATRON';

/** Ambil teks dari argumen; kalau kosong, coba teks/kaption pesan yang di-reply. */
function pickText(m, text) {
  const direct = String(text || '').trim();
  if (direct) return direct;
  const q = m.quoted;
  if (q) {
    const fromQuote = (
      q.text ||
      q.caption ||
      q.msg?.conversation ||
      q.msg?.extendedTextMessage?.text ||
      ''
    ).trim();
    if (fromQuote) return fromQuote;
  }
  return '';
}

const handler = async (m, { client, from, reply, tu, text, usedPrefix, command }) => {
  const raw = pickText(m, text);
  if (!raw) {
    return reply(
      tu('brat.missing_text', {
        prefix: usedPrefix || '.',
        cmd: command || 'brat'
      })
    );
  }

  if (raw.length > BRAT_MAX_CHARS) {
    return reply(tu('brat.too_long', { max: BRAT_MAX_CHARS, count: raw.length }));
  }

  try {
    const { buffer } = await renderBratWebp(raw, { size: 512 });
    const sticker = await addExif(buffer, PACK);
    await client.sendMessage(from, { sticker }, { quoted: { key: m.key } });
  } catch (err) {
    console.error('[Brat Error]', err);
    return reply(tu('brat.error'));
  }
};

handler.command = ['brat', 'bratsticker'];
handler.help = ['brat <teks>'];
handler.tags = ['maker'];
handler.desc = 'Teks jadi stiker gaya "brat"';
export default handler;
