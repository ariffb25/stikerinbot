import { test, expect, beforeAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';

// Direktori plugin sementara untuk menguji semantik reaksi dispatcher
const TMP_DIR = path.join(os.tmpdir(), `reaction-track-${Date.now()}`);

function writePlugin(name, body) {
    const file = path.join(TMP_DIR, `${name}.js`);
    fs.writeFileSync(file, body, 'utf8');
}

beforeAll(() => {
    fs.mkdirSync(TMP_DIR, { recursive: true });

    // 1. Sukses + balas
    writePlugin('ok', `
const h = async (m, { reply }) => { await reply('halo dunia'); };
h.command = ['rtok'];
export default h;
`);

    // 2. Sukses tapi TIDAK membalas apa pun
    writePlugin('none', `
const h = async () => { /* diam */ };
h.command = ['rtnone'];
export default h;
`);

    // 3. Gagal (throw)
    writePlugin('err', `
const h = async () => { throw new Error('boom'); };
h.command = ['rterr'];
export default h;
`);

    // 4. Membalas via extra.client.sendMessage ke chat saat ini
    writePlugin('direct', `
const h = async (m, { client, from }) => { await client.sendMessage(from, { text: 'via client' }); };
h.command = ['rtdirect'];
export default h;
`);

    // 5. Mengirim ke JID lain (bukan chat pengguna)
    writePlugin('other', `
const h = async (m, { client }) => { await client.sendMessage('628000000000@s.whatsapp.net', { text: 'ke orang lain' }); };
h.command = ['rtother'];
export default h;
`);
});

function makeMsg(cmd, events) {
    return {
        chat: '12345@g.us',
        sender: '628111111111@s.whatsapp.net',
        isGroup: true,
        isOwner: true,
        name: 'Tester',
        cleanText: `.${cmd}`,
        text: `.${cmd}`,
        reply: async (txt) => {
            events.push({ type: 'reply', txt });
            return { id: 'M' };
        },
        react: async (emoji) => {
            events.push({ type: 'react', emoji });
            return { id: 'R' };
        }
    };
}

function makeClient(msg) {
    return {
        user: { id: '628999999999@s.whatsapp.net' },
        sendMessage: async (jid, content) => {
            if (jid === msg.chat) {
                const txt = typeof content === 'string' ? content : (content?.text || content?.caption || '');
                // Tidak dicatat sebagai reply (dispatcher yang menghitung)
            }
            return { id: 'S' };
        }
    };
}

async function run(cmd) {
    const { loadPlugins, handlePluginMessage } = await import('../lib/plugin_manager.js');
    await loadPlugins(TMP_DIR);

    global.owner = ['628999999999'];
    global.db = { data: { users: {}, chats: {} }, scheduleSave() {} };

    const events = [];
    const m = makeMsg(cmd, events);
    const client = makeClient(m);
    const handled = await handlePluginMessage(m, {
        client,
        from: m.chat,
        isOwner: true,
        reply: m.reply
    });
    return { handled, events };
}

test('sukses + balasan => ⏳ lalu ✅, tidak ada ❌', async () => {
    const { handled, events } = await run('rtok');
    expect(handled).toBe(true);

    const reacts = events.filter((e) => e.type === 'react').map((e) => e.emoji);
    expect(reacts[0]).toBe('⏳');
    expect(reacts).toContain('✅');
    expect(reacts).not.toContain('❌');

    // ✅ harus muncul SETELAH balasan terkirim
    const replyIdx = events.findIndex((e) => e.type === 'reply');
    const successIdx = events.findIndex((e) => e.type === 'react' && e.emoji === '✅');
    expect(replyIdx).toBeGreaterThanOrEqual(0);
    expect(successIdx).toBeGreaterThan(replyIdx);
});

test('sukses tanpa balasan => ⏳ saja, tidak ada ✅', async () => {
    const { events } = await run('rtnone');
    const reacts = events.filter((e) => e.type === 'react').map((e) => e.emoji);
    expect(reacts).toContain('⏳');
    expect(reacts).not.toContain('✅');
});

test('error => ⏳ lalu ❌, tidak ada ✅', async () => {
    const { events } = await run('rterr');
    const reacts = events.filter((e) => e.type === 'react').map((e) => e.emoji);
    expect(reacts).toContain('⏳');
    expect(reacts).toContain('❌');
    expect(reacts).not.toContain('✅');
});

test('balas via client.sendMessage ke chat saat ini dihitung => ✅', async () => {
    const { events } = await run('rtdirect');
    const reacts = events.filter((e) => e.type === 'react').map((e) => e.emoji);
    expect(reacts).toContain('✅');
    expect(reacts).not.toContain('❌');
});

test('kirim ke JID lain tidak dihitung => tidak ada ✅', async () => {
    const { events } = await run('rtother');
    const reacts = events.filter((e) => e.type === 'react').map((e) => e.emoji);
    expect(reacts).toContain('⏳');
    expect(reacts).not.toContain('✅');
});
