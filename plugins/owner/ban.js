import { resolvePhoneNumberFromMsg } from '../../lib/lid_helper.js';
import { normalizePhone as cleanPhone } from '../../lib/group_utils.js';

const handler = async (m, { client, from, text, args, isOwner, reply, tu }) => {
    if (!isOwner) return reply(tu('owner.only'));

    let targetNum = '';

    if (m.quoted) {
        targetNum = cleanPhone(m.quoted.sender);
        if (!targetNum || targetNum.startsWith('1507') || targetNum.length > 15) {
            targetNum = m.quoted.senderNumber || '';
        }
        if (!targetNum || targetNum.length > 15) {
            targetNum = resolvePhoneNumberFromMsg(m.quoted.key ? { key: m.quoted.key } : null, client) || '';
        }
    } else if (text) {
        targetNum = cleanPhone(text);
    }

    if (!targetNum || targetNum.length < 10) {
        return reply(tu('ban.no_target'));
    }

    const targetJid = `${targetNum}@s.whatsapp.net`;

    if (!global.db.data.users) global.db.data.users = {};
    if (!global.db.data.users[targetJid]) {
        global.db.data.users[targetJid] = { name: targetNum, limit: 20, exp: 0, level: 1, premium: false, banned: true };
    } else {
        global.db.data.users[targetJid].banned = true;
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
