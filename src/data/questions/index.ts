import type { QuestionMeta, QuestionModule } from './types';

// Every `<chapter>.ts` file in this folder registers the questions of one chapter.
const modules = import.meta.glob<QuestionModule>('./[0-9]*.ts', { eager: true });

export const questions: QuestionMeta[] = Object.keys(modules)
  .sort()
  .flatMap((path) => {
    const mod = modules[path]!;
    return mod.default.map((q) => ({ ...q, chapter: mod.chapter }));
  });

const byId = new Map<string, QuestionMeta>();
for (const q of questions) {
  if (byId.has(q.id)) throw new Error(`Duplicate question id: ${q.id}`);
  if (!/^[a-z]+-\d{3}$/.test(q.id)) throw new Error(`Invalid question id: ${q.id}`);
  byId.set(q.id, q);
}

export function getQuestion(id: string): QuestionMeta {
  const q = byId.get(id);
  if (!q) throw new Error(`Question "${id}" is not registered in src/data/questions/`);
  return q;
}

export const levelLabel: Record<QuestionMeta['level'], string> = {
  foundation: 'Foundation',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};
