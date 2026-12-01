// test/isbn_test.js — helper murni .isbn (tanpa jaringan).
import { test, expect } from 'bun:test';
import {
  normalizeIsbn,
  matchesIsbn,
  pickEdition,
  yearFromDate,
  coverUrl,
  libgenFileIds,
  libgenTicket,
  pickLibgenFile,
  isValidFileHead
} from '../lib/isbn.js';

test('normalizeIsbn: ISBN-13 dengan tanda baca', () => {
  expect(normalizeIsbn('978-0-14032872-1')).toBe('9780140328721');
  expect(normalizeIsbn('ISBN: 9780140328721')).toBe('9780140328721');
});

test('normalizeIsbn: ISBN-10 dengan X sebagai check digit', () => {
  expect(normalizeIsbn('0-8044-2957-X')).toBe('080442957X');
  expect(normalizeIsbn('0306406152')).toBe('0306406152');
});

test('normalizeIsbn: checksum salah / bukan ISBN ditolak', () => {
  expect(normalizeIsbn('')).toBeNull();
  expect(normalizeIsbn('12345')).toBeNull();
  expect(normalizeIsbn('9780140328722')).toBeNull();
  expect(normalizeIsbn('0306406153')).toBeNull();
});

test('matchesIsbn: edition harus berisi ISBN yang diminta (Open Library bisa fuzzy)', () => {
  expect(
    matchesIsbn({ isbn_13: ['9780140328721'], isbn_10: ['0140328726'] }, '9780140328721')
  ).toBe(true);
  expect(matchesIsbn({ isbn_10: ['0140328726'] }, '0140328726')).toBe(true);
  expect(matchesIsbn({ isbn_10: ['123456789X'] }, '9781234567897')).toBe(false);
  expect(matchesIsbn({}, '9781234567897')).toBe(false);
});

test('pickEdition: ambil field dari edition Open Library', () => {
  const d = {
    key: '/books/OL7353617M',
    title: 'Fantastic Mr. Fox',
    publishers: ['Puffin'],
    publish_date: 'October 1, 1988',
    covers: [15152634, 8739161, -1],
    authors: [{ key: '/authors/OL34184A' }],
    works: [{ key: '/works/OL45804W' }]
  };
  expect(pickEdition(d)).toEqual({
    key: '/books/OL7353617M',
    title: 'Fantastic Mr. Fox',
    publisher: 'Puffin',
    year: '1988',
    coverId: 15152634,
    authorKeys: ['/authors/OL34184A'],
    workKey: '/works/OL45804W'
  });
});

test('pickEdition: hasil kosong → null', () => {
  expect(pickEdition(null)).toBeNull();
  expect(pickEdition({})).toEqual({
    key: '',
    title: '',
    publisher: '',
    year: '',
    coverId: null,
    authorKeys: [],
    workKey: ''
  });
});

test('yearFromDate: ekstrak tahun dari publish_date', () => {
  expect(yearFromDate('October 1, 1988')).toBe('1988');
  expect(yearFromDate('1988')).toBe('1988');
  expect(yearFromDate('')).toBe('');
});

test('coverUrl: bangun URL dari base registry', () => {
  expect(coverUrl('https://covers.openlibrary.org', 6498519, 'L')).toBe(
    'https://covers.openlibrary.org/b/id/6498519-L.jpg'
  );
});

test('libgenFileIds: ambil ID file urut, tanpa duplikat', () => {
  const html = `
        <a href="/file.php?id=2634963">4 MB</a>
        <a href="/file.php?id=2634963">dup</a>
        <a href="/file.php?id=5788693">4 MB</a>`;
  expect(libgenFileIds(html)).toEqual(['2634963', '5788693']);
  expect(libgenFileIds('')).toEqual([]);
});

test('libgenTicket: baca md5 + key dari halaman ads', () => {
  const html =
    '<a href="get.php?md5=656835EE74123C8B1B0E82134A89E645&key=IR8OZC3QRPIWCWZF"><h2>GET</h2></a>';
  expect(libgenTicket(html)).toEqual({
    md5: '656835ee74123c8b1b0e82134a89e645',
    key: 'IR8OZC3QRPIWCWZF'
  });
  expect(
    libgenTicket('<a href="get.php?md5=656835ee74123c8b1b0e82134a89e645&amp;key=ABC123">GET</a>')
  ).toEqual({ md5: '656835ee74123c8b1b0e82134a89e645', key: 'ABC123' });
  expect(libgenTicket('')).toBeNull();
});

test('pickLibgenFile: PDF diutamakan, lalu EPUB', () => {
  expect(
    pickLibgenFile([
      { md5: 'a', extension: 'epub' },
      { md5: 'b', extension: 'pdf' }
    ])
  ).toEqual({ md5: 'b', extension: 'pdf' });
  expect(pickLibgenFile([{ md5: 'a', extension: 'epub' }])).toEqual({
    md5: 'a',
    extension: 'epub'
  });
  expect(pickLibgenFile([{ md5: 'a', extension: 'djvu' }])).toBeNull();
  expect(pickLibgenFile(null)).toBeNull();
});

test('isValidFileHead: EPUB (ZIP) diterima, bukan hanya PDF', () => {
  const head = (s) => Buffer.from(s, 'latin1');
  expect(isValidFileHead('pdf', head('%PDF-1.7'))).toBe(true);
  expect(isValidFileHead('pdf', head('PK\u0003\u0004\u0014'))).toBe(false);
  expect(isValidFileHead('epub', head('PK\u0003\u0004\u0014'))).toBe(true);
  expect(isValidFileHead('epub', head('%PDF-1.7'))).toBe(false);
  expect(isValidFileHead('epub', head('<html>'))).toBe(false);
});
