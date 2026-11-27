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
