import { z } from "zod";

export const marchFilters = [
  { id: "M", label: "Massive Hemorrhage" },
  { id: "A", label: "Airway" },
  { id: "R", label: "Respiration" },
  { id: "C", label: "Circulation" },
  { id: "H", label: "Hypothermia/Head" },
  { id: "P", label: "Pain" },
  { id: "Ab", label: "Antibiotics" },
  { id: "W", label: "Wounds" },
  { id: "S", label: "Splinting" },
  { id: "E", label: "Evacuation & Documentation" },
] as const;

const stepSchema = z.object({
  step: z.union([z.string(), z.number()]),
  title: z.string(),
  image: z.string().optional(),
  instruction: z.string(),
  warning: z.string().optional(),
});

const skillSchema = z.object({
  skillId: z.string(),
  marchCategory: z.string(),
  marchLabel: z.string(),
  title: z.string(),
  indication: z.string(),
  equipment: z.array(z.string()),
  sourceImage: z.string().optional(),
  sourcePages: z.array(z.string()).optional(),
  steps: z.array(stepSchema).min(1),
  citation: z.string(),
});

export type SkillCard = z.infer<typeof skillSchema>;
export type SkillStep = z.infer<typeof stepSchema>;

// Drop new card files (each a JSON array of cards) into this folder; no UI changes needed.
const files = import.meta.glob("./*.json", { eager: true, import: "default" });

export const skillCards: ReadonlyArray<SkillCard> = Object.keys(files)
  .toSorted()
  .flatMap((path) => z.array(skillSchema).parse(files[path]))
  .toSorted((a, b) => a.skillId.localeCompare(b.skillId));

export function getSkillCard(skillId: string): SkillCard | undefined {
  return skillCards.find((card) => card.skillId.toLowerCase() === skillId.toLowerCase());
}

export function filterSkillCards(category: string, search: string): ReadonlyArray<SkillCard> {
  const term = search.trim().toLowerCase();
  return skillCards.filter((card) => {
    const inCategory = category === "all" || card.marchCategory === category;
    const text = [card.title, card.indication, card.marchLabel, card.skillId, ...card.equipment, ...card.steps.map((s) => `${s.title} ${s.instruction} ${s.warning ?? ""}`)].join(" ").toLowerCase();
    return inCategory && (term.length === 0 || text.includes(term));
  });
}
