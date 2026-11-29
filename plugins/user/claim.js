const CLAIM_EXP = 100;
const COOLDOWN_HOURS = 24;
const COOLDOWN_MS = COOLDOWN_HOURS * 60 * 60 * 1000;

function formatRemaining(ms, tu) {
    const totalSecs = Math.floor(ms / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${tu('time.hour', { n: hours })} ${tu('time.minute', { n: mins })} ${tu('time.second', { n: secs })}`;
}

const handler = async (m, { reply, tu }) => {
    if (!global.db?.data?.users) return reply(tu('error.db_not_ready'));
    const user = global.db.data.users[m.sender];
    if (!user) return reply(tu('error.user_not_found'));

    const now = Date.now();
    const lastClaim = user.lastClaim || 0;
    const diff = now - lastClaim;

    if (diff < COOLDOWN_MS) {
        const remaining = COOLDOWN_MS - diff;
        return reply(tu('claim.cooldown', { remaining: formatRemaining(remaining, tu) }));
    }

    user.exp = (user.exp || 0) + CLAIM_EXP;
    user.lastClaim = now;

    const currentLevel = user.level || 1;
    const neededExp = currentLevel * 1000;
    let levelUpText = '';

    if (user.exp >= neededExp) {
        user.level = currentLevel + 1;
        levelUpText = tu('claim.levelup', { level: user.level });
    }

    global.db.scheduleSave();

    const successText = tu('claim.success', { exp: CLAIM_EXP, level: user.level || 1, total: user.exp.toLocaleString('id-ID') }) +
        levelUpText +
        tu('claim.footer');

    const buttons = [
        { id: '.menu', text: tu('btn.menu') },
        { id: '.profile', text: tu('btn.profile') },
        { id: '.lb', text: tu('btn.leaderboard') }
    ];

    if (m.sendButtons) {
        return await m.sendButtons(successText, buttons, tu('btn.title_claim'));
    }

    await reply(successText);
};

handler.command = ['claim', 'daily', 'klaim', 'hadiah'];
handler.help = ['claim'];
handler.tags = ['general'];
handler.desc = 'Klaim bonus 100 EXP harian setiap 24 jam';
export default handler;
