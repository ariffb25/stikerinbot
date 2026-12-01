// test/doi_test.js — helper murni downloader DOI/arXiv (tanpa jaringan).
import { test, expect } from 'bun:test';
import {
  parseDoi,
  buildOpenAlexUrl,
  buildSciHubUrl,
  extractSciHubPdfUrl,
  pickPdfFromOpenAlex,
  resolveSciHubPdf,
  downloadVariants,
  isPdf
} from '../lib/doi.js';

test('parseDoi: DOI polos', () => {
  expect(parseDoi('10.1038/nature14539')).toEqual({ type: 'doi', value: '10.1038/nature14539' });
});

test('parseDoi: URL doi.org + query/fragment dibuang', () => {
  expect(parseDoi('https://doi.org/10.1038/nature14539?x=1#frag')).toEqual({
    type: 'doi',
    value: '10.1038/nature14539'
  });
  expect(parseDoi('doi.org/10.1103/PhysRevLett.116.061102')).toEqual({
    type: 'doi',
    value: '10.1103/PhysRevLett.116.061102'
  });
});

test('parseDoi: arXiv id dan URL', () => {
  expect(parseDoi('1706.03762')).toEqual({ type: 'arxiv', value: '1706.03762' });
  expect(parseDoi('arXiv:1706.03762v5')).toEqual({ type: 'arxiv', value: '1706.03762v5' });
  expect(parseDoi('https://arxiv.org/abs/1706.03762')).toEqual({
    type: 'arxiv',
    value: '1706.03762'
  });
  expect(parseDoi('https://arxiv.org/pdf/1712.09913v1.pdf')).toEqual({
    type: 'arxiv',
    value: '1712.09913v1'
  });
  expect(parseDoi('cond-mat/0207270')).toEqual({ type: 'arxiv', value: 'cond-mat/0207270' });
});

test('parseDoi: sampah ditolak', () => {
  expect(parseDoi('')).toBeNull();
  expect(parseDoi('hello world')).toBeNull();
  expect(parseDoi('10.123/too-short-prefix')).toBeNull();
});

test('buildOpenAlexUrl', () => {
  expect(buildOpenAlexUrl('10.1038/nature14539')).toBe(
    'https://api.openalex.org/works/https://doi.org/10.1038/nature14539'
  );
});

test('buildSciHubUrl', () => {
  expect(buildSciHubUrl('10.1038/nature14539', 'sci-hub.st')).toBe(
    'https://sci-hub.st/10.1038/nature14539'
  );
});

test('extractSciHubPdfUrl: iframe relatif + fragment dibuang', () => {
  const html = '<iframe src = "/storage/infobird/1/abc/Deep-learning.pdf#view=FitH&navpanes=0">';
  expect(extractSciHubPdfUrl(html, 'https://sci-net.xyz/10.1038/nature14539')).toBe(
    'https://sci-net.xyz/storage/infobird/1/abc/Deep-learning.pdf'
  );
});

test('extractSciHubPdfUrl: embed absolut', () => {
  const html =
    '<embed type="application/pdf" src="https://sci-net.xyz/storage/x/Paper.pdf#view=FitH">';
  expect(extractSciHubPdfUrl(html, 'https://sci-net.xyz/doi')).toBe(
    'https://sci-net.xyz/storage/x/Paper.pdf'
  );
});

test('extractSciHubPdfUrl: halaman captcha / tanpa pdf → null', () => {
  expect(
    extractSciHubPdfUrl(
      '<html><title>Checking your browser…</title></html>',
      'https://sci-hub.wf/10.1/x'
    )
  ).toBeNull();
  expect(extractSciHubPdfUrl('<p>Article not found</p>', 'https://sci-hub.st/10.1/x')).toBeNull();
});

test('pickPdfFromOpenAlex: pdf_url prioritas', () => {
  const data = { best_oa_location: { pdf_url: 'https://x/a.pdf' }, locations: [] };
  expect(pickPdfFromOpenAlex(data)).toBe('https://x/a.pdf');
});

