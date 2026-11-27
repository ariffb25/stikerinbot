import { test, expect } from 'bun:test';
import { handlePluginError } from '../lib/error_handler.js';

test('handlePluginError sends friendly message to regular user and notifies owner', async () => {
  global.owner = ['628999999999'];
  let userReply = '';
  let ownerMessage = null;

  const mUser = {
    sender: '628111111111@s.whatsapp.net',
    chat: '12345@g.us',
    name: 'Budi',
    isOwner: false,
    reply: async (txt) => { userReply = txt; }
  };

  const mockClient = {
    sendMessage: async (jid, content) => {
      ownerMessage = { jid, content };
      return { id: 'ERR_REPORT' };
    }
  };

  const fakeError = new Error('Database connection failed');
  await handlePluginError(fakeError, mUser, { client: mockClient, command: 'testcmd' });

  // 1. Cek balasan ke user: TIDAK boleh ada error.message
  expect(userReply).toContain('Terjadi kendala saat memproses permintaan');
  expect(userReply).not.toContain('Database connection failed');

  // 2. Cek laporan ke owner via private chat: HARUS ada detail error
  expect(ownerMessage).not.toBeNull();
  expect(ownerMessage.jid).toBe('628999999999@s.whatsapp.net');
  expect(ownerMessage.content.text).toContain('Database connection failed');
  expect(ownerMessage.content.text).toContain('testcmd');
  expect(ownerMessage.content.text).toContain('Budi');
});

test('plugin reaction handles warning response as ❌ instead of ✅', async () => {
  const { handlePluginMessage, loadPlugins } = await import('../lib/plugin_manager.js');
  await loadPlugins();
  
  let reactions = [];
  let replies = [];

  const fakeMsg = {
    chat: '12345@g.us',
    sender: '628111111111@s.whatsapp.net',
    cleanText: '.s',
    text: '.s',
    name: 'Agung',
    isGroup: true,
    isOwner: false,
    reply: async (txt) => {
      replies.push(txt);
      return { id: 'M_REPLY' };
    },
    react: async (emoji) => {
      reactions.push(emoji);
      return { id: 'M_REACT' };
    }
  };

  const handled = await handlePluginMessage(fakeMsg, {
    client: {
      user: { id: '628000000000@s.whatsapp.net' },
      reply: fakeMsg.reply
    },
    from: fakeMsg.chat,
    isOwner: false,
    reply: fakeMsg.reply
  });

  expect(handled).toBe(true);
  expect(replies.length).toBeGreaterThan(0);
  expect(replies[0]).toContain('⚠️ Kirim foto/video');
  expect(reactions).toContain('⏳');
  expect(reactions).toContain('❌');
  expect(reactions).not.toContain('✅');
});

