import { z } from "zod";
import type { CmcModule } from "@/data/cmc";

const attemptSchema = z.object({
  score: z.number().int().nonnegative(),
  total: z.number().int().positive(),
  completedAt: z.string(),
});

const moduleProgressSchema = z.object({
  answers: z.record(z.string(), z.string()),
  attempts: z.array(attemptSchema),
});

const progressSchema = z.object({
  version: z.literal(1),
  modules: z.record(z.string(), moduleProgressSchema),
  bookmarks: z.array(z.number().int().min(1).max(24)),
  exams: z.array(attemptSchema),
});

export type CmcAttempt = z.infer<typeof attemptSchema>;
export type CmcProgress = z.infer<typeof progressSchema>;
export const cmcProgressStorageKey = "smts-cmc-progress-v1";

export function emptyCmcProgress(): CmcProgress {
  return { version: 1, modules: {}, bookmarks: [], exams: [] };
}

export function parseCmcProgress(raw: string | null): CmcProgress {
  if (raw === null) {
    return emptyCmcProgress();
  }
  try {
    const parsed = progressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyCmcProgress();
  } catch {
    return emptyCmcProgress();
  }
}

export function recordCmcAnswer(progress: CmcProgress, moduleNumber: number, questionId: string, optionId: string): CmcProgress {
  const key = String(moduleNumber);
  const current = progress.modules[key] ?? { answers: {}, attempts: [] };
  return {
    ...progress,
    modules: {
      ...progress.modules,
      [key]: { ...current, answers: { ...current.answers, [questionId]: optionId } },
    },
  };
}

export function recordCmcAttempt(progress: CmcProgress, moduleNumber: number, attempt: CmcAttempt): CmcProgress {
  const key = String(moduleNumber);
  const current = progress.modules[key] ?? { answers: {}, attempts: [] };
  return {
    ...progress,
    modules: {
      ...progress.modules,
      [key]: { ...current, attempts: [...current.attempts, attempt] },
    },
  };
}

export function recordCmcExam(progress: CmcProgress, attempt: CmcAttempt): CmcProgress {
  return { ...progress, exams: [...progress.exams, attempt] };
}

export function toggleCmcBookmark(progress: CmcProgress, moduleNumber: number): CmcProgress {
  const saved = progress.bookmarks.includes(moduleNumber);
  return {
    ...progress,
    bookmarks: saved
      ? progress.bookmarks.filter((number) => number !== moduleNumber)
      : [...progress.bookmarks, moduleNumber].toSorted((left, right) => left - right),
  };
}

export function cmcAnsweredCount(progress: CmcProgress, module: CmcModule): number {
  const answers = progress.modules[String(module.moduleNumber)]?.answers ?? {};
  return module.questions.filter((question) => answers[question.id] !== undefined).length;
}

export function cmcBestAttempt(progress: CmcProgress, moduleNumber: number): CmcAttempt | null {
  const attempts = progress.modules[String(moduleNumber)]?.attempts ?? [];
  return attempts.reduce<CmcAttempt | null>((best, attempt) => {
    if (best === null || attempt.score / attempt.total > best.score / best.total) {
      return attempt;
    }
    return best;
  }, null);
}
