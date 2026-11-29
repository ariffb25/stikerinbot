import { getBotSettings, updateBotSettings } from '../../lib/settings.js';
import { jadibotConns } from '../../lib/jadibot_zapo.js';

const handler = async (m, { client, text, args, command, isOwner, reply, tu }) => {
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
    if (!isOwner) return reply(tu('owner.only'));
        updateSettingsFn({ publicMode: true });
        return reply(tu('botmode.public_on'));
    }

    if (cmd === 'self') {
        if (!isOwner) return reply(tu('owner.only'));
        updateSettingsFn({ publicMode: false });
        return reply(tu('botmode.self_off'));
    }

    // ─── COMMAND: .whitelist / .wl ──────────────────────────────────────────
    if (cmd === 'whitelist' || cmd === 'wl') {
        if (!isOwner) return reply(tu('owner.only'));

        const subCmd = (args[0] || '').toLowerCase();
        const currentSettings = getSettingsFn();
        const currentWl = Array.isArray(currentSettings.whitelistGroups) ? [...currentSettings.whitelistGroups] : [];

        if (subCmd === 'add' || subCmd === '+') {
            const rawTarget = args[1] || (m.isGroup ? m.chat : null);
            const targetJid = rawTarget && !rawTarget.includes('@') ? `${rawTarget}@g.us` : rawTarget;
            if (!targetJid || !targetJid.endsWith('@g.us')) {
                return reply(tu('botmode.wl_add_no_target'));
            }
            if (currentWl.includes(targetJid)) {
                return reply(tu('botmode.wl_already_in'));
            }
            currentWl.push(targetJid);
            updateSettingsFn({ whitelistGroups: currentWl });
            return reply(tu('botmode.wl_add_success', { jid: targetJid }));
        }

        if (subCmd === 'del' || subCmd === 'remove' || subCmd === '-') {
            const rawTarget = args[1] || (m.isGroup ? m.chat : null);
            const targetJid = rawTarget && !rawTarget.includes('@') ? `${rawTarget}@g.us` : rawTarget;
            if (!targetJid || !targetJid.endsWith('@g.us')) {
                return reply(tu('botmode.wl_del_no_target'));
            }
            if (!currentWl.includes(targetJid)) {
                return reply(tu('botmode.wl_not_in'));
            }
            const updated = currentWl.filter(id => id !== targetJid);
            updateSettingsFn({ whitelistGroups: updated });
            return reply(tu('botmode.wl_del_success', { jid: targetJid }));
        }

        let txt = tu('botmode.wl_list_header') + '\n\n';
        if (currentWl.length === 0) {
            txt += tu('botmode.wl_list_empty') + '\n\n';
        } else {
            txt += currentWl.map((jid, i) => `${i + 1}. \`${jid}\``).join('\n') + `\n\n`;
        }
        txt += tu('botmode.wl_list_footer');
        return reply(txt);
    }

    // ─── COMMAND: .on / .off ───────────────────────────────────────────────────
    const action = cmd === 'on';
    const target = (args[0] || '').toLowerCase();

    if (target === 'status' || target === 'sw' || target === 'story') {
        if (!isOwner) return reply(tu('owner.only'));
        updateSettingsFn({ autoReadStatus: action });
        return reply(action ? tu('botmode.autoread_status_on') : tu('botmode.autoread_status_off'));
    }

    if (target === 'grup' || target === 'group' || target === 'gc') {
        if (!isOwner) return reply(tu('owner.only'));
        updateSettingsFn({ groupMode: action });
        return reply(action ? tu('botmode.group_on') : tu('botmode.group_off'));
    }

    if (target === 'bot' || target === 'public') {
        if (!isOwner) return reply(tu('owner.only'));
        updateSettingsFn({ publicMode: action });
        return reply(action ? tu('botmode.bot_on') : tu('botmode.bot_off'));
    }

    if (target === 'autoread' || target === 'read' || target === 'readchat') {
        if (!isOwner) return reply(tu('owner.only'));
        updateSettingsFn({ autoReadMessage: action });
        return reply(action ? tu('botmode.autoread_on') : tu('botmode.autoread_off'));
    }

    if (target === 'anticall' || target === 'call') {
        if (!isOwner) return reply(tu('owner.only'));
        updateSettingsFn({ antiCall: action });
        return reply(action ? tu('botmode.anticall_on') : tu('botmode.anticall_off'));
    }

    // Status Setting Mode
    const s = getSettingsFn();

    await reply(tu('botmode.status', {
        ctx: isSubBot ? `Sub-Bot +${botNum}` : tu('botmode.main_bot'),
        public_mode: s.publicMode ? tu('botmode.public_label') : tu('botmode.self_label'),
        group_mode: s.groupMode ? tu('botmode.on_label') : tu('botmode.off_label'),
        autoread_sw: s.autoReadStatus ? tu('botmode.on_label') : tu('botmode.off_label'),
        autoread_ch: s.autoReadMessage ? tu('botmode.on_label') : tu('botmode.off_label'),
        anticall: s.antiCall ? tu('botmode.on_label') : tu('botmode.off_label'),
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
