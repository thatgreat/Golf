import raw from './content.json';

export type Block =
  | { t: 'h2' | 'p' | 'sub' | 'small' | 'bullet'; text: string; links?: { text: string; url: string }[] }
  | { t: 'img'; src: string; caption?: string; ar: number }
  | { t: 'table'; rows: string[][] }
  | { t: 'callout'; label: string; text: string }
  | { t: 'video'; title: string; note: string; url: string };

export type Page = { kicker: string; title: string; blocks: Block[] };
export type Lesson = { id: number; title: string; pages: Page[] };

type Content = { intro: Page[]; lessons: Lesson[]; appendix: Page[] };
const content = raw as unknown as Content;

export const lessons = content.lessons;
export const intro = content.intro;
export const appendix = content.appendix;

export function getLesson(id: number) {
  return lessons.find((l) => l.id === id);
}

/** Tên buổi viết hoa trong giáo trình → dạng câu cho dễ đọc */
export function niceTitle(s: string) {
  const lower = s.toLocaleLowerCase('vi');
  const keepUpper = ['PW', 'OB'];
  let out = lower.charAt(0).toLocaleUpperCase('vi') + lower.slice(1);
  for (const k of keepUpper) out = out.replace(new RegExp(`\\b${k.toLowerCase()}\\b`, 'g'), k);
  return out;
}

export function pageLabel(kicker: string) {
  const m = kicker.match(/BÀI ĐỌC (\d)\/4/);
  if (m) return `Bài ${m[1]}`;
  if (kicker.includes('KẾ HOẠCH')) return 'Thực hành';
  return kicker;
}

/** Mã trang dùng cho tiến độ, ví dụ "3-0" là buổi 3, trang đầu */
export const pageKey = (lessonId: number, pageIndex: number) => `${lessonId}-${pageIndex}`;

export const referencePages: { key: string; page: Page }[] = [
  ...intro.map((page, i) => ({ key: `intro-${i}`, page })),
  ...appendix.map((page, i) => ({ key: `app-${i}`, page })),
];

export const isPlanPage = (p: Page) => p.kicker.includes('KẾ HOẠCH');

/** Thông tin thực hành của một buổi: bài tự luyện, KPI, lỗi cần kiểm tra */
export function getPractice(lesson: Lesson) {
  const pageIndex = lesson.pages.findIndex(isPlanPage);
  const plan = lesson.pages[pageIndex];
  if (!plan) return null;
  const tables = plan.blocks.filter((b): b is Extract<Block, { t: 'table' }> => b.t === 'table');
  // Bảng thứ hai là phần tự luyện / thực chiến ngoài giờ
  const self = tables[1] ?? tables[0];
  const drills = (self?.rows.slice(1) ?? []).map((r) => ({ time: r[0], text: r[r.length - 1] }));
  const kpiBlock = plan.blocks.find((b) => b.t === 'callout' && /KPI/.test(b.label));
  const kpi = kpiBlock?.t === 'callout' ? kpiBlock.text : '';
  const errors = plan.blocks.flatMap((b) => (b.t === 'bullet' ? [b.text] : []));
  return { pageIndex, drills, kpi, errors };
}

export type VideoItem = { id: string; title: string; note: string; url: string; lesson: number; page: number; pageTitle: string };

/** Mọi video thị phạm theo thứ tự giáo trình; cùng một link chỉ lấy lần đầu */
export const videos: VideoItem[] = (() => {
  const seen = new Set<string>();
  const out: VideoItem[] = [];
  for (const l of lessons)
    l.pages.forEach((p, i) =>
      p.blocks.forEach((b) => {
        if (b.t !== 'video' || seen.has(b.url)) return;
        seen.add(b.url);
        out.push({ id: b.url, title: b.title, note: b.note, url: b.url, lesson: l.id, page: i, pageTitle: p.title });
      }),
    );
  return out;
})();

export function videoSource(url: string) {
  const host = url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  const map: Record<string, string> = { 'titleist.com': 'Titleist', 'rickshiels.com': 'Rick Shiels', 'youtube.com': 'YouTube', 'usga.org': 'USGA', 'rules.usga.org': 'USGA', 'randa.org': 'The R&A' };
  return map[host] ?? host;
}
