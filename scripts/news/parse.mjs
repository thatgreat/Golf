// Đọc RSS/Atom và chuẩn hóa thành tin golf. Hàm thuần, không gọi mạng (test: npm run test:news).

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…' };
const fromCode = (n) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '');

export function decode(s) {
  return s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, e) => {
    if (/^#x/i.test(e)) return fromCode(parseInt(e.slice(2), 16));
    if (e[0] === '#') return fromCode(Number(e.slice(1)));
    return ENT[e.toLowerCase()] ?? all;
  });
}

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
  return m ? decode(m[1] ?? m[2]) : '';
};
/** Nội dung thẻ: CDATA giữ nguyên, còn lại giải mã entity */
const raw = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  if (!m) return '';
  const cdata = m[1].match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  return (cdata ? cdata[1] : decode(m[1])).trim();
};
const plain = (html) => decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const https = (u) => {
  try {
    const url = new URL(u.trim());
    if (url.protocol === 'http:') url.protocol = 'https:';
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
};
const cut = (s, n) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '')}…`);

const GOLF = /golf|\b(?:pga|lpga|ryder cup|solheim cup|vga tour)\b/i;
const VIETNAM = /việt nam|vietnam|\bvga\b|\bvđqg\b|quốc gia|hà nội|hồ chí minh|tp\.? ?hcm|đà nẵng|quảng ninh|hải phòng|đồng nai|long thành/i;

export function parseFeed(xml, source, now = Date.now()) {
  const entries = xml.match(/<(item|entry)(?:\s[^>]*)?>[\s\S]*?<\/\1>/gi) ?? [];
  const out = [];
  for (const e of entries) {
    const title = plain(raw(e, 'title'));
    const linkTags = e.match(/<link\s[^>]*>/gi) ?? [];
    const atom = linkTags.find((t) => /rel=["']alternate["']/i.test(t)) ?? linkTags[0];
    const url = https(raw(e, 'link') || (atom ? attr(atom, 'href') : ''));
    if (!title || !url || (source.urlContains && !url.includes(source.urlContains))) continue;

    const html = raw(e, 'description') || raw(e, 'summary');
    const text = plain(html);
    if (!source.golfOnly && !GOLF.test(`${title} ${text}`)) continue;

    const time = Date.parse(raw(e, 'pubDate') || raw(e, 'published') || raw(e, 'updated') || raw(e, 'dc:date'));
    const media = (e.match(/<(?:media:content|media:thumbnail|enclosure)\s[^>]*>/gi) ?? []).find((t) => !/type=["'](?:video|audio)/i.test(t));
    const img = html.match(/<img\s[^>]*>/i)?.[0];
    const image = https((media && attr(media, 'url')) || (img && attr(img, 'src')) || '');

    out.push({
      id: url,
      title,
      summary: cut(text, 180),
      url,
      source: source.name,
      region: source.lang === 'vi' && VIETNAM.test(`${title} ${text}`) ? 'vn' : 'intl',
      lang: source.lang,
      // Vài báo ghi sai múi giờ khiến tin "ở tương lai"
      publishedAt: Number.isNaN(time) ? null : new Date(Math.min(time, now)).toISOString(),
      ...(image ? { image } : {}),
    });
  }
  return out;
}

const DAY = 86400000;
const ts = (i) => (i.publishedAt ? Date.parse(i.publishedAt) : 0);

/** Gộp tin mới với tin cũ: bỏ trùng, bỏ tin quá hạn, giữ tối đa `perRegion` tin mỗi khu vực */
export function mergeNews(fresh, previous, { now = Date.now(), maxAgeDays = 45, perRegion = 40 } = {}) {
  const seen = new Set();
  const all = [...fresh, ...previous]
    .filter((i) => {
      const title = i.title.toLowerCase();
      if (seen.has(i.url) || seen.has(title)) return false;
      seen.add(i.url).add(title);
      return !i.publishedAt || now - ts(i) < maxAgeDays * DAY;
    })
    .sort((a, b) => ts(b) - ts(a));
  const count = {};
  return all.filter((i) => (count[i.region] = (count[i.region] ?? 0) + 1) <= perRegion);
}
