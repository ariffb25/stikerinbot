const handler = async (m, { isOwner, reply, tu }) => {
    const user = global.db?.data?.users?.[m.sender];
    if (!user) return reply(tu('error.user_not_found'));

    const name = user.name || m.pushName || tu('common.user');
    const level = user.level || 1;
    const exp = user.exp || 0;
    const nextLevelExp = level * 1000;
    const progress = Math.min(100, Math.floor((exp / nextLevelExp) * 100));

    let txt = tu('profile.header') + '\n\n' +
        tu('profile.name', { name }) + '\n' +
        tu('profile.role', { role: isOwner ? tu('profile.role_owner') : tu('profile.role_user') }) + '\n' +
        tu('profile.level', { level }) + '\n' +
        tu('profile.exp', { exp: exp.toLocaleString('id-ID'), next: nextLevelExp.toLocaleString('id-ID'), pct: progress }) + '\n\n' +
        tu('profile.footer');

    if (user.banned) {
        let bannedRemaining = tu('profile.banned_perm');
        const now = Date.now();
        if (user.bannedExpiry && user.bannedExpiry > now) {
            const diffMs = user.bannedExpiry - now;
            const d = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const h = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            bannedRemaining = d > 0 ? tu('profile.banned_duration', { d, h }) : tu('profile.banned_hours', { h });
        }
        txt += tu('profile.banned', { duration: bannedRemaining });
    }

    await reply(txt);
};

handler.command = ['profile', 'me', 'level', 'exp'];
handler.help = ['profile'];
handler.tags = ['tools'];
handler.desc = 'Cek level, EXP, dan profil pengguna';
export default handler;
