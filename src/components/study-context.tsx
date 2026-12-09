import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode, ReactElement } from "react";
import { emptyProgress, parseProgress, progressStorageKey, withWorkspace } from "@/lib/study-progress";
import type { StudyProgress, StudyWorkspace } from "@/lib/study-progress";
import { sources } from "@/lib/sources";
import type { SourceId, StudySource } from "@/lib/sources";

interface StudyState {
  readonly haptics: boolean;
  readonly toggleHaptics: () => void;
  readonly pulse: () => void;
  readonly progress: StudyProgress;
  readonly progressReady: boolean;
  readonly saveProgress: (progress: StudyProgress) => void;
  readonly source: StudySource;
  readonly setSource: (source: SourceId) => void;
  readonly workspace: StudyWorkspace;
  readonly saveWorkspace: (workspace: StudyWorkspace) => void;
}
const StudyContext = createContext<StudyState>({
  haptics: true,
  toggleHaptics: () => {},
  pulse: () => {},
  progress: emptyProgress(),
  progressReady: false,
  saveProgress: () => {},
  source: sources.tccc,
  setSource: () => {},
  workspace: emptyProgress().tccc,
  saveWorkspace: () => {},
});

export function StudyProvider({ children }: { readonly children: ReactNode }): ReactElement {
  const [haptics, setHaptics] = useState(true);
  const [progress, setProgress] = useState(emptyProgress);
  const [progressReady, setProgressReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try {
      setHaptics(localStorage.getItem("tccc-haptics") !== "off");
      setProgress(parseProgress(localStorage.getItem(progressStorageKey)));
    } catch {
      setStorageError(true);
    }
    setProgressReady(true);
  }, []);
  function saveProgress(next: StudyProgress): void {
    if (!progressReady) { return; }
    setProgress(next);
    try {
      localStorage.setItem(progressStorageKey, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }
  function saveWorkspace(next: StudyWorkspace): void {
    saveProgress(withWorkspace(progress, next));
  }
  function setSource(next: SourceId): void {
    saveProgress({ ...progress, source: next });
  }
  function pulse(): void {
    if (haptics && "vibrate" in navigator) {
      navigator.vibrate(12);
    }
  }
  function toggleHaptics(): void {
    const next = !haptics;
    setHaptics(next);
    try {
      localStorage.setItem("tccc-haptics", next ? "on" : "off");
    } catch {
      setStorageError(true);
    }
    if (next && "vibrate" in navigator) {
      navigator.vibrate(12);
    }
  }
  return (
    <StudyContext.Provider value={{ haptics, toggleHaptics, pulse, progress, progressReady, saveProgress, source: sources[progress.source], setSource, workspace: progress[progress.source], saveWorkspace }}>
      {storageError ? <p role="alert" className="border-b border-border bg-card p-3 text-center text-sm text-destructive">Browser storage is unavailable. Progress will not be saved after you close this page.</p> : null}
      {children}
    </StudyContext.Provider>
  );
}
export function useStudy(): StudyState {
  return useContext(StudyContext);
}
