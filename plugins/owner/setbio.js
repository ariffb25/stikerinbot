const handler = async (m, { client, text, reply }) => {
    const statusText = text ? text.trim() : '';
    if (!statusText) {
        return reply(global.t('setbio.no_text'));
    }

    if (statusText.length > 139) {
        return reply(global.t('setbio.too_long'));
    }

    await client.profile.setStatus(statusText);
    return reply(global.t('setbio.success', { bio: statusText }));
};

handler.help = ['setbio <teks>'];
handler.tags = ['owner'];
handler.command = ['setbio', 'setabout'];
handler.desc = 'Ubah status teks bio/about akun WhatsApp (Owner)';
handler.owner = true;

export default handler;
