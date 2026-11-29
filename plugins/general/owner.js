const handler = async (m, { client, from, reply }) => {
    const ownerList = Array.isArray(global.owner) ? global.owner : [];
    const ownerNum = ownerList[0];

    if (!ownerNum) {
        return reply(global.t('owner.not_configured'));
    }

    const cleanNum = String(ownerNum).replace(/[^0-9]/g, '');
    const displayName = global.t('common.owner_card');
    const vcard = 'BEGIN:VCARD\n'
        + 'VERSION:3.0\n'
        + `FN:${displayName}\n`
        + 'ORG:AMBATRON\n'
        + `TEL;type=CELL;type=VOICE;waid=${cleanNum}:+${cleanNum}\n`
        + 'END:VCARD';

    try {
        await client.sendMessage(from, {
            contactMessage: {
                displayName,
                vcard
            }
        }, { quoted: { key: m.key } });
    } catch (err) {
        console.error('[Owner Contact Error]', err.message);
        await reply(global.t('owner.contact_fallback', { num: cleanNum }));
    }
};

handler.command = ['owner', 'creator', 'pemilik'];
handler.help = ['owner'];
handler.tags = ['general'];
handler.desc = 'Mengirim kartu kontak WhatsApp owner bot';
handler.limit = false;
export default handler;
