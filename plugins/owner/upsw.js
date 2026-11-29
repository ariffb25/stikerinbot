const handler = async (m, { client, text, command, reply }) => {
    const targetMsg = m.quoted ? m.quoted : m;
        const mtype = targetMsg.mtype || '';
        const isImage = mtype === 'imageMessage' || targetMsg.msg?.mimetype?.startsWith('image/');
        const isVideo = mtype === 'videoMessage' || targetMsg.msg?.mimetype?.startsWith('video/');
        const isAudio = mtype === 'audioMessage' || targetMsg.msg?.mimetype?.startsWith('audio/');

        // Ambil daftar penerima status dari database pengguna
        // Status WhatsApp dikirim ke kontak yang ada di memori/database
        const registeredUsers = Object.keys(global.db?.data?.users || {})
            .filter(jid => jid.endsWith('@s.whatsapp.net') && !jid.includes(':'));

        // Jika DB kosong, minimal tambahkan pengirim/owner
        const recipients = registeredUsers.length > 0 ? registeredUsers : [m.sender];

        let contentToSend;

        if (isImage || isVideo || isAudio) {
            await reply(global.t('upsw.downloading'));
            const mediaBuf = await targetMsg.download();

            if (!mediaBuf || !mediaBuf.length) {
                return reply(global.t('upsw.empty_media'));
            }

            const caption = text ? text.trim() : (targetMsg.text || '');

            if (isImage) {
                contentToSend = {
                    image: mediaBuf,
                    caption: caption || undefined,
                    mimetype: targetMsg.msg?.mimetype || 'image/jpeg'
                };
            } else if (isVideo) {
                contentToSend = {
                    video: mediaBuf,
                    caption: caption || undefined,
                    mimetype: targetMsg.msg?.mimetype || 'video/mp4'
                };
            } else if (isAudio) {
                contentToSend = {
                    audio: mediaBuf,
                    mimetype: targetMsg.msg?.mimetype || 'audio/mp4',
                    ptt: true
                };
            }
        } else {
            // Text status
            const statusText = (text || m.quoted?.text || '').trim();
            if (!statusText) {
                return reply(global.t('upsw.usage'));
            }

            contentToSend = {
                text: statusText
            };
        }

        const res = await client.status.send({
            content: contentToSend,
            recipients
        });

        const msgId = res?.messageId || res?.key?.id || '';
        return reply(global.t('upsw.success', { msg_id: msgId ? global.t('upsw.status_id', { id: msgId }) : '', n: recipients.length }));
};

handler.help = ['upsw [teks/reply media]'];
handler.tags = ['owner'];
handler.command = ['upsw', 'statuswa', 'setstory', 'upstory'];
handler.desc = 'Unggah teks atau media langsung ke Status/Story WhatsApp (Owner)';
handler.owner = true;

export default handler;
