import { describe, expect, it } from "vitest";
import { scenarioQuestions } from "@/data/quizzes";
import { getSkillCard } from "@/data/skills";
import { sources } from "@/lib/sources";
import { answerScenario, emptyTraining, newScenarioRun, restoreScenarioRun, scenarioRunKey } from "@/lib/scenario-progress";
import { emptyProgress, parseProgress } from "@/lib/study-progress";
import { quizTopics } from "@/lib/quiz-topics";

describe("Source-derived scenario bank", () => {
  it("has exactly one scenario for every guideline section and Skill Card", () => {
    const topics = [...quizTopics("tccc"), ...quizTopics("pcc")];
    expect(topics).toHaveLength(88);
    expect(scenarioQuestions).toHaveLength(88);
    for (const topic of topics) { expect(topic.count).toBe(1); }
  });
  it("has four unique choices and a valid answer for every scenario", () => {
    expect(new Set(scenarioQuestions.map((q) => q.id)).size).toBe(scenarioQuestions.length);
    for (const question of scenarioQuestions) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options.map((option) => option.text)).size).toBe(4);
      expect(question.options[question.answer]).toBeDefined();
    }
  });
  it("gives every Skill Card question clinical context and asks for the next action", () => {
    const skillQuestions = scenarioQuestions.filter((question) => question.topicId.startsWith("skill:"));
    expect(skillQuestions).toHaveLength(48);
    for (const question of skillQuestions) {
      expect(question.prompt).toBe("What should you do next?");
      expect(question.scenario.length).toBeGreaterThan(150);
      expect(question.scenario).not.toContain("reached step");
      expect(question.options[question.answer]?.when.startsWith("Now. ")).toBe(true);
      expect(question.explanation).toContain("next step");
    }
  });
  it("explains every distractor with its appeal and its flaw in two to three sentences", () => {
    for (const question of scenarioQuestions) {
      question.options.forEach((option, index) => {
        const sentences = option.rationale.split(/[.!?](?:\s|$)/u).filter((part) => part.trim().length > 0).length;
        expect(sentences).toBeGreaterThanOrEqual(2);
        expect(sentences).toBeLessThanOrEqual(3);
        if (index !== question.answer) {
          expect(option.appeal?.length ?? 0).toBeGreaterThan(20);
          expect(option.flaw?.length ?? 0).toBeGreaterThan(20);
          expect(option.rationale).not.toContain("context differs");
        }
      });
    }
  });
  it("grounds every intervention rationale in the actual source catalog", () => {
    for (const question of scenarioQuestions) {
      for (const option of question.options) {
        const citation = option.citation;
        expect(citation.source).toBe(question.source);
        const card = citation.skillId === undefined ? undefined : getSkillCard(citation.skillId);
        const original = card === undefined ? sources[citation.source].protocols.map((protocol) => protocol.body).join("\n") : card.steps.map((step) => step.instruction).join("\n");
        expect(original).toContain(citation.quote);
      }
    }
  });
  it("only teaches high-and-tight CUF placement when the bleeding site is not readily apparent", () => {
    const question = scenarioQuestions.find((q) => q.id === "tccc-section-care-under-fire-1");
    expect(question?.scenario).toContain("exact bleeding site is not readily apparent");
    expect(question?.options[question.answer]?.citation.quote).toContain("If the site of the life-threatening bleeding is not readily apparent");
  });
});

describe("Scenario progress and missed review", () => {
  it("keeps a missed question in the frozen review until the next session and clears its missed status after correction", () => {
    const question = scenarioQuestions[0];
    if (question === undefined) { throw new Error("Missing scenario fixture"); }
    const training = emptyTraining();
    const key = scenarioRunKey("tccc", "all", false);
    const run = newScenarioRun([question], training, false);
    const wrong = (question.answer + 1) % 4;
    const missed = answerScenario(training, key, run, question, wrong);
    expect(missed.attempts[question.id]?.correct).toBe(false);
    const review = newScenarioRun([question], missed, true);
    expect(review.ids).toEqual([question.id]);
    const reviewKey = scenarioRunKey("tccc", "all", true);
    const corrected = answerScenario(missed, reviewKey, review, question, question.answer);
    expect(corrected.runs[reviewKey]?.ids).toEqual([question.id]);
    expect(newScenarioRun([question], corrected, true).ids).toEqual([]);
    expect(corrected.attempts[question.id]?.count).toBe(2);
  });
  it("does not accept a second answer or invalid choice in a session", () => {
    const question = scenarioQuestions[0];
    if (question === undefined) { throw new Error("Missing scenario fixture"); }
    const training = emptyTraining();
    const run = newScenarioRun([question], training, false);
    expect(answerScenario(training, "test", run, question, 4)).toBe(training);
    const first = answerScenario(training, "test", run, question, question.answer);
    const savedRun = first.runs["test"];
    if (savedRun === undefined) { throw new Error("Missing saved run"); }
    expect(answerScenario(first, "test", savedRun, question, (question.answer + 1) % 4)).toBe(first);
  });
  it("drops retired duplicate questions from a saved session without losing its current question", () => {
    const question = scenarioQuestions[0];
    if (question === undefined) { throw new Error("Missing scenario fixture"); }
    const training = emptyTraining();
    const restored = restoreScenarioRun([question], training, false, { ids: ["retired-question", question.id], index: 1, answers: { "retired-question": 2 } });
    expect(restored.ids).toEqual([question.id]);
    expect(restored.index).toBe(0);
    expect(restored.answers["retired-question"]).toBe(2);
  });
  it("restores scenario answers without changing settled old scores", () => {
    const progress = emptyProgress();
    progress.tccc.results.push({ mode: "quiz", score: 4, total: 6, completedAt: "2026-12-09" });
    const question = scenarioQuestions[0];
    if (question === undefined) { throw new Error("Missing scenario fixture"); }
    const training = answerScenario(progress.training, "test", newScenarioRun([question], progress.training, false), question, question.answer);
    const restored = parseProgress(JSON.stringify({ ...progress, training }));
    expect(restored.training.attempts[question.id]?.correct).toBe(true);
    expect(restored.tccc.results).toEqual(progress.tccc.results);
  });
  it("adds scenario defaults when loading existing version-two progress", () => {
    const { training, ...previous } = emptyProgress();
    expect(parseProgress(JSON.stringify(previous)).training).toEqual(training);
  });
});