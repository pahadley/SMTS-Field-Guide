import { z } from "zod";

const optionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  isCorrect: z.boolean(),
  rationale: z.string().min(1),
});

const questionSchema = z.object({
  id: z.string().min(1),
  elo: z.string().min(1),
  stem: z.string().min(1),
  options: z.array(optionSchema).length(4),
  citation: z.string().min(1),
});

const moduleSchema = z.object({
  moduleId: z.string().regex(/^CMC-M\d{2}$/u),
  moduleNumber: z.number().int().min(1).max(24),
  block: z.string().min(1),
  title: z.string().min(1),
  sourceVersion: z.string().min(1),
  learningObjectives: z.array(z.string().min(1)),
  keyConcepts: z.array(z.object({ topic: z.string().min(1), points: z.array(z.string().min(1)) })),
  questions: z.array(questionSchema),
});

export type CmcOption = z.infer<typeof optionSchema>;
export type CmcQuestion = z.infer<typeof questionSchema>;
export type CmcModule = z.infer<typeof moduleSchema>;

export interface CmcBlock {
  readonly id: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly start: number;
  readonly end: number;
}

export interface CmcModuleSlot {
  readonly moduleNumber: number;
  readonly title: string;
  readonly block: CmcBlock;
  readonly module: CmcModule | null;
}

export const cmcBlocks: ReadonlyArray<CmcBlock> = [
  { id: "foundations", title: "Block 1: Foundations & Phases", shortTitle: "Foundations & Phases", start: 1, end: 4 },
  { id: "march", title: "Block 2: MARCH Assessment & Life Threats", shortTitle: "MARCH & Life Threats", start: 5, end: 12 },
  { id: "paws", title: "Block 3: PAWS & Secondary Trauma", shortTitle: "PAWS & Secondary Trauma", start: 13, end: 19 },
  { id: "evac", title: "Block 4: Monitoring, Comms & Evac", shortTitle: "Monitoring, Comms & Evac", start: 20, end: 24 },
];

const moduleTitles: ReadonlyArray<string> = [
  "Principles and Application of TCCC",
  "Medical Equipment",
  "Care Under Fire",
  "Principles and Application of Tactical Field Care",
  "Tactical Trauma Assessment",
  "Massive Hemorrhage Control",
  "Airway Management",
  "Respiration Assessment and Management",
  "Circulation/Hemorrhage Control",
  "Shock Recognition and Management",
  "Hemorrhagic Shock Fluid Resuscitation",
  "Hypothermia Prevention",
  "Head Injuries",
  "Eye Injuries",
  "Pain Medications (Analgesia)",
  "Antibiotic Administration",
  "Wound Management",
  "Burns",
  "Fractures",
  "Casualty Monitoring",
  "Communication",
  "Cardiopulmonary Resuscitation",
  "Documentation",
  "Preparation for Evacuation",
];

const discovered = import.meta.glob("./*.json", { eager: true, import: "default" });

function validateModules(modules: ReadonlyArray<CmcModule>): ReadonlyArray<CmcModule> {
  const numbers = modules.map((module) => module.moduleNumber);
  if (new Set(numbers).size !== numbers.length) {
    throw new Error("CMC module numbers must be unique.");
  }
  for (const module of modules) {
    const expectedId = `CMC-M${String(module.moduleNumber).padStart(2, "0")}`;
    const block = cmcBlocks.find((item) => module.moduleNumber >= item.start && module.moduleNumber <= item.end);
    if (module.moduleId !== expectedId || module.block !== block?.title) {
      throw new Error(`${module.moduleId} does not match its module number or clinical block.`);
    }
    for (const question of module.questions) {
      if (question.options.filter((option) => option.isCorrect).length !== 1) {
        throw new Error(`${question.id} must have exactly one correct answer.`);
      }
    }
  }
  return modules.toSorted((left, right) => left.moduleNumber - right.moduleNumber);
}

export const cmcModules: ReadonlyArray<CmcModule> = validateModules(z.array(moduleSchema).parse(Object.values(discovered)));

export const cmcModuleSlots: ReadonlyArray<CmcModuleSlot> = moduleTitles.map((title, index) => {
  const moduleNumber = index + 1;
  const block = cmcBlocks.find((item) => moduleNumber >= item.start && moduleNumber <= item.end);
  if (block === undefined) {
    throw new Error(`No CMC block configured for module ${String(moduleNumber)}.`);
  }
  return { moduleNumber, title, block, module: cmcModules.find((module) => module.moduleNumber === moduleNumber) ?? null };
});

export function getCmcModule(moduleNumber: number): CmcModule | null {
  return cmcModules.find((module) => module.moduleNumber === moduleNumber) ?? null;
}

export function getCmcSlot(moduleNumber: number): CmcModuleSlot | null {
  return cmcModuleSlots.find((slot) => slot.moduleNumber === moduleNumber) ?? null;
}

export function allCmcQuestions(): ReadonlyArray<CmcQuestion> {
  return cmcModules.flatMap((module) => module.questions);
}
