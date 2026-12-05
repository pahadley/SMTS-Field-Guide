import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StudyProvider, useStudy } from "@/components/study-context";
import { advanceSession, emptyProgress, emptySession, parseProgress, progressStorageKey } from "@/lib/study-progress";

beforeEach(() => { localStorage.clear(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("On-device learner progress", () => {
  it("restores a saved quiz score and answer after a new visit", () => {
    const first = renderHook(useStudy, { wrapper: StudyProvider });
    act(() => { first.result.current.saveProgress({ ...first.result.current.progress, quiz: { index: 1, selected: 2, score: 1, revealed: false } }); });
    first.unmount();
    const returning = renderHook(useStudy, { wrapper: StudyProvider });
    expect(returning.result.current.progress.quiz).toEqual({ index: 1, selected: 2, score: 1, revealed: false });
    expect(returning.result.current.progressReady).toBe(true);
  });

  it("restores flashcard progress independently of the quiz", () => {
    const first = renderHook(useStudy, { wrapper: StudyProvider });
    act(() => { first.result.current.saveProgress({ ...first.result.current.progress, mode: "cards", cards: { index: 3, selected: null, score: 2, revealed: true } }); });
    first.unmount();
    const returning = renderHook(useStudy, { wrapper: StudyProvider });
    expect(returning.result.current.progress.cards).toEqual({ index: 3, selected: null, score: 2, revealed: true });
    expect(returning.result.current.progress.quiz).toEqual(emptySession());
    expect(returning.result.current.progress.mode).toBe("cards");
  });

  it("restores separate checklist completion for each protocol", () => {
    const first = renderHook(useStudy, { wrapper: StudyProvider });
    act(() => { first.result.current.saveProgress({ ...first.result.current.progress, checklists: { "care-under-fire": [0, 1], airway: [2] } }); });
    first.unmount();
    const returning = renderHook(useStudy, { wrapper: StudyProvider });
    expect(returning.result.current.progress.checklists["care-under-fire"]).toEqual([0, 1]);
    expect(returning.result.current.progress.checklists["airway"]).toEqual([2]);
    act(() => { returning.result.current.saveProgress({ ...returning.result.current.progress, checklists: { ...returning.result.current.progress.checklists, "care-under-fire": [] } }); });
    expect(parseProgress(localStorage.getItem(progressStorageKey)).checklists["airway"]).toEqual([2]);
  });

  it("keeps completed scores after restarting and does not record completion twice", () => {
    const progress = { ...emptyProgress(), quiz: { index: 5, selected: 0, score: 4, revealed: false } };
    const completed = advanceSession(progress, 4, 6, "2026-12-05T02:53:00.000Z");
    expect(completed.results).toEqual([{ mode: "quiz", score: 4, total: 6, completedAt: "2026-12-05T02:53:00.000Z" }]);
    expect(advanceSession(completed, 4, 6, "later").results).toHaveLength(1);
    const restarted = parseProgress(JSON.stringify({ ...completed, quiz: emptySession() }));
    expect(restarted.results[0]?.score).toBe(4);
    expect(restarted.quiz.score).toBe(0);
  });

  it("safely handles malformed and outdated saved data", () => {
    expect(parseProgress("not json")).toEqual(emptyProgress());
    expect(parseProgress(JSON.stringify({ ...emptyProgress(), version: 2 }))).toEqual(emptyProgress());
  });

  it("continues the session when browser storage is blocked", () => {
    const first = renderHook(useStudy, { wrapper: StudyProvider });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage blocked"); });
    act(() => { first.result.current.saveProgress({ ...first.result.current.progress, quiz: { index: 0, selected: 1, score: 1, revealed: false } }); });
    expect(first.result.current.progress.quiz.score).toBe(1);
  });
});