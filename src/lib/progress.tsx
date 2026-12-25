import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { lessons, pageKey } from '../content';

type Notes = { result: string; review: string };
export type KpiStatus = 'none' | 'trying' | 'passed';
export type KpiLog = { date: string; passed: boolean; note: string };

type State = {
  done: Record<string, boolean>;
  notes: Record<number, Notes>;
  last?: { lesson: number; page: number };
  quiz: Record<number, { best: number; total: number; date: string }>;
  kpi: Record<number, { status: KpiStatus; logs: KpiLog[] }>;
  drills: Record<string, boolean>; // "lesson-index"
  watched: Record<string, boolean>; // url
};

type Ctx = State & {
  ready: boolean;
  toggleDone: (lesson: number, page: number, value?: boolean) => void;
  setNotes: (lesson: number, notes: Notes) => void;
  setLast: (lesson: number, page: number) => void;
  saveQuiz: (lesson: number, score: number, total: number) => void;
  addKpiLog: (lesson: number, passed: boolean, note: string) => void;
  toggleDrill: (lesson: number, index: number) => void;
  resetDrills: (lesson: number) => void;
  markWatched: (url: string, value?: boolean) => void;
  lessonProgress: (lesson: number) => number;
  totalProgress: number;
  reset: () => void;
};

const KEY = 'golf-louis/progress/v1';
const empty: State = { done: {}, notes: {}, quiz: {}, kpi: {}, drills: {}, watched: {} };
const ProgressContext = createContext<Ctx | null>(null);
const totalPages = lessons.reduce((n, l) => n + l.pages.length, 0);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(empty);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((s) => s && setState({ ...empty, ...JSON.parse(s) }))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const toggleDone = useCallback((lesson: number, page: number, value?: boolean) => {
    setState((s) => {
      const k = pageKey(lesson, page);
      return { ...s, done: { ...s.done, [k]: value ?? !s.done[k] } };
    });
  }, []);
  const setNotes = useCallback((lesson: number, notes: Notes) => {
    setState((s) => ({ ...s, notes: { ...s.notes, [lesson]: notes } }));
  }, []);
  const setLast = useCallback((lesson: number, page: number) => {
    setState((s) => (s.last?.lesson === lesson && s.last?.page === page ? s : { ...s, last: { lesson, page } }));
  }, []);
  const saveQuiz = useCallback((lesson: number, score: number, total: number) => {
    setState((s) => {
      const prev = s.quiz[lesson];
      if (prev && prev.best >= score) return s;
      return { ...s, quiz: { ...s.quiz, [lesson]: { best: score, total, date: new Date().toISOString() } } };
    });
  }, []);
  const addKpiLog = useCallback((lesson: number, passed: boolean, note: string) => {
    setState((s) => {
      const prev = s.kpi[lesson] ?? { status: 'none' as KpiStatus, logs: [] };
      const logs = [{ date: new Date().toISOString(), passed, note }, ...prev.logs].slice(0, 30);
      const status: KpiStatus = passed || prev.status === 'passed' ? 'passed' : 'trying';
      return { ...s, kpi: { ...s.kpi, [lesson]: { status, logs } } };
    });
  }, []);
  const toggleDrill = useCallback((lesson: number, index: number) => {
    setState((s) => {
      const k = `${lesson}-${index}`;
      return { ...s, drills: { ...s.drills, [k]: !s.drills[k] } };
    });
  }, []);
  const resetDrills = useCallback((lesson: number) => {
    setState((s) => ({ ...s, drills: Object.fromEntries(Object.entries(s.drills).filter(([k]) => !k.startsWith(`${lesson}-`))) }));
  }, []);
  const markWatched = useCallback((url: string, value = true) => {
    setState((s) => (s.watched[url] === value ? s : { ...s, watched: { ...s.watched, [url]: value } }));
  }, []);
  const reset = useCallback(() => setState(empty), []);

  const value = useMemo<Ctx>(() => {
    const lessonProgress = (id: number) => {
      const l = lessons.find((x) => x.id === id);
      if (!l) return 0;
      return l.pages.filter((_, i) => state.done[pageKey(id, i)]).length / l.pages.length;
    };
    const doneCount = Object.values(state.done).filter(Boolean).length;
    return {
      ...state,
      ready,
      toggleDone,
      setNotes,
      setLast,
      saveQuiz,
      addKpiLog,
      toggleDrill,
      resetDrills,
      markWatched,
      reset,
      lessonProgress,
      totalProgress: doneCount / totalPages,
    };
  }, [state, ready, toggleDone, setNotes, setLast, saveQuiz, addKpiLog, toggleDrill, resetDrills, markWatched, reset]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
