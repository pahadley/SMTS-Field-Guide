import { describe, expect, it } from "vitest";
import { filterSkillCards, getSkillCard, skillCards } from "@/data/skills";

describe("Skill cards", () => {
  it("loads SC-01 with all ten source steps in card order", () => {
    const card = getSkillCard("tccc-cmc-sc-01");
    expect(card?.steps.map((step) => step.step)).toEqual(["01", "02", "03", "04a", "04b", "05", "06", "07", "08", "09"]);
    expect(card?.steps.find((step) => step.step === "08")?.warning).toContain("Tactical Field Care");
  });
  it("loads all cards with their original branch steps and source pages", () => {
    expect(skillCards.map((card) => card.skillId)).toEqual(["TCCC-CMC-M18-13", "TCCC-CMC-M18-19", "TCCC-CMC-SC-01", "TCCC-CMC-SC-04", "TCCC-CMC-SC-10", "TCCC-CMC-SC-11", "TCCC-CMC-SC-12", "TCCC-CMC-SC-13", "TCCC-CMC-SC-14", "TCCC-CMC-SC-15", "TCCC-CMC-SC-15-CCP", "TCCC-CMC-SC-26", "TCCC-CMC-SC-26-PAIN", "TCCC-CMC-SC-27", "TCCC-CMC-SC-27-HT", "TCCC-CMC-SC-27-RESUS", "TCCC-CMC-SC-28", "TCCC-CMC-SC-28-ABX", "TCCC-CMC-SC-28-TTA", "TCCC-CMC-SC-29", "TCCC-CMC-SC-30", "TCCC-CMC-SC-31", "TCCC-CMC-SC-31-REC", "TCCC-CMC-SC-37", "TCCC-CMC-SC-38", "TCCC-CMC-SC-38-TQC", "TCCC-CMC-SC-40", "TCCC-CMC-SC-41", "TCCC-CMC-SC-42", "TCCC-CMC-SC-42-ELDON", "TCCC-CMC-SC-44", "TCCC-CMC-SC-45", "TCCC-CMC-SC-48", "TCCC-CMC-SC-49", "TCCC-CMC-SC-50", "TCCC-CMC-SC-52", "TCCC-CMC-SC-53", "TCCC-CMC-SC-54", "TCCC-CMC-SC-56", "TCCC-CMC-SC-56-CAROTID", "TCCC-CMC-SC-57", "TCCC-CMC-SC-58", "TCCC-CMC-SC-59", "TCCC-CMC-SC-60", "TCCC-CMC-SC-61", "TCCC-CMC-SC-66", "TCCC-CMC-SC-66-CRIC", "TCCC-CMC-SC-67"]);
    expect(getSkillCard("TCCC-CMC-SC-12")?.steps.map((step) => step.step)).toContain("09b");
    expect(getSkillCard("TCCC-CMC-SC-13")?.sourcePages).toHaveLength(2);
  });
  it("loads the five latest cards with their step pictures and branches", () => {
    expect(getSkillCard("TCCC-CMC-SC-29")?.steps.every((step) => step.image !== undefined)).toBe(true);
    expect(getSkillCard("TCCC-CMC-SC-27")?.steps.map((step) => step.step)).toEqual(["01", "02", "03", "04", "05", "06", "07a", "07b", "08", "09", "10", "11", "12", "13", "14"]);
    expect(getSkillCard("TCCC-CMC-SC-10")?.steps.map((step) => step.step)).toContain("08b");
    expect(getSkillCard("TCCC-CMC-SC-15")?.steps).toHaveLength(12);
    expect(getSkillCard("TCCC-CMC-SC-42")?.steps).toHaveLength(13);
  });
  it("loads the airway, blood typing, burn and CCP additions", () => {
    expect(getSkillCard("TCCC-CMC-SC-27-HT")?.steps.every((step) => step.image !== undefined)).toBe(true);
    expect(getSkillCard("TCCC-CMC-SC-61")?.steps.every((step) => step.image !== undefined)).toBe(true);
    expect(getSkillCard("TCCC-CMC-SC-42-ELDON")?.steps).toHaveLength(16);
    expect(getSkillCard("TCCC-CMC-SC-52")?.steps).toHaveLength(12);
    expect(getSkillCard("TCCC-CMC-SC-15-CCP")?.sourcePages).toHaveLength(3);
    expect(getSkillCard("TCCC-CMC-M18-19")?.steps).toHaveLength(5);
    expect(getSkillCard("TCCC-CMC-SC-48")?.steps).toHaveLength(13);
    expect(getSkillCard("TCCC-CMC-SC-48")?.sourcePages).toHaveLength(2);
    expect(getSkillCard("TCCC-CMC-SC-38")?.steps.map((step) => step.step).at(-1)).toBe("10");
    expect(getSkillCard("TCCC-CMC-SC-26-PAIN")?.steps.map((step) => step.title)).toEqual(["Acetaminophen", "Meloxicam", "Suzetrigine", "Ketamine", "Esketamine", "Ondansetron"]);
  });
  it("filters by MARCH category and search text", () => {
    expect(filterSkillCards("M", "")).toHaveLength(10);
    expect(filterSkillCards("A", "").map((card) => card.skillId)).toEqual(["TCCC-CMC-SC-27-HT", "TCCC-CMC-SC-28", "TCCC-CMC-SC-29", "TCCC-CMC-SC-31-REC", "TCCC-CMC-SC-61", "TCCC-CMC-SC-66-CRIC", "TCCC-CMC-SC-67"]);
    expect(filterSkillCards("all", "windlass clip").map((card) => card.skillId)).toEqual(["TCCC-CMC-SC-01", "TCCC-CMC-SC-04"]);
  });
});
