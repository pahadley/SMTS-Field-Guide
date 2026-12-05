import { describe, expect, it } from "vitest";
import { guide, questions, filterProtocols, checklistItems } from "@/lib/guide";

describe("Source-faithful clinical rules", () => {
  it("retains the field-care tourniquet location from the PDF", () => {
    expect(guide.find((item) => item.id === "field-3")?.body).toContain(
      "Apply directly to the skin 2-3 inches above the bleeding site.",
    );
  });
  it("retains the TXA dose and injury time limit from the PDF", () => {
    expect(guide.find((item) => item.id === "field-6")?.body).toContain(
      "Administer 2 gm of tranexamic acid via slow IV or IO push as soon as possible but NOT later than 3 hours after injury.",
    );
  });
  it("retains the moderate/severe TBI oxygen target from the PDF", () => {
    expect(guide.find((item) => item.id === "field-8")?.body).toContain(
      "goal oxygen saturation ≥ 92%",
    );
  });
  it("uses original-source rules for every quiz rationale", () => {
    const fullSource = guide.map((item) => item.body).join("\n");
    for (const question of questions) {
      expect(fullSource).toContain(question.quote);
      expect(question.options[question.answer]).toBeDefined();
    }
  });
  it("filters within the selected phase and finds medication names", () => {
    const results = filterProtocols("field", "tranexamic");
    expect(results.map((item) => item.id)).toEqual(["field-6"]);
    expect(filterProtocols("fire", "tranexamic")).toHaveLength(0);
  });
  it("provides a correct-answer explanation and a distinct rationale for every distractor", () => {
    for (const question of questions) {
      expect(question.explanations).toHaveLength(question.options.length);
      expect(question.explanations[question.answer]?.startsWith("Correct:")).toBe(true);
      question.options.forEach((_option, index) => {
        if (index !== question.answer) {
          expect(question.explanations[index]?.startsWith("Incorrect")).toBe(true);
          expect(question.explanations[index]).not.toBe(question.explanations[question.answer]);
        }
      });
      expect(question.page).toBeGreaterThan(0);
    }
  });
  it("keeps conditional statements intact in walkthroughs", () => {
    const protocol = guide.find((item) => item.id === "care-under-fire");
    expect(protocol).toBeDefined();
    if (protocol === undefined) {
      throw new Error("Missing care under fire protocol");
    }
    expect(checklistItems(protocol)).toContain(
      "7. Airway management is generally best deferred until the Tactical Field Care phase.",
    );
    expect(
      checklistItems(protocol).some(
        (step) => step.includes("if tactically feasible") && step.includes("high and tight"),
      ),
    ).toBe(true);
  });
});
