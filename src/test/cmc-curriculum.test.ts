import { describe, expect, it } from "vitest";
import { allCmcQuestions, cmcBlocks, cmcModules, cmcModuleSlots, getCmcModule } from "@/data/cmc";
import { correctCmcOption, createCmcAttempt } from "@/lib/cmc-quiz";

describe("CMC curriculum manifest", () => {
  it("shows all 24 modules in their four requested clinical blocks", () => {
    expect(cmcModuleSlots).toHaveLength(24);
    expect(cmcBlocks.map((block) => [block.start, block.end])).toEqual([[1, 4], [5, 12], [13, 19], [20, 24]]);
    expect(cmcModules.map((module) => module.moduleNumber)).toEqual([1]);
    expect(cmcModuleSlots[1]?.module).toBeNull();
    expect(cmcModuleSlots[23]?.title).toBe("Preparation for Evacuation");
  });

  it("loads Module 1 with source citations and four individually explained options per question", () => {
    const module = getCmcModule(1);
    expect(module?.title).toBe("Principles and Application of TCCC");
    expect(module?.questions).toHaveLength(6);
    expect(allCmcQuestions()).toHaveLength(6);
    for (const question of module?.questions ?? []) {
      expect(question.options).toHaveLength(4);
      expect(question.options.filter((option) => option.isCorrect)).toHaveLength(1);
      expect(question.citation).toContain("TCCC-CMC Module 01");
      for (const option of question.options) {
        expect(option.rationale.length).toBeGreaterThan(40);
        if (!option.isCorrect) {
          expect(option.rationale).toContain("When this WOULD be correct:");
        }
      }
    }
  });

  it("randomizes option order without changing which option is correct", () => {
    const module = getCmcModule(1);
    const question = module?.questions[0];
    if (question === undefined) {
      throw new Error("Module 1 question missing");
    }
    const attempt = createCmcAttempt([question], false, () => 0);
    const randomized = attempt[0];
    if (randomized === undefined) {
      throw new Error("Attempt question missing");
    }
    expect(randomized.options.map((option) => option.id)).not.toEqual(question.options.map((option) => option.id));
    expect(randomized.options.map((option) => option.id).toSorted()).toEqual(question.options.map((option) => option.id).toSorted());
    expect(correctCmcOption(randomized).id).toBe(correctCmcOption(question).id);
  });
});
