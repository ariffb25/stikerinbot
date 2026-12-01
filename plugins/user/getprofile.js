import {
  resolveTarget,
  numFromJid,
  getGroupMetadata,
  findParticipantByJid
} from '../../lib/group_utils.js';
import { resolvePhoneNumberFromLid } from '../../lib/lid_helper.js';

const handler = async (m, { client, text, command, reply, tu }) => {
  const cmd = (command || '').toLowerCase();

  // 1. Tentukan JID target (bisa dari mention, reply, teks nomor, atau diri sendiri)
  let targetJid = resolveTarget(m, text);
  if (!targetJid) {
    if (text) {
      const clean = text.replace(/[^0-9]/g, '');
      if (clean.length >= 9) {
        targetJid = `${clean}@s.whatsapp.net`;
      }
    }
  }

  if (!targetJid) {
    // Jika tidak ada mention/reply/nomor, default ke pengirim pesan
    targetJid = m.sender;
  }

  // Resolusi LID ke Phone JID jika target berupa LID
  if (targetJid.includes('@lid')) {
    let resolvedPhone = resolvePhoneNumberFromLid(targetJid);
    if (!resolvedPhone && m.chat?.endsWith('@g.us') && client?.group?.queryGroupMetadata) {
      try {
        const meta = await getGroupMetadata(client, m.chat);
        const part = findParticipantByJid(meta, targetJid);
        const phone = (part?.phoneNumber || part?.id || part?.jid || '').replace(/[^0-9]/g, '');
        if (phone && phone.length >= 8 && phone.length <= 15) {
          resolvedPhone = phone;
        }
      } catch (_) {}
    }
    if (resolvedPhone) {
      targetJid = `${resolvedPhone}@s.whatsapp.net`;
    }
  }

  const cleanPhone = numFromJid(targetJid);

  try {
    if (cmd === 'getpp' || cmd === 'pp') {
      let ppResult = null;
      try {
        ppResult = await client.profile.getProfilePicture(targetJid, 'image');
      } catch (_) {}

      if (!ppResult || !ppResult.url) {
        return reply(tu('getprofile.no_pp', { phone: cleanPhone }));
      }

      // Kirim gambar langsung via URL foto profil WhatsApp
      return await client.sendMessage(
        m.chat,
        {
          image: { url: ppResult.url },
          caption: tu('getprofile.pp_caption', { phone: cleanPhone })
        },
        { quoted: { key: m.key }, mentions: [targetJid] }
      );
    }

    if (cmd === 'getbio' || cmd === 'bio' || cmd === 'about') {
      let bioText = null;
      try {
        const res = await client.profile.getStatus(targetJid);
        bioText = res?.status;
      } catch (_) {}

      if (!bioText) {
        try {
          bioText = await client.profile.getAboutStatus(targetJid);
        } catch (_) {}
      }

      if (!bioText) {
        return reply(tu('getprofile.no_bio', { phone: cleanPhone }));
      }

      return reply(tu('getprofile.bio_result', { phone: cleanPhone, bio: bioText }));
    }
  } catch (err) {
    console.error('[Inspect Profile Error]', err);
    throw err;
  }
};

handler.help = ['getpp [@user/reply]', 'getbio [@user/reply]'];
handler.tags = ['user'];
handler.command = ['getpp', 'pp', 'getbio', 'bio', 'about'];
handler.desc = 'Ambil foto profil HD dan teks bio asli WhatsApp pengguna';

export default handler;
