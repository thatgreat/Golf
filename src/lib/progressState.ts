// Dữ liệu tiến độ và cách gộp hai bản (test: npm run test:auth).
export type Notes = { result: string; review: string };
export type KpiStatus = 'none' | 'trying' | 'passed';
export type KpiLog = { date: string; passed: boolean; note: string };

export type ProgressState = {
  done: Record<string, boolean>;
  notes: Record<number, Notes>;
  last?: { lesson: number; page: number };
  quiz: Record<number, { best: number; total: number; date: string }>;
  kpi: Record<number, { status: KpiStatus; logs: KpiLog[] }>;
  drills: Record<string, boolean>; // "lesson-index"
  watched: Record<string, boolean>; // url
};
export const emptyProgress: ProgressState = { done: {}, notes: {}, quiz: {}, kpi: {}, drills: {}, watched: {} };

const RANK: KpiStatus[] = ['none', 'trying', 'passed'];
const either = (a: Record<string, boolean>, b: Record<string, boolean>) => {
  const out = { ...b };
  for (const k in a) out[k] = a[k] || !!b[k];
  return out;
};

/** Gộp bản trên máy với bản trên tài khoản mà không làm mất kết quả nào; ghi chú ưu tiên bản trên máy */
export function mergeProgress(local: ProgressState, remote: ProgressState): ProgressState {
  const quiz = { ...remote.quiz };
  for (const k in local.quiz) if (!quiz[k] || local.quiz[k].best > quiz[k].best) quiz[k] = local.quiz[k];

  const notes = { ...remote.notes };
  for (const k in local.notes) notes[k] = { result: local.notes[k].result || notes[k]?.result || '', review: local.notes[k].review || notes[k]?.review || '' };

  const kpi = { ...remote.kpi };
  for (const k in local.kpi) {
    const a = local.kpi[k];
    const b = kpi[k] ?? { status: 'none' as KpiStatus, logs: [] };
    const logs = [...new Map([...b.logs, ...a.logs].map((l) => [l.date, l])).values()].sort((x, y) => y.date.localeCompare(x.date)).slice(0, 30);
    kpi[k] = { status: RANK.indexOf(a.status) >= RANK.indexOf(b.status) ? a.status : b.status, logs };
  }
  return { done: either(local.done, remote.done), drills: either(local.drills, remote.drills), watched: either(local.watched, remote.watched), quiz, notes, kpi, last: local.last ?? remote.last };
}
