import { test, expect } from 'bun:test';
import { proto } from 'zapo-js';
import plugin, { patchProtoInstance } from '../plugins/maker/sticker_audio.js';

test('patchProtoInstance applies patches and sets version', () => {
  patchProtoInstance(proto);
  expect(proto.Message.__audioStickerPatched).toBe(true);
  expect(proto.Message.__audioStickerPatchVersion).toBe(2);
});

test('proto encodes audioStickerMessage correctly', () => {
  patchProtoInstance(proto);
  const testMessage = {
    audioStickerMessage: {
      message: {
        stickerMessage: {
          url: 'https://example.com/sticker.webp',
          mimetype: 'image/webp',
          isAnimated: false,
          audioMessage: {
            url: 'https://example.com/audio.ogg',
            mimetype: 'audio/ogg; codecs=opus',
            ptt: true
          }
        }
      }
    },
    stickerMessage: {
      url: 'https://example.com/sticker.webp',
      mimetype: 'image/webp'
    }
  };

  const encoded = proto.Message.encode(testMessage).finish();
  expect(encoded.length).toBeGreaterThan(0);
});

test('sticker_audio plugin exports standard handler metadata', () => {
  expect(typeof plugin).toBe('function');
  expect(plugin.command).toContain('s2');
  expect(plugin.command).toContain('sticker2');
  expect(plugin.tags).toContain('maker');
  expect(plugin.custom).toBe(true);
});

test('sticker2 replies with warning string when no media provided', async () => {
  let repliedText = null;
  const fakeMsg = {
    key: { id: 'test_msg' },
    sender: '12345@s.whatsapp.net',
    chat: '12345@s.whatsapp.net',
    reply: async (text) => {
      repliedText = text;
      return text;
    }
  };
  await plugin(fakeMsg, {
    command: 'sticker2',
    usedPrefix: '.',
    tu: (key, vars) =>
      key === 'sticker_audio.help' ? `⚠️ Kirim/balas foto atau video dengan *${vars.cmd}*` : key
  });
  expect(repliedText).toMatch(/^⚠️/);
});
