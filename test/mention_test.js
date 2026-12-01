import { describe, expect, test } from 'bun:test';
import { normalizeMentions } from '../lib/mention.js';

const JID = (n) => `${n}@s.whatsapp.net`;
const LID = (n) => `${n}@lid`;

const groupClient = (participants = []) => ({
  group: { queryGroupMetadata: async () => ({ participants }) }
});

describe('normalizeMentions', () => {
  test('PN +62... -> @tag + PN mention', async () => {
    const r = await normalizeMentions('ℹ️ Pengguna +6285656825427 tidak punya foto.');
    expect(r.content).toBe('ℹ️ Pengguna @6285656825427 tidak punya foto.');
    expect(r.options.mentions).toEqual([JID('6285656825427')]);
  });

  test('nomor berformat +62 851-7964-0930 jadi tag', async () => {
    const r = await normalizeMentions('Nomor: +62 851-7964-0930');
    expect(r.content).toBe('Nomor: @6285179640930');
    expect(r.options.mentions).toEqual([JID('6285179640930')]);
  });

  test('@nomor tetap, mention terisi', async () => {
    const r = await normalizeMentions('✅ @6285179640930 ditambahkan.');
    expect(r.content).toBe('✅ @6285179640930 ditambahkan.');
    expect(r.options.mentions).toEqual([JID('6285179640930')]);
  });

  test('LID eksplisit menang atas tebakan PN (tanpa fake tag)', async () => {
    const r = await normalizeMentions('✅ @84881858130149 has been removed.', {
      mentions: [LID('84881858130149')]
    });
    expect(r.content).toBe('✅ @84881858130149 has been removed.');
    expect(r.options.mentions).toEqual([LID('84881858130149')]);
  });

  test('LID token di grup resolve ke LID (bukan PN palsu)', async () => {
    const client = groupClient([{ lid: LID('84881858130149'), jid: LID('84881858130149') }]);
    const r = await normalizeMentions('kick @84881858130149', {}, { client, jid: 'g@g.us' });
    expect(r.content).toBe('kick @84881858130149');
    expect(r.options.mentions).toEqual([LID('84881858130149')]);
  });

  test('PN token di grup resolve ke PN', async () => {
    const client = groupClient([{ id: JID('6285179640930'), phoneNumber: JID('6285179640930') }]);
    const r = await normalizeMentions('add @6285179640930', {}, { client, jid: 'g@g.us' });
    expect(r.options.mentions).toEqual([JID('6285179640930')]);
  });

  test('peserta punya PN+LID: token PN -> PN, token LID -> LID', async () => {
    const client = groupClient([
      { id: JID('6281111111111'), phoneNumber: JID('6281111111111'), lid: LID('84881858130149') }
    ]);
    const a = await normalizeMentions('hai @6281111111111', {}, { client, jid: 'g@g.us' });
    expect(a.options.mentions).toEqual([JID('6281111111111')]);
    const b = await normalizeMentions('hai @84881858130149', {}, { client, jid: 'g@g.us' });
    expect(b.options.mentions).toEqual([LID('84881858130149')]);
  });

  test('non-anggota tetap ditag sebagai PN fallback', async () => {
    const client = groupClient([{ id: JID('111') }]);
    const r = await normalizeMentions('+6281234567899 bukan member', {}, { client, jid: 'g@g.us' });
    expect(r.content).toBe('@6281234567899 bukan member');
    expect(r.options.mentions).toEqual([JID('6281234567899')]);
  });

  test('LID non-anggota: token LID fallback PN (angka cocok)', async () => {
    const r = await normalizeMentions(
      'cek @84881858130149',
      {},
      { client: groupClient([]), jid: 'empty@g.us' }
    );
    expect(r.options.mentions).toEqual([JID('84881858130149')]);
  });

  test('payload object text/caption/interactive', async () => {
    const r = await normalizeMentions({ type: 'text', text: 'nomor +6285656825427' });
    expect(r.content.text).toBe('nomor @6285656825427');
    expect(r.options.mentions).toEqual([JID('6285656825427')]);

    const c = await normalizeMentions({ image: Buffer.from([1]), caption: 'wa +6285656825427' });
    expect(c.content.caption).toBe('wa @6285656825427');
    expect(Buffer.isBuffer(c.content.image)).toBe(true);

    const i = await normalizeMentions({
      interactiveMessage: { body: { text: 'hai +6285656825427' }, nativeFlowMessage: {} }
    });
    expect(i.content.interactiveMessage.body.text).toBe('hai @6285656825427');
  });

  test('dedup: token sama eksplisit+teks tidak ganda', async () => {
    const r = await normalizeMentions('hai @6285179640930', { mentions: [JID('6285179640930')] });
    expect(r.options.mentions).toEqual([JID('6285179640930')]);
  });

  test('tanpa nomor tidak menambah mentions', async () => {
    const r = await normalizeMentions({ type: 'text', text: 'halo semua' });
    expect(r.options.mentions).toBeUndefined();
  });

  test('URL/decimal bukan mention', async () => {
    const r = await normalizeMentions('harga 12.500 dan https://x.y/z?a=1 +1.5');
    expect(r.options.mentions).toBeUndefined();
  });

  test('JID eksplisit dipertahankan + bare digits dinormalisasi', async () => {
    const a = await normalizeMentions('ok', { mentions: [LID('555'), JID('6285656825427')] });
    expect(a.options.mentions).toEqual([LID('555'), JID('6285656825427')]);
    const b = await normalizeMentions('hai', { mentions: ['6285656825427'] });
    expect(b.options.mentions).toEqual([JID('6285656825427')]);
  });

  test('Buffer tidak disentuh', async () => {
    const buf = Buffer.from([0x89, 0x50]);
    const r = await normalizeMentions(buf);
    expect(r.content).toBe(buf);
  });

  test('multi nomor campuran format', async () => {
    const r = await normalizeMentions('a +62 851-7964-0930 b @6281111111111 c +6285656825427');
    expect(r.content).toBe('a @6285179640930 b @6281111111111 c @6285656825427');
    expect(r.options.mentions.sort()).toEqual(
      [JID('6281111111111'), JID('6285656825427'), JID('6285179640930')].sort()
    );
  });
});
