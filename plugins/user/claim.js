const CLAIM_EXP = 100;
const COOLDOWN_HOURS = 24;
const COOLDOWN_MS = COOLDOWN_HOURS * 60 * 60 * 1000;

function formatRemaining(ms) {
    const totalSecs = Math.floor(ms / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hours} jam ${mins} menit ${secs} detik`;
}

const handler = async (m, { reply }) => {
    if (!global.db?.data?.users) return reply(global.t('error.db_not_ready'));
    const user = global.db.data.users[m.sender];
    if (!user) return reply(global.t('error.user_not_found'));

    const now = Date.now();
    const lastClaim = user.lastClaim || 0;
    const diff = now - lastClaim;

    if (diff < COOLDOWN_MS) {
        const remaining = COOLDOWN_MS - diff;
        return reply(global.t('claim.cooldown', { remaining: formatRemaining(remaining) }));
    }

    user.exp = (user.exp || 0) + CLAIM_EXP;
    user.lastClaim = now;

    const currentLevel = user.level || 1;
    const neededExp = currentLevel * 1000;
    let levelUpText = '';

    if (user.exp >= neededExp) {
        user.level = currentLevel + 1;
        levelUpText = global.t('claim.levelup', { level: user.level });
    }

    global.db.scheduleSave();

    const successText = global.t('claim.success', { exp: CLAIM_EXP, level: user.level || 1, total: user.exp.toLocaleString('id-ID') }) +
        levelUpText +
        global.t('claim.footer');

    const buttons = [
        { id: '.menu', text: global.t('btn.menu') },
        { id: '.profile', text: global.t('btn.profile') },
        { id: '.lb', text: global.t('btn.leaderboard') }
    ];

    if (m.sendButtons) {
        return await m.sendButtons(successText, buttons, global.t('btn.title_claim'));
    }

    await reply(successText);
};

handler.command = ['claim', 'daily', 'klaim', 'hadiah'];
handler.help = ['claim'];
handler.tags = ['general'];
handler.desc = 'Klaim bonus 100 EXP harian setiap 24 jam';
export default handler;
