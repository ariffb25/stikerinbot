import { resolvePhoneNumberFromMsg } from '../../lib/lid_helper.js';
import { normalizePhone, resolveTarget, numFromJid } from '../../lib/group_utils.js';

const handler = async (m, { client, text, args, isOwner, reply, tu }) => {
  if (!isOwner) return reply(tu('owner.only'));

  // Nomor eksplisit di argumen menang atas mention/reply (aksi destruktif).
  const rawInput = (args.join(' ') || text || '').trim();
  let targetNum = rawInput ? normalizePhone(rawInput) : '';
  if (!targetNum) {
    const targetJid = resolveTarget(m, '');
    targetNum = targetJid ? numFromJid(targetJid) : '';
  }
  if (!targetNum && m.quoted) {
    targetNum =
      resolvePhoneNumberFromMsg(m.quoted.key ? { key: m.quoted.key } : null, client) || '';
  }

  if (
    !targetNum ||
    targetNum.length < 10 ||
    targetNum.length > 15 ||
    targetNum.startsWith('1507')
  ) {
    return reply(tu('ban.no_target'));
  }

  const targetJidFinal = `${targetNum}@s.whatsapp.net`;

  if (!global.db.data.users) global.db.data.users = {};
  if (!global.db.data.users[targetJidFinal]) {
    global.db.data.users[targetJidFinal] = {
      name: targetNum,
      limit: 20,
      exp: 0,
      level: 1,
      premium: false,
      banned: true
    };
  } else {
    global.db.data.users[targetJidFinal].banned = true;
  }
  global.db.scheduleSave();

  await reply(tu('ban.success', { num: targetNum }));
};

handler.command = ['ban', 'banned', 'banuser'];
handler.help = ['ban @user'];
handler.tags = ['owner'];
handler.desc = 'Memblokir akses pengguna dari menggunakan perintah bot';
handler.owner = true;
export default handler;
