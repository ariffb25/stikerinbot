import { test, expect } from 'bun:test';
import { resolveCobaltData, COBALT_PROVIDERS } from '../plugins/downloader/cobalt.js';

test('provider list: publik dulu, self-hosted sebagai fallback', () => {
    expect(COBALT_PROVIDERS).toEqual(['cobaltPublic', 'cobalt']);
});

test('pakai cobaltPublic bila sukses (tidak fallback)', async () => {
    const calls = [];
    const fake = async (name) => { calls.push(name); return { status: 'redirect', url: 'http://x/a.mp4' }; };

    const { data, provider } = await resolveCobaltData(fake, { url: 'u' });

    expect(provider).toBe('cobaltPublic');
    expect(data.url).toBe('http://x/a.mp4');
    expect(calls).toEqual(['cobaltPublic']); // self-hosted tidak dipanggil
});

test('fallback ke self-hosted saat cobaltPublic throw (HTTP error)', async () => {
    const calls = [];
    const fake = async (name) => {
        calls.push(name);
        if (name === 'cobaltPublic') throw new Error('error.api.fetch.empty');
        return { status: 'tunnel', url: 'http://self/b.mp4' };
    };

    const { data, provider } = await resolveCobaltData(fake, { url: 'u' });

    expect(provider).toBe('cobalt');
    expect(data.url).toBe('http://self/b.mp4');
    expect(calls).toEqual(['cobaltPublic', 'cobalt']);
});

test('fallback ke self-hosted saat cobaltPublic balas status "error"', async () => {
    const calls = [];
    const fake = async (name) => {
        calls.push(name);
        if (name === 'cobaltPublic') return { status: 'error', error: { code: 'error.api.fetch.empty' } };
        return { status: 'redirect', url: 'http://self/c.mp4' };
    };

    const { provider } = await resolveCobaltData(fake, { url: 'u' });
    expect(provider).toBe('cobalt');
    expect(calls).toEqual(['cobaltPublic', 'cobalt']);
});

test('semua provider gagal => throw error terakhir', async () => {
    const fake = async (name) => {
        throw new Error(`gagal-${name}`);
    };
    await expect(resolveCobaltData(fake, { url: 'u' })).rejects.toThrow('gagal-cobalt');
});