test('pickPdfFromOpenAlex: fallback lokasi arXiv abs → pdf', () => {
  const data = {
    best_oa_location: null,
    primary_location: { landing_page_url: 'https://proceedings.neurips.cc/x' },
    locations: [{ landing_page_url: 'http://arxiv.org/abs/1706.03762', pdf_url: null }]
  };
  expect(pickPdfFromOpenAlex(data)).toBe('https://arxiv.org/pdf/1706.03762');
});

test('pickPdfFromOpenAlex: tanpa PDF → null', () => {
  expect(
    pickPdfFromOpenAlex({ locations: [{ landing_page_url: 'https://doi.org/10.1/x' }] })
  ).toBeNull();
});

test('isPdf: magic bytes', () => {
  expect(isPdf(Buffer.from('%PDF-1.7\n'))).toBe(true);
  expect(isPdf(Buffer.from('<html>'))).toBe(false);
  expect(isPdf(Buffer.alloc(0))).toBe(false);
});

test('resolveSciHubPdf: lewati mirror captcha, ambil dari mirror berikutnya', async () => {
  const calls = [];
  const fetchFn = async (url) => {
    calls.push(url);
    if (url.includes('sci-hub.wf'))
      return {
        ok: true,
        status: 200,
        url,
        text: async () => '<title>Checking your browser…</title>'
      };
    return {
      ok: true,
      status: 200,
      url,
      text: async () => '<iframe src="/storage/x/Paper.pdf#view=FitH">'
    };
  };
  const res = await resolveSciHubPdf('10.1038/nature14539', {
    fetchFn,
    mirrors: ['sci-hub.wf', 'sci-hub.st']
  });
  expect(res).toEqual({ url: 'https://sci-hub.st/storage/x/Paper.pdf', mirror: 'sci-hub.st' });
  expect(calls).toHaveLength(2);
});

test('resolveSciHubPdf: semua mirror gagal → throw', async () => {
  const fetchFn = async (url) => ({ ok: false, status: 403, url, text: async () => '' });
  await expect(resolveSciHubPdf('10.1/x', { fetchFn, mirrors: ['a.test'] })).rejects.toThrow();
});

test('extractSciHubPdfUrl: object data sci-hub.ru', () => {
  const html =
    '<object type = "application/pdf" data = "/storage/dace/2161/f1/kucsko2013.pdf#navpanes=0&view=FitH">';
  expect(extractSciHubPdfUrl(html, 'https://sci-hub.ru/10.1038/nature12373')).toBe(
    'https://sci-hub.ru/storage/dace/2161/f1/kucsko2013.pdf'
  );
});

test('extractSciHubPdfUrl: utamakan tautan /download/', () => {
  const html =
    '<object data="/storage/a/b.pdf#x"></object><div class="download"><a href="/download/a/b.pdf"></a></div>';
  expect(extractSciHubPdfUrl(html, 'https://sci-hub.box/10.1/x')).toBe(
    'https://sci-hub.box/download/a/b.pdf'
  );
});

test('pickPdfFromOpenAlex: upgrade arxiv http → https', () => {
  const data = { locations: [{ pdf_url: 'http://arxiv.org/pdf/1304.1068' }] };
  expect(pickPdfFromOpenAlex(data)).toBe('https://arxiv.org/pdf/1304.1068');
});

test('downloadVariants: /storage → tambah varian /download', () => {
  expect(downloadVariants('https://sci-hub.box/storage/a/b.pdf')).toEqual([
    'https://sci-hub.box/storage/a/b.pdf',
    'https://sci-hub.box/download/a/b.pdf'
  ]);
  expect(downloadVariants('https://arxiv.org/pdf/1706.03762')).toEqual([
    'https://arxiv.org/pdf/1706.03762'
  ]);
});
