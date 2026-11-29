const handler = async (m, { client, text, reply, tu }) => {
    const name = text ? text.trim() : '';
    if (!name) {
        return reply(tu('setname.no_text'));
    }

    if (name.length > 25) {
        return reply(tu('setname.too_long'));
    }

    await client.profile.setPushName(name);

    if (client.user) {
        client.user.name = name;
    }

    return reply(tu('setname.success', { name }));
};

handler.help = ['setname <nama>'];
handler.tags = ['owner'];
handler.command = ['setname', 'setpushname', 'setbotname'];
handler.desc = 'Ubah nama tampilan (pushName) akun WhatsApp (Owner)';
handler.owner = true;

export default handler;
