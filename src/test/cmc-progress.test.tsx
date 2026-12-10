import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CmcStudyProvider, useCmcStudy } from "@/components/cmc-study-context";
import { getCmcModule } from "@/data/cmc";
import { cmcAnsweredCount, cmcBestAttempt, cmcProgressStorageKey, emptyCmcProgress, parseCmcProgress, recordCmcAnswer, recordCmcAttempt, recordCmcExam, toggleCmcBookmark } from "@/lib/cmc-progress";

beforeEach(() => { localStorage.clear(); });
afterEach(() => { cleanup(); });

describe("On-device CMC progress", () => {
  it("saves answers, completed scores and bookmarks independently of guideline progress", () => {
    const module = getCmcModule(1);
    const question = module?.questions[0];
    if (module === null || question === undefined) {
      throw new Error("Module 1 question missing");
    }
    const answered = recordCmcAnswer(emptyCmcProgress(), 1, question.id, "A");
    const attempted = recordCmcAttempt(answered, 1, { score: 5, total: 6, completedAt: "2026-12-10T00:00:00.000Z" });
    const examined = recordCmcExam(attempted, { score: 4, total: 6, completedAt: "2026-12-10T01:00:00.000Z" });
    const saved = parseCmcProgress(JSON.stringify(toggleCmcBookmark(examined, 1)));
    expect(cmcAnsweredCount(saved, module)).toBe(1);
    expect(cmcBestAttempt(saved, 1)?.score).toBe(5);
    expect(saved.exams[0]?.score).toBe(4);
    expect(saved.bookmarks).toEqual([1]);
    expect(localStorage.getItem("smts-study-progress-v1")).toBeNull();
  });

  it("restores a module answer after a new visit", () => {
    const first = renderHook(useCmcStudy, { wrapper: CmcStudyProvider });
    act(() => {
      const current = first.result.current;
      current.saveProgress(recordCmcAnswer(current.progress, 1, "CMC-M01-Q01", "A"));
    });
    expect(localStorage.getItem(cmcProgressStorageKey)).toContain("CMC-M01-Q01");
    first.unmount();
    const returning = renderHook(useCmcStudy, { wrapper: CmcStudyProvider });
    expect(returning.result.current.ready).toBe(true);
    expect(returning.result.current.progress.modules["1"]?.answers["CMC-M01-Q01"]).toBe("A");
  });

  it("rejects malformed saved data", () => {
    expect(parseCmcProgress("not json")).toEqual(emptyCmcProgress());
    expect(parseCmcProgress(JSON.stringify({ version: 2 }))).toEqual(emptyCmcProgress());
  });
});
