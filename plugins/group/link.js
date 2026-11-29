const OFFICIAL_GROUP_1 = 'https://chat.whatsapp.com/FuE56R4VMclGufccHN9RCz';
const OFFICIAL_GROUP_2 = 'https://chat.whatsapp.com/Bek3XeV1a432DMf4xuenRU';

const handler = async (m, { client, from, reply }) => {
    // 1. JIKA DI CHAT PRIBADI (PC / DM)
    if (!m.isGroup) {
        return reply(global.t('group.link_official', {
            link1: OFFICIAL_GROUP_1,
            link2: OFFICIAL_GROUP_2
        }));
    }

    // 2. JIKA DI DALAM GRUP
    try {
        if (!client?.group?.queryInviteCode) {
            return reply(global.t('group.link_no_support'));
        }

        const inviteCode = await client.group.queryInviteCode(from);
        if (!inviteCode) {
            return reply(global.t('group.link_fail'));
        }

        const groupLink = `https://chat.whatsapp.com/${inviteCode}`;
        await reply(global.t('group.link_result', { link: groupLink }));
    } catch (err) {
        console.error('[Link Group Error]', err.message);
        if (err.message?.includes('not-authorized') || err.message?.includes('admin') || err.message?.includes('403') || err.message?.includes('401')) {
            return reply(global.t('error.bot_not_admin'));
        }
        throw err;
    }
};

handler.command = ['link', 'linkgc', 'linkgroup', 'gclink', 'gruplink'];
handler.help = ['link'];
handler.tags = ['group'];
handler.desc = 'Mengambil link undangan grup WhatsApp atau link grup resmi AMBATRON jika di PC';
handler.limit = false;
export default handler;
