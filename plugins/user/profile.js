const handler = async (m, { isOwner, reply }) => {
    const user = global.db?.data?.users?.[m.sender];
    if (!user) return reply(global.t('error.user_not_found'));

    const name = user.name || m.pushName || global.t('common.user');
    const level = user.level || 1;
    const exp = user.exp || 0;
    const nextLevelExp = level * 1000;
    const progress = Math.min(100, Math.floor((exp / nextLevelExp) * 100));

    let txt = global.t('profile.header') + '\n\n' +
        global.t('profile.name', { name }) + '\n' +
        global.t('profile.role', { role: isOwner ? global.t('profile.role_owner') : global.t('profile.role_user') }) + '\n' +
        global.t('profile.level', { level }) + '\n' +
        global.t('profile.exp', { exp: exp.toLocaleString('id-ID'), next: nextLevelExp.toLocaleString('id-ID'), pct: progress }) + '\n\n' +
        global.t('profile.footer');

    if (user.banned) {
        let bannedRemaining = global.t('profile.banned_perm');
        const now = Date.now();
        if (user.bannedExpiry && user.bannedExpiry > now) {
            const diffMs = user.bannedExpiry - now;
            const d = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const h = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            bannedRemaining = d > 0 ? global.t('profile.banned_duration', { d, h }) : global.t('profile.banned_hours', { h });
        }
        txt += global.t('profile.banned', { duration: bannedRemaining });
    }

    await reply(txt);
};

handler.command = ['profile', 'me', 'level', 'exp'];
handler.help = ['profile'];
handler.tags = ['tools'];
handler.desc = 'Cek level, EXP, dan profil pengguna';
export default handler;
