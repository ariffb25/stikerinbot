import path from 'path';

const handler = async (m, { from, args, isOwner, reply, getPlugins }) => {
    const plugins = typeof getPlugins === 'function' ? getPlugins() : [];
    const categories = new Map();

    for (const plugin of plugins) {
        if (plugin.owner && !isOwner) continue;

        // Tentukan kategori dari plugin.tags atau nama folder parent plugin
        let rawTags = plugin.tags;
        if (!rawTags && plugin.filePath) {
            const rel = path.relative(path.join(process.cwd(), 'plugins'), plugin.filePath);
            const dir = path.dirname(rel);
            rawTags = dir && dir !== '.' ? dir : 'General';
        }
        if (!rawTags) rawTags = 'General';

        const tagList = Array.isArray(rawTags) ? rawTags : [rawTags];

        // Tentukan command list dari plugin.help atau plugin.command
        let helpList = [];
        if (Array.isArray(plugin.help) && plugin.help.length > 0) {
            helpList = plugin.help;
        } else if (typeof plugin.help === 'string' && plugin.help.trim()) {
            helpList = [plugin.help.trim()];
        } else if (Array.isArray(plugin.command) && plugin.command.length > 0) {
            helpList = [plugin.command[0]];
        }

        if (helpList.length === 0) continue;

        const desc = plugin.desc || '';

        for (const tag of tagList) {
            const catName = String(tag).trim().toUpperCase();
            if (!catName) continue;

            if (!categories.has(catName)) {
                categories.set(catName, []);
            }

            for (const item of helpList) {
                // Bersihkan prefix jika sudah ada di teks item
                const cleanItem = String(item).replace(/^\.\s*/, '');
                categories.get(catName).push({
                    cmd: cleanItem,
                    desc
                });
            }
        }
    }

    const requestedCategory = (args[0] || '').trim().toUpperCase();

    const formatCategoryBlock = (catName, cmdList) => {
        let block = `┌──「 *${catName}* 」\n`;
        for (const item of cmdList) {
            block += `│ • *.${item.cmd}*\n`;
        }
        block += `└──\n\n`;
        return block;
    };

    // 1. KATEGORI SPESIFIK
    if (requestedCategory && categories.has(requestedCategory)) {
        const cmdList = categories.get(requestedCategory);
        let catText = global.t('menu.cat_header', { cat: requestedCategory }) + '\n\n';
        catText += formatCategoryBlock(requestedCategory, cmdList);
        catText += global.t('menu.cat_footer');
        return reply(catText.trim());
    }

    // 2. MENU ALL
    if (requestedCategory === 'ALL' || requestedCategory === 'SEMUA') {
        let allText = global.t('menu.all_header') + '\n\n';
        for (const [catName, cmdList] of categories.entries()) {
            allText += formatCategoryBlock(catName, cmdList);
        }
        allText += global.t('menu.all_footer');
        return reply(allText.trim());
    }

    // 3. MENU UTAMA
    let summaryText = global.t('menu.header') + '\n\n';
    for (const [catName, cmdList] of categories.entries()) {
        summaryText += global.t('menu.cat_entry', { cat: catName.toLowerCase(), n: cmdList.length }) + '\n';
    }
    summaryText += global.t('menu.show_all') + '\n\n';
    summaryText += global.t('menu.summary_footer');

    const quickButtons = [
        { id: '.menu all', text: global.t('btn.all_menu') },
        { id: '.claim', text: global.t('btn.claim') },
        { id: '.ping', text: global.t('btn.ping') }
    ];

    if (m.sendButtons) {
        return await m.sendButtons(summaryText.trim(), quickButtons, global.t('btn.title_menu'));
    }

    await reply(summaryText.trim());
};

handler.command = ['menu', 'list', 'help'];
handler.help = ['menu [kategori]'];
handler.tags = ['general'];
handler.limit = false;
handler.desc = 'Menampilkan menu perintah per kategori';
export default handler;
