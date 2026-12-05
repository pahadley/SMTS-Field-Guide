import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode, ReactElement } from "react";
import { emptyProgress, parseProgress, progressStorageKey } from "@/lib/study-progress";
import type { StudyProgress } from "@/lib/study-progress";

interface StudyState {
  readonly haptics: boolean;
  readonly toggleHaptics: () => void;
  readonly pulse: () => void;
  readonly progress: StudyProgress;
  readonly progressReady: boolean;
  readonly saveProgress: (progress: StudyProgress) => void;
}
const StudyContext = createContext<StudyState>({
  haptics: true,
  toggleHaptics: () => {},
  pulse: () => {},
  progress: emptyProgress(),
  progressReady: false,
  saveProgress: () => {},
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
    <StudyContext.Provider value={{ haptics, toggleHaptics, pulse, progress, progressReady, saveProgress }}>
      {storageError ? <p role="alert" className="border-b border-border bg-card p-3 text-center text-sm text-destructive">Browser storage is unavailable. Progress will not be saved after you close this page.</p> : null}
      {children}
    </StudyContext.Provider>
  );
}
export function useStudy(): StudyState {
  return useContext(StudyContext);
}
