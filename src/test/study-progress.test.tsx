import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StudyProvider, useStudy } from "@/components/study-context";
import { advanceSession, emptyProgress, emptySession, parseProgress, progressStorageKey } from "@/lib/study-progress";

beforeEach(() => { localStorage.clear(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("On-device learner progress", () => {
  it("restores a saved quiz score and answer after a new visit", () => {
    const first = renderHook(useStudy, { wrapper: StudyProvider });
    act(() => { first.result.current.saveWorkspace({ ...first.result.current.workspace, quiz: { index: 1, selected: 2, score: 1, revealed: false } }); });
    first.unmount();
    const returning = renderHook(useStudy, { wrapper: StudyProvider });
    expect(returning.result.current.workspace.quiz).toEqual({ index: 1, selected: 2, score: 1, revealed: false });
    expect(returning.result.current.progressReady).toBe(true);
  });

  it("restores flashcard progress independently of the quiz", () => {
    const first = renderHook(useStudy, { wrapper: StudyProvider });
    act(() => { first.result.current.saveWorkspace({ ...first.result.current.workspace, mode: "cards", cards: { index: 3, selected: null, score: 2, revealed: true } }); });
    first.unmount();
    const returning = renderHook(useStudy, { wrapper: StudyProvider });
    expect(returning.result.current.workspace.cards).toEqual({ index: 3, selected: null, score: 2, revealed: true });
    expect(returning.result.current.workspace.quiz).toEqual(emptySession());
    expect(returning.result.current.workspace.mode).toBe("cards");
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
    const progress = { ...emptyProgress().tccc, quiz: { index: 5, selected: 0, score: 4, revealed: false } };
    const completed = advanceSession(progress, 4, 6, "2026-12-05T02:53:00.000Z");
    expect(completed.results).toEqual([{ mode: "quiz", score: 4, total: 6, completedAt: "2026-12-05T02:53:00.000Z" }]);
    expect(advanceSession(completed, 4, 6, "later").results).toHaveLength(1);
    const restarted = parseProgress(JSON.stringify({ ...emptyProgress(), tccc: { ...completed, quiz: emptySession() } })).tccc;
    expect(restarted.results[0]?.score).toBe(4);
    expect(restarted.quiz.score).toBe(0);
  });

  it("safely handles malformed and outdated saved data", () => {
    expect(parseProgress("not json")).toEqual(emptyProgress());
    expect(parseProgress(JSON.stringify({ ...emptyProgress(), version: 3 }))).toEqual(emptyProgress());
  });

  it("continues the session when browser storage is blocked", () => {
    const first = renderHook(useStudy, { wrapper: StudyProvider });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage blocked"); });
    act(() => { first.result.current.saveWorkspace({ ...first.result.current.workspace, quiz: { index: 0, selected: 1, score: 1, revealed: false } }); });
    expect(first.result.current.workspace.quiz.score).toBe(1);
  });

  it("keeps TCCC and PCC study sessions separate when switching sources", () => {
    const first = renderHook(useStudy, { wrapper: StudyProvider });
    act(() => { first.result.current.saveWorkspace({ ...first.result.current.workspace, quiz: { index: 2, selected: null, score: 2, revealed: false } }); });
    act(() => { first.result.current.setSource("pcc"); });
    expect(first.result.current.source.id).toBe("pcc");
    expect(first.result.current.workspace.quiz).toEqual(emptySession());
    first.unmount();
    const returning = renderHook(useStudy, { wrapper: StudyProvider });
    expect(returning.result.current.source.id).toBe("pcc");
    act(() => { returning.result.current.setSource("tccc"); });
    expect(returning.result.current.workspace.quiz.score).toBe(2);
  });

  it("keeps progress saved before PCC was added", () => {
    const legacy = { version: 1, mode: "cards", quiz: { index: 1, selected: 0, score: 1, revealed: false }, cards: emptySession(), results: [], phase: "field", protocolId: "field-3", checklists: { "field-3": [0] } };
    const migrated = parseProgress(JSON.stringify(legacy));
    expect(migrated.source).toBe("tccc");
    expect(migrated.tccc.quiz.score).toBe(1);
    expect(migrated.tccc.protocolId).toBe("field-3");
    expect(migrated.checklists["field-3"]).toEqual([0]);
  });
});
