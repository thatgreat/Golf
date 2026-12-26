import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { seedNews, seedTournaments, type NewsFeed, type TournamentFeed } from '../content/live';

/** Nơi GitHub Actions phát hành news.json và tournaments.json */
const BASE = process.env.EXPO_PUBLIC_DATA_URL ?? 'https://thatgreat.github.io/Golf/data';
const KEY = 'golf-louis/live/v1';
const STALE_MS = 15 * 60 * 1000;
const TIMEOUT_MS = 12000;

type Data = { news: NewsFeed; tournaments: TournamentFeed };
type Ctx = Data & { loading: boolean; failed: boolean; refresh: () => Promise<void> };
const LiveContext = createContext<Ctx | null>(null);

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

/** Chọn bản mới hơn, để dữ liệu cache cũ không đè lên bản kèm theo app vừa cập nhật */
const newerNews = (a: NewsFeed, b?: NewsFeed) => (b && Array.isArray(b.items) && b.items.length > 0 && b.generatedAt >= a.generatedAt ? b : a);
const newerTournaments = (a: TournamentFeed, b?: TournamentFeed) => (b && Array.isArray(b.tournaments) && b.updatedAt >= a.updatedAt ? b : a);

export function LiveProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>({ news: seedNews, tournaments: seedTournaments });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const lastTry = useRef(0);

  const merge = useCallback((d: Partial<Data>) => {
    setData((s) => ({ news: newerNews(s.news, d.news), tournaments: newerTournaments(s.tournaments, d.tournaments) }));
  }, []);

  const refresh = useCallback(async () => {
    lastTry.current = Date.now();
    setLoading(true);
    const [news, tournaments] = await Promise.allSettled([load<NewsFeed>('news.json'), load<TournamentFeed>('tournaments.json')]);
    const fresh: Partial<Data> = {
      news: news.status === 'fulfilled' ? news.value : undefined,
      tournaments: tournaments.status === 'fulfilled' ? tournaments.value : undefined,
    };
    merge(fresh);
    setFailed(news.status === 'rejected');
    setLoading(false);
    if (fresh.news && fresh.tournaments) AsyncStorage.setItem(KEY, JSON.stringify(fresh)).catch(() => {});
  }, [merge]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((s) => s && merge(JSON.parse(s)))
      .catch(() => {})
      .finally(refresh);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() - lastTry.current > STALE_MS) refresh();
    });
    return () => sub.remove();
  }, [merge, refresh]);

  const value = useMemo(() => ({ ...data, loading, failed, refresh }), [data, loading, failed, refresh]);
  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}

export function useLive() {
  const ctx = useContext(LiveContext);
  if (!ctx) throw new Error('useLive must be used inside LiveProvider');
  return ctx;
}
