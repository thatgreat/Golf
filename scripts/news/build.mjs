// Gom tin golf từ RSS → public/data/news.json và chép lịch giải → public/data/tournaments.json.
// GitHub Actions chạy script này trước mỗi lần build web. Nguồn lỗi chỉ bị bỏ qua, không làm hỏng build.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { mergeNews, parseFeed } from './parse.mjs';

const root = new URL('../../', import.meta.url);
const json = async (p) => JSON.parse(await readFile(new URL(p, root), 'utf8'));
const get = async (url) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; golf-news-reader)' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
};

const sources = await json('scripts/news/sources.json');
const seed = await json('src/content/live/news-seed.json');
const LIVE = process.env.NEWS_LIVE_URL;

// Tin đang phát hành: giữ lại để tin golf không mất khi trôi khỏi RSS thể thao chung
let previous = seed;
if (LIVE) {
  try {
    const live = await (await get(LIVE)).json();
    if (Array.isArray(live.items) && live.items.length) previous = live;
  } catch (e) {
    console.log(`::warning::Chưa đọc được bản tin đang phát hành (${e.message}), dùng tin lưu sẵn`);
  }
}

let ok = 0;
const results = await Promise.all(
  sources.map(async (s) => {
    try {
      const xml = await (await get(s.url)).text();
      if (!/<(rss|feed|rdf:RDF)[\s>]/i.test(xml)) throw new Error('không phải RSS/Atom');
      const items = parseFeed(xml, s);
      ok++;
      console.log(`${s.name}: ${items.length} tin golf`);
      return items;
    } catch (e) {
      console.log(`::warning::Nguồn ${s.name} lỗi: ${e.message}`);
      return [];
    }
  }),
);

const items = mergeNews(results.flat(), previous.items);
await mkdir(new URL('public/data/', root), { recursive: true });
// Mọi nguồn đều lỗi → giữ giờ cập nhật cũ để app không báo nhầm là tin mới
await writeFile(new URL('public/data/news.json', root), JSON.stringify({ generatedAt: ok ? new Date().toISOString() : previous.generatedAt, items }));
await writeFile(new URL('public/data/tournaments.json', root), JSON.stringify(await json('src/content/live/tournaments.json')));
console.log(`Xong: ${items.length} tin, ${ok}/${sources.length} nguồn hoạt động`);
