import { resolvePhoneNumberFromMsg } from '../../lib/lid_helper.js';
import { normalizePhone as cleanPhone } from '../../lib/group_utils.js';

const handler = async (m, { client, from, text, isOwner, reply, tu }) => {
    if (!isOwner) {
        return reply(tu('unban.owner_only'));
    }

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
        return reply(tu('unban.no_target'));
    }

    const targetJid = `${targetNum}@s.whatsapp.net`;
    if (global.db.data?.users?.[targetJid]) {
        global.db.data.users[targetJid].banned = false;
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
