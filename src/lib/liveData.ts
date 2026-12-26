import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NewsFeed, TournamentFeed } from '../content/live';

/** Nơi GitHub Actions phát hành news.json và tournaments.json */
const BASE = process.env.EXPO_PUBLIC_DATA_URL ?? 'https://thatgreat.github.io/Golf/data';
const KEY = 'golf-louis/live/v1';
const TIMEOUT_MS = 12000;

export type LiveData = { news: NewsFeed; tournaments: TournamentFeed };

async function load<T>(file: string): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    // Tham số thời gian để không nhận bản cũ từ cache của CDN
    const res = await fetch(`${BASE}/${file}?t=${Math.floor(Date.now() / 60000)}`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

/** Tải bản mới và lưu lại để đọc khi mất mạng. Phần nào lỗi thì bỏ trống */
export async function fetchLive(): Promise<Partial<LiveData>> {
  const [news, tournaments] = await Promise.allSettled([load<NewsFeed>('news.json'), load<TournamentFeed>('tournaments.json')]);
  const fresh: Partial<LiveData> = {};
  if (news.status === 'fulfilled' && Array.isArray(news.value.items)) fresh.news = news.value;
  if (tournaments.status === 'fulfilled' && Array.isArray(tournaments.value.tournaments)) fresh.tournaments = tournaments.value;
  if (fresh.news && fresh.tournaments) await AsyncStorage.setItem(KEY, JSON.stringify(fresh)).catch(() => {});
  return fresh;
}

export async function readCache(): Promise<Partial<LiveData>> {
  try {
    return JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}');
  } catch {
    return {};
  }
}
