const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const VALIDATE_DELAY = 1000; // jeda antar validasi nomor (ms)
const SEND_DELAY = 5000;     // jeda antar pengiriman pesan (ms)
const PROGRESS_EVERY = 5;    // update progress validasi tiap N nomor

function cleanPhoneNumber(input) {
    if (!input) return '';
    let num = String(input).replace(/[^0-9]/g, '');
    if (num.startsWith('08')) num = '628' + num.slice(2);
    else if (num.startsWith('8')) num = '628' + num.slice(1);
    else if (num.startsWith('6208')) num = '628' + num.slice(4);
    return num;
}

/**
 * Cek apakah nomor terdaftar di WhatsApp via profile API Zapo
 */
async function checkWhatsAppRegistered(client, jid) {
    if (!client) return false;
    try {
        if (client.profile?.getProfiles) {
            const res = await client.profile.getProfiles([jid]);
            if (Array.isArray(res) && res.length > 0) {
                const found = res[0];
                if (found && (found.jid || found.status !== undefined || found.error === undefined)) {
                    return true;
                }
            }
        }
    } catch (e) {}

    try {
        if (client.profile?.getStatus) {
            const st = await client.profile.getStatus(jid);
            if (st && st.status !== undefined) return true;
        }
    } catch (e) {}

    try {
        if (client.profile?.getProfilePicture) {
            const pic = await client.profile.getProfilePicture(jid);
            if (pic) return true;
        }
    } catch (e) {}

    return false;
}

