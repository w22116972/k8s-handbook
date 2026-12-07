// Learning progress stored only in the browser (LocalStorage). No sync, no backend.
// Key layout is versioned; question IDs are stable and must never be reused.

export type QuestionFlag = 'understood' | 'review' | 'bookmark';

export interface ProgressState {
  chapters: Record<string, boolean>;
  questions: Record<string, Partial<Record<QuestionFlag, boolean>>>;
}

const KEY = 'k8sh:v1';
export const CHANGE_EVENT = 'k8sh:change';

function empty(): ProgressState {
  return { chapters: {}, questions: {} };
}

export function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return { chapters: parsed.chapters ?? {}, questions: parsed.questions ?? {} };
  } catch {
    return empty();
  }
}

function save(state: ProgressState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable (private mode / quota). Progress is best-effort.
  }
  document.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export function getFlag(state: ProgressState, id: string, flag: QuestionFlag): boolean {
  return state.questions[id]?.[flag] === true;
}

export function toggleFlag(id: string, flag: QuestionFlag): boolean {
  const state = load();
  const entry = { ...(state.questions[id] ?? {}) };
  const next = !entry[flag];
  if (next) entry[flag] = true;
  else delete entry[flag];
  // "understood" and "review" are mutually exclusive states.
  if (next && flag === 'understood') delete entry.review;
  if (next && flag === 'review') delete entry.understood;
  if (Object.keys(entry).length === 0) delete state.questions[id];
  else state.questions[id] = entry;
  save(state);
  return next;
}

export function isChapterDone(state: ProgressState, slug: string): boolean {
  return state.chapters[slug] === true;
}

export function setChapterDone(slug: string, done: boolean): void {
  const state = load();
  if (done) state.chapters[slug] = true;
  else delete state.chapters[slug];
  save(state);
}

export function resetAll(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  document.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export function onChange(fn: () => void): void {
  document.addEventListener(CHANGE_EVENT, fn);
  // Keep multiple open tabs in sync.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) fn();
  });
}
