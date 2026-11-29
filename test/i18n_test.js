import { describe, it, expect } from 'bun:test';
import id from '../locales/id.js';
import en from '../locales/en.js';

const idKeys = Object.keys(id);
const enKeys = Object.keys(en);
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('i18n locale parity', () => {
    it('id.js dan en.js punya jumlah key sama', () => {
        expect(idKeys.length).toBe(enKeys.length);
    });

    it('setiap key di id.js ada di en.js', () => {
        const missing = idKeys.filter((k) => !(k in en));
        expect(missing).toEqual([]);
    });

    it('setiap key di en.js ada di id.js', () => {
        const missing = enKeys.filter((k) => !(k in id));
        expect(missing).toEqual([]);
    });

    it('placeholder identik antar bahasa', () => {
        const mismatch = idKeys
            .filter((k) => k in en)
            .filter((k) => JSON.stringify(ph(id[k])) !== JSON.stringify(ph(en[k])))
            .map((k) => `${k}: id(${ph(id[k]).join(',')}) vs en(${ph(en[k]).join(',')})`);
        expect(mismatch).toEqual([]);
    });

    it('tidak ada nilai kosong', () => {
        const empty = idKeys.filter((k) => !String(id[k]).trim());
        expect(empty).toEqual([]);
    });
});
