import { z } from "zod";
import type { ScenarioQuestion } from "@/data/quizzes";

const runSchema = z.object({
  ids: z.array(z.string()),
  index: z.number().int().nonnegative(),
  answers: z.record(z.string(), z.number().int().min(0).max(3)),
});
export const trainingSchema = z.object({
  topics: z.object({ tccc: z.string(), pcc: z.string() }),
  missedOnly: z.boolean(),
  attempts: z.record(z.string(), z.object({ answer: z.number().int().min(0).max(3), correct: z.boolean(), count: z.number().int().positive() })),
  runs: z.record(z.string(), runSchema),
});
export type ScenarioProgress = z.infer<typeof trainingSchema>;
export type ScenarioRun = z.infer<typeof runSchema>;

export function emptyTraining(): ScenarioProgress {
  return { topics: { tccc: "all", pcc: "all" }, missedOnly: false, attempts: {}, runs: {} };
}

export function scenarioRunKey(source: string, topic: string, missedOnly: boolean): string {
  return `${source}:${topic}:${missedOnly ? "missed" : "all"}`;
}

export function newScenarioRun(questions: ReadonlyArray<ScenarioQuestion>, training: ScenarioProgress, missedOnly: boolean): ScenarioRun {
  return { ids: questions.flatMap((q) => !missedOnly || training.attempts[q.id]?.correct === false ? [q.id] : []), index: 0, answers: {} };
}

export function restoreScenarioRun(questions: ReadonlyArray<ScenarioQuestion>, training: ScenarioProgress, missedOnly: boolean, stored?: ScenarioRun): ScenarioRun {
  if (stored === undefined) { return newScenarioRun(questions, training, missedOnly); }
  const available = new Set(questions.map((question) => question.id));
  const ids = stored.ids.filter((id) => available.has(id));
  const index = stored.ids.slice(0, stored.index).filter((id) => available.has(id)).length;
  return { ...stored, ids, index: Math.min(index, ids.length) };
}

export function answerScenario(training: ScenarioProgress, key: string, run: ScenarioRun, question: ScenarioQuestion, answer: number): ScenarioProgress {
  if (answer < 0 || answer > 3 || !Number.isInteger(answer) || run.answers[question.id] !== undefined) { return training; }
  const previous = training.attempts[question.id];
  return {
    ...training,
    attempts: { ...training.attempts, [question.id]: { answer, correct: answer === question.answer, count: (previous?.count ?? 0) + 1 } },
    runs: { ...training.runs, [key]: { ...run, answers: { ...run.answers, [question.id]: answer } } },
  };
}