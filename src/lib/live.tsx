import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { seedNews, seedTournaments, type NewsFeed, type TournamentFeed } from '../content/live';
import { onLiveData } from './alerts';
import { fetchLive, readCache, type LiveData } from './liveData';

const STALE_MS = 15 * 60 * 1000;

type Ctx = LiveData & { loading: boolean; failed: boolean; refresh: () => Promise<void> };
const LiveContext = createContext<Ctx | null>(null);

/** Chọn bản mới hơn, để dữ liệu cache cũ không đè lên bản kèm theo app vừa cập nhật */
const newerNews = (a: NewsFeed, b?: NewsFeed) => (b && Array.isArray(b.items) && b.items.length > 0 && b.generatedAt >= a.generatedAt ? b : a);
const newerTournaments = (a: TournamentFeed, b?: TournamentFeed) => (b && Array.isArray(b.tournaments) && b.updatedAt >= a.updatedAt ? b : a);

export function LiveProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<LiveData>({ news: seedNews, tournaments: seedTournaments });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const lastTry = useRef(0);

  const merge = useCallback((d: Partial<LiveData>) => {
    setData((s) => ({ news: newerNews(s.news, d.news), tournaments: newerTournaments(s.tournaments, d.tournaments) }));
  }, []);

  const refresh = useCallback(async () => {
    lastTry.current = Date.now();
    setLoading(true);
    const fresh = await fetchLive();
    merge(fresh);
    setFailed(!fresh.news);
    setLoading(false);
  }, [merge]);

  useEffect(() => {
    readCache().then(merge).finally(refresh);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() - lastTry.current > STALE_MS) refresh();
    });
    return () => sub.remove();
  }, [merge, refresh]);

  // Tin đã hiện trong app thì không báo lại; ngày giải đổi thì đặt lại lời nhắc
  useEffect(() => {
    onLiveData(data);
  }, [data]);

  const value = useMemo(() => ({ ...data, loading, failed, refresh }), [data, loading, failed, refresh]);
  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}

export function useLive() {
  const ctx = useContext(LiveContext);
  if (!ctx) throw new Error('useLive must be used inside LiveProvider');
  return ctx;
}
