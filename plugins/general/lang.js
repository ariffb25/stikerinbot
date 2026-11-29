/**
 * .lang — per-user language selector + owner global override
 *
 * Usage:
 *   .lang              → show current language + available list
 *   .lang id           → set your language to Indonesian
 *   .lang en           → set your language to English
 *   .lang reset        → reset to global default
 *   .lang global en    → (owner only) change global bot language
 */

const handler = async (m, { reply, args, isOwner, tu }) => {
    const available = global.availableLocales?.() || ['id', 'en'];
    const user = global.db?.data?.users?.[m.sender];
    const currentLang = user?.lang || global.getLang?.() || 'id';

    // No args — show current + list
    if (!args[0]) {
        const list = available.map(l => `• *${l}*${l === currentLang ? ' ✅' : ''}`).join('\n');
        return reply(tu('lang.list', { list }) + '\n\n' + tu('lang.current', { lang: currentLang }));
    }

    const sub = args[0].toLowerCase();

    // .lang reset — hapus preferensi personal
    if (sub === 'reset') {
        if (user) delete user.lang;
        global.db?.scheduleSave?.();
        return reply(tu('lang.reset'));
    }

    // .lang global <kode> — owner only
    if (sub === 'global') {
        if (!isOwner) return reply(tu('owner.only'));
        const target = (args[1] || '').toLowerCase();
        if (!target || !available.includes(target)) {
            return reply(tu('lang.not_found', { lang: target || '?', list: available.join(', ') }));
        }
        await global.setLang(target);
        return reply(tu('lang.global_changed', { lang: target }));
    }

    // .lang <kode> — set bahasa user
    if (!available.includes(sub)) {
        return reply(tu('lang.not_found', { lang: sub, list: available.join(', ') }));
    }

    // Preload locale ke cache agar tu() bisa langsung pakai
    await global.preloadLocale?.(sub);

    if (!global.db?.data?.users?.[m.sender]) {
        if (!global.db?.data?.users) global.db.data.users = {};
        global.db.data.users[m.sender] = {};
    }
    global.db.data.users[m.sender].lang = sub;
    global.db?.scheduleSave?.();

    return reply(tu('lang.changed', { lang: sub }));
};

handler.command = ['lang', 'language', 'bahasa'];
handler.help = ['lang', 'lang en', 'lang id', 'lang reset', 'lang global en'];
handler.desc = 'Ganti bahasa bot untuk dirimu sendiri (atau global untuk owner)';
handler.owner = false; // semua bisa, owner guard di dalam untuk .lang global

export default handler;
