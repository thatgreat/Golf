import newsSeed from './news-seed.json';
import tournamentSeed from './tournaments.json';

export type Region = 'vn' | 'intl';
export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  region: Region;
  lang: 'vi' | 'en';
  publishedAt: string | null;
  image?: string;
};
export type NewsFeed = { generatedAt: string; items: NewsItem[] };

/** Có ngày chính thức thì dùng start/end (YYYY-MM-DD), chưa có thì chỉ dùng month (YYYY-MM) */
export type Tournament = {
  id: string;
  name: string;
  tour: string;
  region: Region;
  start?: string;
  end?: string;
  month?: string;
  venue?: string;
  prize?: string;
  note?: string;
};
export type TournamentFeed = { updatedAt: string; tournaments: Tournament[] };

/** Bản lưu sẵn trong app, dùng khi chưa từng có mạng */
export const seedNews = newsSeed as NewsFeed;
export const seedTournaments = tournamentSeed as TournamentFeed;

const localDate = (s: string, dayOffset = 0) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d + dayOffset);
};

/** Khoảng thời gian [from, to) theo giờ máy */
export function tournamentRange(t: Tournament) {
  if (t.start) return { from: localDate(t.start), to: localDate(t.end ?? t.start, 1) };
  const [y, m] = (t.month ?? '').split('-').map(Number);
  return { from: new Date(y, m - 1, 1), to: new Date(y, m, 1) };
}

export function tournamentStatus(t: Tournament, now = new Date()): 'live' | 'upcoming' | 'past' {
  const { from, to } = tournamentRange(t);
  if (now >= to) return 'past';
  return t.start && now >= from ? 'live' : 'upcoming';
}

export function tournamentDate(t: Tournament) {
  if (!t.start) {
    const [y, m] = (t.month ?? '').split('-');
    return `Tháng ${Number(m)}/${y}`;
  }
  const [y, m, d] = t.start.split('-').map(Number);
  const [, em, ed] = (t.end ?? t.start).split('-').map(Number);
  if (m === em) return d === ed ? `${d}/${m}/${y}` : `${d}–${ed}/${m}/${y}`;
  return `${d}/${m}–${ed}/${em}/${y}`;
}

const TOUR_ORDER = ['VGA Tour', 'VGA Development Tour', 'VGA Junior Tour'];

/** Sắp theo thời gian; trong cùng tháng, giải đã có ngày đứng trước, rồi đến cấp độ giải */
export const byDate = (a: Tournament, b: Tournament) =>
  (a.start ?? `${a.month}-99`).localeCompare(b.start ?? `${b.month}-99`) || TOUR_ORDER.indexOf(a.tour) - TOUR_ORDER.indexOf(b.tour);

const VN_FIRST_MS = 7 * 86400000;

/** Tin trong nước của 7 ngày gần nhất lên đầu, phần còn lại giữ thứ tự thời gian */
export function domesticFirst(items: NewsItem[], now = Date.now()) {
  const top = (i: NewsItem) => i.region === 'vn' && !!i.publishedAt && now - Date.parse(i.publishedAt) < VN_FIRST_MS;
  return [...items.filter(top), ...items.filter((i) => !top(i))];
}

export function timeAgo(iso: string, now = Date.now()) {
  const min = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (min < 1) return 'Vừa xong';
  if (min < 60) return `${min} phút trước`;
  if (min < 1440) return `${Math.floor(min / 60)} giờ trước`;
  if (min < 10080) return `${Math.floor(min / 1440)} ngày trước`;
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}
