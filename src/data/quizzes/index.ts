import { z } from "zod";

const citationSchema = z.object({
  source: z.enum(["tccc", "pcc"]),
  document: z.string().min(1),
  section: z.string().min(1),
  pages: z.array(z.number().int().positive()).min(1),
  quote: z.string().min(1),
  skillId: z.string().optional(),
});
const optionSchema = z.object({
  text: z.string().min(1),
  what: z.string().min(1),
  when: z.string().min(1),
  appeal: z.string().min(1).optional(),
  flaw: z.string().min(1).optional(),
  rationale: z.string().min(1),
  citation: citationSchema,
});
const questionSchema = z.object({
  id: z.string().min(1),
  source: z.enum(["tccc", "pcc"]),
  topicId: z.string().min(1),
  scenario: z.string().min(1),
  prompt: z.string().min(1),
  options: z.array(optionSchema).length(4),
  answer: z.number().int().min(0).max(3),
  explanation: z.string().min(1),
});

export type ScenarioQuestion = z.infer<typeof questionSchema>;
export type QuizCitation = z.infer<typeof citationSchema>;
export type ScenarioOption = z.infer<typeof optionSchema>;

// Each file is a source-reviewed array; no network or content generation at runtime.
const files = import.meta.glob("./*.json", { eager: true, import: "default" });
export const scenarioQuestions: ReadonlyArray<ScenarioQuestion> = Object.keys(files).toSorted()
  .flatMap((path) => z.array(questionSchema).parse(files[path]));