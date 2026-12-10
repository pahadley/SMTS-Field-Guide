import { z } from "zod";
import { emptyTraining, trainingSchema } from "./scenario-progress";

const sessionSchema = z.object({
  index: z.number().int().nonnegative(),
  selected: z.number().int().nonnegative().nullable(),
  score: z.number().int().nonnegative(),
  revealed: z.boolean(),
});
const resultSchema = z.object({ mode: z.enum(["quiz", "cards"]), score: z.number().int().nonnegative(), total: z.number().int().positive(), completedAt: z.string() });
const workspaceSchema = z.object({
  mode: z.enum(["quiz", "cards"]),
  quiz: sessionSchema,
  cards: sessionSchema,
  results: z.array(resultSchema),
  phase: z.string(),
  protocolId: z.string(),
});
const sourceIdSchema = z.enum(["tccc", "pcc"]);
const progressSchema = z.object({
  version: z.literal(2),
  source: sourceIdSchema,
  tccc: workspaceSchema,
  pcc: workspaceSchema,
  checklists: z.record(z.string(), z.array(z.number().int().nonnegative())),
  training: trainingSchema.default(emptyTraining),
});
const legacySchema = workspaceSchema.extend({
  version: z.literal(1),
  phase: z.enum(["fire", "field", "evac"]),
  checklists: z.record(z.string(), z.array(z.number().int().nonnegative())),
});

export type StudyProgress = z.infer<typeof progressSchema>;
export type StudyWorkspace = z.infer<typeof workspaceSchema>;
export type StudySession = z.infer<typeof sessionSchema>;
export type ProgressSourceId = z.infer<typeof sourceIdSchema>;
export const progressStorageKey = "smts-study-progress-v1";

export function emptySession(): StudySession {
  return { index: 0, selected: null, score: 0, revealed: false };
}

function emptyWorkspace(phase: string, protocolId: string): StudyWorkspace {
  return { mode: "quiz", quiz: emptySession(), cards: emptySession(), results: [], phase, protocolId };
}

export function emptyProgress(): StudyProgress {
  return {
    version: 2,
    source: "tccc",
    tccc: emptyWorkspace("fire", "care-under-fire"),
    pcc: emptyWorkspace("foundations", "pcc-background"),
    checklists: {},
    training: emptyTraining(),
  };
}

export function parseProgress(raw: string | null): StudyProgress {
  if (raw === null) { return emptyProgress(); }
  try {
    const json: unknown = JSON.parse(raw);
    const parsed = progressSchema.safeParse(json);
    if (parsed.success) { return parsed.data; }
    const legacy = legacySchema.safeParse(json);
    if (!legacy.success) { return emptyProgress(); }
    const { mode, quiz, cards, results, phase, protocolId, checklists } = legacy.data;
    return { ...emptyProgress(), tccc: { mode, quiz, cards, results, phase, protocolId }, checklists };
  } catch {
    return emptyProgress();
  }
}

export function withWorkspace(progress: StudyProgress, workspace: StudyWorkspace): StudyProgress {
  return { ...progress, [progress.source]: workspace };
}

export function advanceSession(workspace: StudyWorkspace, score: number, total: number, completedAt: string): StudyWorkspace {
  const session = workspace[workspace.mode];
  if (session.index >= total) { return workspace; }
  const next = { ...session, index: session.index + 1, score, selected: null, revealed: false };
  const results = next.index === total
    ? [...workspace.results, { mode: workspace.mode, score, total, completedAt }]
    : workspace.results;
  return { ...workspace, [workspace.mode]: next, results };
}