const handler = async (m, { client, from, text, args, isOwner, reply }) => {
    if (!isOwner) return reply(global.t('owner.only'));

    const raw = text.trim();
    const q = m.quoted || null;

    if (!raw) {
        return reply(global.t('multisend.usage', { cmd: command }));
    }

    let rawNumbers = [];
    let messageText = '';

    // Format 1: Bracket [nomor1, nomor2, ...] <pesan opsional>
    const bracketMatch = raw.match(/^\[(.*?)\]\s*(.*)$/s);
    if (bracketMatch) {
        rawNumbers = bracketMatch[1].split(/[\r\n,;]+/).filter(Boolean);
        messageText = bracketMatch[2].trim();
    } else {
        // Format 2: Baris per baris nomor telepon (mendukung +62 858-1415-3319)
        const lines = raw.split(/[\r\n,;]+/).map(l => l.trim()).filter(Boolean);
        const numbersFound = [];
        const extraWords = [];

        for (const line of lines) {
            const clean = cleanPhoneNumber(line);
            // Cek apakah baris ini adalah nomor telepon
            if (clean.length >= 10 && clean.length <= 15 && /^[0-9]+$/.test(clean)) {
                numbersFound.push(clean);
            } else {
                extraWords.push(line);
            }
        }
        rawNumbers = numbersFound;
        messageText = extraWords.join('\n').trim();
    }

    // Jika pesan tidak ada di argumen, ambil dari pesan yang di-reply (quoted)
    if (!messageText && q) {
        messageText = q.text || q.caption || '';
    }

    if (!messageText && !q) {
        return reply(global.t('multisend.no_message'));
    }

    const cleaned = rawNumbers.map(cleanPhoneNumber).filter(n => n && n.length >= 10 && n.length <= 15);
    const countMap = {};
    cleaned.forEach(n => countMap[n] = (countMap[n] || 0) + 1);
    const uniqueNumbers = Object.keys(countMap);
    const duplicates = Object.entries(countMap).filter(([, c]) => c > 1).map(([n, c]) => ({ num: n, count: c }));

    if (uniqueNumbers.length === 0) {
        return reply(global.t('multisend.no_valid_numbers'));
    }

    if (uniqueNumbers.length > 20) {
        return reply(global.t('multisend.too_many', { n: uniqueNumbers.length }));
    }

    const startedAt = Date.now();
    const totalEstimate = Math.ceil((uniqueNumbers.length * VALIDATE_DELAY + uniqueNumbers.length * SEND_DELAY) / 1000);
    let statusMsg = global.t('multisend.validating', { n: uniqueNumbers.length }) + '\n';
    statusMsg += global.t('multisend.validating_estimate', { sec: totalEstimate, n: uniqueNumbers.length, delay: SEND_DELAY / 1000 });
    if (duplicates.length > 0) {
        statusMsg += '\n' + global.t('multisend.validating_dupes', { n: duplicates.length });
    }
    await reply(statusMsg);

    const validTargets = [];
    const notRegistered = [];
    let success = 0;
    let failed = 0;

    // 1. Validasi keberadaan nomor di WhatsApp (dengan jeda + estimasi sisa waktu)
    for (let i = 0; i < uniqueNumbers.length; i++) {
        const num = uniqueNumbers[i];
        const targetJid = `${num}@s.whatsapp.net`;
        const exists = await checkWhatsAppRegistered(client, targetJid);
        if (exists) {
            validTargets.push(num);
        } else {
            notRegistered.push(num);
        }

        const done = i + 1;
        const remainNumbers = uniqueNumbers.length - done;
        if ((done % PROGRESS_EVERY === 0 || done === uniqueNumbers.length) && remainNumbers > 0) {
            const remainSec = Math.ceil((remainNumbers * (VALIDATE_DELAY + SEND_DELAY)) / 1000);
            await reply(global.t('multisend.progress_validate', { done, total: uniqueNumbers.length, remain: remainSec }));
        }
        if (remainNumbers > 0) await delay(VALIDATE_DELAY);
    }

    // 2. Kirim pesan hanya ke nomor yang terdaftar
    for (let i = 0; i < validTargets.length; i++) {
        const num = validTargets[i];
        const targetJid = `${num}@s.whatsapp.net`;
        try {
            if (q && (q.mtype === 'imageMessage' || q.msg?.imageMessage)) {
                const imgBuf = await q.download();
                await client.sendMessage(targetJid, {
                    image: imgBuf,
                    caption: messageText || q.text || ''
                });
            } else if (q && (q.mtype === 'videoMessage' || q.msg?.videoMessage)) {
                const vidBuf = await q.download();
                await client.sendMessage(targetJid, {
                    video: vidBuf,
                    caption: messageText || q.text || ''
                });
            } else if (q && (q.mtype === 'documentMessage' || q.msg?.documentMessage)) {
                const docBuf = await q.download();
                await client.sendMessage(targetJid, {
                    document: docBuf,
                    mimetype: q.msg?.mimetype || 'application/octet-stream',
                    fileName: q.msg?.fileName || 'document',
                    caption: messageText || q.text || ''
                });
            } else if (q && (q.mtype === 'stickerMessage' || q.msg?.stickerMessage)) {
                const stkBuf = await q.download();
                await client.sendMessage(targetJid, { sticker: stkBuf });
                if (messageText) {
                    await client.sendMessage(targetJid, { text: messageText });
                }
            } else {
                await client.sendMessage(targetJid, {
                    text: messageText
                });
            }
            success++;
        } catch (err) {
            console.error(`[MultiSend Error: ${num}]`, err.message);
            failed++;
        }

        const doneSend = i + 1;
        const remainCount = validTargets.length - doneSend;
        if (remainCount > 0 && (doneSend % PROGRESS_EVERY === 0)) {
            await reply(global.t('multisend.progress_send', { done: doneSend, total: validTargets.length, remain: Math.ceil((remainCount * SEND_DELAY) / 1000) }));
        }
        await delay(SEND_DELAY); // Jeda 5 detik per nomor (anti spam)
    }

    let reportTxt = global.t('multisend.report_header') + '\n\n';
    reportTxt += global.t('multisend.report_total', { total: cleaned.length, unique: uniqueNumbers.length }) + '\n';
    reportTxt += global.t('multisend.report_registered', { n: validTargets.length }) + '\n';
    reportTxt += global.t('multisend.report_success', { n: success }) + '\n';
    if (failed > 0) reportTxt += global.t('multisend.report_failed', { n: failed }) + '\n';
    if (duplicates.length > 0) reportTxt += global.t('multisend.report_duplicates', { n: duplicates.length }) + '\n';
    const elapsed = Math.round((Date.now() - startedAt) / 1000);
    reportTxt += global.t('multisend.report_duration', { elapsed, delay: SEND_DELAY / 1000 }) + '\n';

    if (duplicates.length > 0) {
        reportTxt += '\n' + global.t('multisend.report_duplicates_header') + '\n';
        duplicates.forEach((d, idx) => {
            reportTxt += global.t('multisend.report_duplicates_row', { i: idx + 1, num: d.num, count: d.count }) + '\n';
        });
    }

    if (notRegistered.length > 0) {
        reportTxt += '\n' + global.t('multisend.report_unregistered_header', { n: notRegistered.length }) + '\n';
        notRegistered.forEach((no, idx) => {
            reportTxt += global.t('multisend.report_unregistered_row', { i: idx + 1, num: no }) + '\n';
        });
    }

    await reply(reportTxt.trim());
};

handler.command = ['pinjol', 'multisend', 'kirimpesan', 'sendto'];
handler.help = ['multisend <nomor> <teks>'];
handler.tags = ['owner'];
handler.desc = 'Mengirim pesan/reply media ke daftar nomor (maks 20 nomor) dengan validasi akun WhatsApp';
handler.owner = true;
export default handler;
