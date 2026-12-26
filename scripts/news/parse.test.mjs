import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mergeNews, parseFeed } from './parse.mjs';

const now = Date.parse('2026-12-26T10:00:00Z');
const vi = { name: 'Báo', lang: 'vi', golfOnly: false };
const rss = (items) => `<?xml version="1.0"?><rss><channel><title>Golf</title>${items}</channel></rss>`;

test('RSS tiếng Việt: lọc golf, CDATA, ảnh, khu vực', () => {
  const out = parseFeed(
    rss(`<item><title><![CDATA[Golf Việt Nam &amp; 29 giải]]></title><link>http://bao.vn/a</link><pubDate>Fri, 25 Dec 2026 10:00:00 +0700</pubDate>
      <description><![CDATA[<a href="x"><img src="https://bao.vn/a.jpg"></a></br>Mùa giải 2027]]></description></item>
      <item><title>Bóng đá Việt Nam thắng</title><link>https://bao.vn/b</link></item>
      <item><title>Scheffler vô địch PGA Tour</title><link>https://bao.vn/c</link></item>`),
    vi,
    now,
  );
  assert.equal(out.length, 2);
  assert.deepEqual(out[0], {
    id: 'https://bao.vn/a', title: 'Golf Việt Nam & 29 giải', summary: 'Mùa giải 2027', url: 'https://bao.vn/a', source: 'Báo',
    region: 'vn', lang: 'vi', publishedAt: '2026-12-25T03:00:00.000Z', image: 'https://bao.vn/a.jpg',
  });
  assert.equal(out[1].region, 'intl');
  assert.equal(out[1].publishedAt, null);
});

test('Atom, giờ tương lai và link không an toàn', () => {
  const out = parseFeed(
    `<feed><entry><title>Open &#39;27</title><link rel="alternate" href="https://x.com/1?a=1&amp;b=2"/><updated>2026-12-26T17:00:00Z</updated></entry>
     <entry><title>Xấu</title><link href="javascript:alert(1)"/></entry></feed>`,
    { name: 'X', lang: 'en', golfOnly: true },
    now,
  );
  assert.equal(out.length, 1);
  assert.equal(out[0].title, "Open '27");
  assert.equal(out[0].url, 'https://x.com/1?a=1&b=2');
  assert.equal(out[0].publishedAt, new Date(now).toISOString());
});

test('urlContains bỏ link ngoài chuyên mục', () => {
  const xml = rss('<item><title>A</title><link>https://bbc.co.uk/sport/golf/1</link></item><item><title>B</title><link>https://bbc.co.uk/iplayer/2</link></item>');
  assert.deepEqual(parseFeed(xml, { name: 'BBC', lang: 'en', golfOnly: true, urlContains: '/sport/golf/' }, now).map((i) => i.title), ['A']);
});

test('Gộp tin: bỏ trùng, bỏ tin cũ, mới nhất lên đầu, giới hạn theo khu vực', () => {
  const n = (id, publishedAt, region = 'vn') => ({ id, url: id, title: id, region, publishedAt });
  const out = mergeNews(
    [n('a', '2026-12-24T00:00:00Z'), n('b', '2026-12-26T00:00:00Z')],
    [n('a', '2026-12-20T00:00:00Z'), n('old', '2026-01-01T00:00:00Z'), n('c', '2026-12-23T00:00:00Z'), n('i', null, 'intl')],
    { now, perRegion: 2 },
  );
  assert.deepEqual(out.map((i) => i.id), ['b', 'a', 'i']);
});
