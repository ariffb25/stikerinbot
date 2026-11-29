import { createJadiBotSession, stopJadiBot, listJadiBot } from '../../lib/jadibot_zapo.js';
import { resolvePhoneNumberFromMsg } from '../../lib/lid_helper.js';

const handler = async (msg, { client, from, text, args, command, isOwner, reply, senderJid }) => {
    const cmd = command.toLowerCase();

    // ─── STOP JADIBOT ──────────────────────────────────────────────────────────
    if (cmd === 'stopjadibot' || cmd === 'delsession' || cmd === 'jadibotstop') {
        let targetNumber = text ? text.replace(/[^0-9]/g, '') : '';
        if (!targetNumber) {
            targetNumber = resolvePhoneNumberFromMsg(msg, client) || senderJid.split('@')[0].split(':')[0];
        }
        if (targetNumber.startsWith('08')) targetNumber = '628' + targetNumber.slice(2);

        if (!isOwner && text && targetNumber !== senderJid.split('@')[0]) {
            return reply(global.t('jadibot.owner_only_stop'));
        }

        const stopped = await stopJadiBot(targetNumber);
        return reply(
            stopped
                ? global.t('jadibot.stop_success', { num: targetNumber })
                : global.t('jadibot.stop_not_found', { num: targetNumber })
        );
    }

    // ─── LIST JADIBOT ──────────────────────────────────────────────────────────
    if (cmd === 'listjadibot' || cmd === 'jadibotlist') {
        const list = listJadiBot();
        if (list.length === 0) {
            return reply(global.t('jadibot.list_empty'));
        }

        let txt = global.t('jadibot.list_header', { n: list.length }) + '\n\n';
        for (const item of list) {
            txt += global.t('jadibot.list_row', {
                num: item.number,
                name: item.name,
                status: item.isOnline ? global.t('jadibot.online') : global.t('jadibot.offline'),
                session: item.sessionName,
            }) + '\n\n';
        }
        txt += global.t('jadibot.list_footer');
        return reply(txt.trim());
    }

    // ─── START / CREATE JADIBOT ────────────────────────────────────────────────
    let mode = 'pairing';
    let targetNumber = '';

    const first = (args[0] || '').toLowerCase();
    const second = args[1] || '';

    if (first === 'scan') {
        mode = 'scan';
        targetNumber = second ? second.replace(/[^0-9]/g, '') : (resolvePhoneNumberFromMsg(msg, client) || senderJid.split('@')[0].split(':')[0]);
    } else if (first === 'pairing') {
        mode = 'pairing';
        targetNumber = second ? second.replace(/[^0-9]/g, '') : (resolvePhoneNumberFromMsg(msg, client) || senderJid.split('@')[0].split(':')[0]);
    } else if (first && /^[0-9]{9,15}$/.test(first)) {
        mode = 'pairing';
        targetNumber = first;
    } else {
        targetNumber = resolvePhoneNumberFromMsg(msg, client) || senderJid.split('@')[0].split(':')[0];
    }

    if (targetNumber.startsWith('08')) targetNumber = '628' + targetNumber.slice(2);

    if (!targetNumber || targetNumber.length < 10) {
        return reply(global.t('jadibot.format_error'));
    }

    await reply(global.t('jadibot.starting', { mode: mode.toUpperCase(), num: targetNumber }));

    try {
        await createJadiBotSession(client, msg, targetNumber, mode);
    } catch (err) {
        console.error('[JadiBot Start Error]', err);
        throw err;
    }
};

handler.command = ['jadibot', 'stopjadibot', 'listjadibot', 'delsession', 'makebot', 'jadibotlist', 'jadibotstop'];
handler.help = ['jadibot', 'stopjadibot', 'listjadibot'];
handler.tags = ['tools'];
handler.desc = 'Kloning bot jadi sub-bot nomor sendiri';
export default handler;
