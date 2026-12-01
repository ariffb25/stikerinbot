import { resolvePhoneNumberFromMsg } from '../../lib/lid_helper.js';
import { normalizePhone, resolveTarget, numFromJid } from '../../lib/group_utils.js';

const handler = async (m, { client, text, args, isOwner, reply, tu }) => {
  if (!isOwner) {
    return reply(tu('unban.owner_only'));
  }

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
    return reply(tu('unban.no_target'));
  }

  const targetJidFinal = `${targetNum}@s.whatsapp.net`;
  if (global.db.data?.users?.[targetJidFinal]) {
    global.db.data.users[targetJidFinal].banned = false;
    global.db.scheduleSave();
  }
  return reply(tu('unban.success', { num: targetNum }));
};

handler.command = ['unban', 'unbanned', 'lepasban', 'bukaunban'];
handler.help = ['unban @user'];
handler.tags = ['owner'];
handler.desc = 'Membuka status banned akun (Khusus Owner)';
handler.owner = true;

export default handler;
