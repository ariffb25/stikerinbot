import { test, expect } from 'bun:test';
import { getBotSettings, updateBotSettings } from '../lib/settings.js';

test('whitelist group bypasses self mode filter', async () => {
  const originalSettings = getBotSettings();

  const testGroup = '120363099999999999@g.us';
  const nonWhitelistedGroup = '120363088888888888@g.us';

  // Set mode self + whitelist
  updateBotSettings({
    publicMode: false,
    groupMode: true,
    whitelistGroups: [testGroup]
  });

  const settings = getBotSettings();
  expect(settings.publicMode).toBe(false);
  expect(settings.whitelistGroups).toContain(testGroup);

  // Evaluasi filter seperti di index.js & jadibot_zapo.js
  const evaluateAccess = (isOwner, isGroup, chat) => {
    if (!isOwner) {
      const isWhitelistedGroup = isGroup && Array.isArray(settings.whitelistGroups) && settings.whitelistGroups.includes(chat);
      if (!settings.publicMode && !isWhitelistedGroup) return false;
      if (isGroup && !settings.groupMode) return false;
    }
    return true;
  };

  // 1. Owner selalu boleh
  expect(evaluateAccess(true, true, nonWhitelistedGroup)).toBe(true);

  // 2. Non-owner di grup whitelist BISA menggunakan bot (mode self bypass)
  expect(evaluateAccess(false, true, testGroup)).toBe(true);

  // 3. Non-owner di grup non-whitelist DITOLAK
  expect(evaluateAccess(false, true, nonWhitelistedGroup)).toBe(false);

  // 4. Non-owner di private chat DITOLAK saat mode self
  expect(evaluateAccess(false, false, '628111111@s.whatsapp.net')).toBe(false);

  // Kembalikan setting
  updateBotSettings(originalSettings);
});
