import { getBotSettings, updateBotSettings } from '../../lib/settings.js';
import { jadibotConns } from '../../lib/jadibot_zapo.js';

const handler = async (m, { client, text, args, command, isOwner, reply }) => {
    const cmd = command.toLowerCase();

    // Deteksi jika command dijalankan di sub-bot Jadibot
    let botNum = (client.user?.id || client._botJid || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
    let isSubBot = jadibotConns.has(botNum);
    let subInst = isSubBot ? jadibotConns.get(botNum) : null;

    if (!subInst) {
        for (const [name, inst] of jadibotConns.entries()) {
            if (inst.conn === client || inst.getBotNumber() === botNum || name === botNum) {
                isSubBot = true;
                subInst = inst;
                botNum = inst.getBotNumber() || name;
                break;
            }
        }
    }

    const getSettingsFn = () => isSubBot && subInst ? subInst.getSettings() : getBotSettings();
    const updateSettingsFn = (data) => isSubBot && subInst ? subInst.updateSettings(data) : updateBotSettings(data);

    // ─── COMMAND: .public / .self ──────────────────────────────────────────────
    if (cmd === 'public') {
    if (!isOwner) return reply(global.t('owner.only'));
        updateSettingsFn({ publicMode: true });
        return reply(global.t('botmode.public_on'));
    }

    if (cmd === 'self') {
        if (!isOwner) return reply(global.t('owner.only'));
        updateSettingsFn({ publicMode: false });
        return reply(global.t('botmode.self_off'));
    }

    // ─── COMMAND: .whitelist / .wl ──────────────────────────────────────────
    if (cmd === 'whitelist' || cmd === 'wl') {
        if (!isOwner) return reply(global.t('owner.only'));

        const subCmd = (args[0] || '').toLowerCase();
        const currentSettings = getSettingsFn();
        const currentWl = Array.isArray(currentSettings.whitelistGroups) ? [...currentSettings.whitelistGroups] : [];

        if (subCmd === 'add' || subCmd === '+') {
            const rawTarget = args[1] || (m.isGroup ? m.chat : null);
            const targetJid = rawTarget && !rawTarget.includes('@') ? `${rawTarget}@g.us` : rawTarget;
            if (!targetJid || !targetJid.endsWith('@g.us')) {
                return reply(global.t('botmode.wl_add_no_target'));
            }
            if (currentWl.includes(targetJid)) {
                return reply(global.t('botmode.wl_already_in'));
            }
            currentWl.push(targetJid);
            updateSettingsFn({ whitelistGroups: currentWl });
            return reply(global.t('botmode.wl_add_success', { jid: targetJid }));
        }

        if (subCmd === 'del' || subCmd === 'remove' || subCmd === '-') {
            const rawTarget = args[1] || (m.isGroup ? m.chat : null);
            const targetJid = rawTarget && !rawTarget.includes('@') ? `${rawTarget}@g.us` : rawTarget;
            if (!targetJid || !targetJid.endsWith('@g.us')) {
                return reply(global.t('botmode.wl_del_no_target'));
            }
            if (!currentWl.includes(targetJid)) {
                return reply(global.t('botmode.wl_not_in'));
            }
            const updated = currentWl.filter(id => id !== targetJid);
            updateSettingsFn({ whitelistGroups: updated });
            return reply(global.t('botmode.wl_del_success', { jid: targetJid }));
        }

        let txt = global.t('botmode.wl_list_header') + '\n\n';
        if (currentWl.length === 0) {
            txt += global.t('botmode.wl_list_empty') + '\n\n';
        } else {
            txt += currentWl.map((jid, i) => `${i + 1}. \`${jid}\``).join('\n') + `\n\n`;
        }
        txt += global.t('botmode.wl_list_footer');
        return reply(txt);
    }

    // ─── COMMAND: .on / .off ───────────────────────────────────────────────────
    const action = cmd === 'on';
    const target = (args[0] || '').toLowerCase();

    if (target === 'status' || target === 'sw' || target === 'story') {
        if (!isOwner) return reply(global.t('owner.only'));
        updateSettingsFn({ autoReadStatus: action });
        return reply(action ? global.t('botmode.autoread_status_on') : global.t('botmode.autoread_status_off'));
    }

    if (target === 'grup' || target === 'group' || target === 'gc') {
        if (!isOwner) return reply(global.t('owner.only'));
        updateSettingsFn({ groupMode: action });
        return reply(action ? global.t('botmode.group_on') : global.t('botmode.group_off'));
    }

    if (target === 'bot' || target === 'public') {
        if (!isOwner) return reply(global.t('owner.only'));
        updateSettingsFn({ publicMode: action });
        return reply(action ? global.t('botmode.bot_on') : global.t('botmode.bot_off'));
    }

    if (target === 'autoread' || target === 'read' || target === 'readchat') {
        if (!isOwner) return reply(global.t('owner.only'));
        updateSettingsFn({ autoReadMessage: action });
        return reply(action ? global.t('botmode.autoread_on') : global.t('botmode.autoread_off'));
    }

    if (target === 'anticall' || target === 'call') {
        if (!isOwner) return reply(global.t('owner.only'));
        updateSettingsFn({ antiCall: action });
        return reply(action ? global.t('botmode.anticall_on') : global.t('botmode.anticall_off'));
    }

    // Status Setting Mode
    const s = getSettingsFn();

    await reply(global.t('botmode.status', {
        ctx: isSubBot ? `Sub-Bot +${botNum}` : global.t('botmode.main_bot'),
        public_mode: s.publicMode ? global.t('botmode.public_label') : global.t('botmode.self_label'),
        group_mode: s.groupMode ? global.t('botmode.on_label') : global.t('botmode.off_label'),
        autoread_sw: s.autoReadStatus ? global.t('botmode.on_label') : global.t('botmode.off_label'),
        autoread_ch: s.autoReadMessage ? global.t('botmode.on_label') : global.t('botmode.off_label'),
        anticall: s.antiCall ? global.t('botmode.on_label') : global.t('botmode.off_label'),
        wl_count: (s.whitelistGroups || []).length,
    }));
};

handler.command = ['botmode', 'mode', 'self', 'public', 'statusbot', 'anticall', 'whitelist', 'wl'];
handler.help = ['mode <self/public>', 'whitelist <add/del/list>'];
handler.tags = ['tools'];
handler.limit = false;
handler.desc = 'Pengaturan mode bot (grup, publik, autoread, anticall)';
handler.owner = false;
export default handler;
