import { describe, expect, it } from "vitest";
import { filterSkillCards, getSkillCard, skillCards } from "@/data/skills";

describe("Skill cards", () => {
  it("loads SC-01 with all ten source steps in card order", () => {
    const card = getSkillCard("tccc-cmc-sc-01");
    expect(card?.steps.map((step) => step.step)).toEqual(["01", "02", "03", "04a", "04b", "05", "06", "07", "08", "09"]);
    expect(card?.steps.find((step) => step.step === "08")?.warning).toContain("Tactical Field Care");
  });
  it("filters by MARCH category and search text", () => {
    expect(filterSkillCards("M", "")).toHaveLength(skillCards.length);
    expect(filterSkillCards("A", "")).toHaveLength(0);
    expect(filterSkillCards("all", "windlass clip").map((card) => card.skillId)).toEqual(["TCCC-CMC-SC-01"]);
  });
});
