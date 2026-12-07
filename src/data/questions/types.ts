export type Level = 'foundation' | 'intermediate' | 'advanced';

export interface QuestionDef {
  /** Stable ID `<prefix>-<nnn>`. Never renumber or reuse — LocalStorage progress is keyed by it. */
  id: string;
  level: Level;
  /** Interview question in English. */
  q: string;
}

export interface QuestionMeta extends QuestionDef {
  /** Chapter content slug, e.g. `chapters/02-api-server`. */
  chapter: string;
}

export interface QuestionModule {
  chapter: string;
  default: QuestionDef[];
}
