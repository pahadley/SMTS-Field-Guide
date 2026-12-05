import { z } from "zod";

const sessionSchema = z.object({
  index: z.number().int().nonnegative(),
  selected: z.number().int().nonnegative().nullable(),
  score: z.number().int().nonnegative(),
  revealed: z.boolean(),
});
const progressSchema = z.object({
  version: z.literal(1),
  mode: z.enum(["quiz", "cards"]),
  quiz: sessionSchema,
  cards: sessionSchema,
  results: z.array(z.object({ mode: z.enum(["quiz", "cards"]), score: z.number().int().nonnegative(), total: z.number().int().positive(), completedAt: z.string() })),
  phase: z.enum(["fire", "field", "evac"]),
  protocolId: z.string(),
  checklists: z.record(z.string(), z.array(z.number().int().nonnegative())),
});

export type StudyProgress = z.infer<typeof progressSchema>;
export type StudySession = z.infer<typeof sessionSchema>;
export const progressStorageKey = "smts-study-progress-v1";

export function emptySession(): StudySession {
  return { index: 0, selected: null, score: 0, revealed: false };
}

export function emptyProgress(): StudyProgress {
  return { version: 1, mode: "quiz", quiz: emptySession(), cards: emptySession(), results: [], phase: "fire", protocolId: "care-under-fire", checklists: {} };
}

export function parseProgress(raw: string | null): StudyProgress {
  if (raw === null) { return emptyProgress(); }
  try {
    const parsed = progressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function advanceSession(progress: StudyProgress, score: number, total: number, completedAt: string): StudyProgress {
  const session = progress[progress.mode];
  if (session.index >= total) { return progress; }
  const next = { ...session, index: session.index + 1, score, selected: null, revealed: false };
  const results = next.index === total
    ? [...progress.results, { mode: progress.mode, score, total, completedAt }]
    : progress.results;
  return { ...progress, [progress.mode]: next, results };
}