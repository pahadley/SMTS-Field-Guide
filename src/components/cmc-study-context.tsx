import { createContext, useContext, useEffect, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { cmcProgressStorageKey, emptyCmcProgress, parseCmcProgress, toggleCmcBookmark } from "@/lib/cmc-progress";
import type { CmcProgress } from "@/lib/cmc-progress";

interface CmcStudyState {
  readonly progress: CmcProgress;
  readonly ready: boolean;
  readonly saveProgress: (progress: CmcProgress) => void;
  readonly toggleBookmark: (moduleNumber: number) => void;
}

const CmcStudyContext = createContext<CmcStudyState>({
  progress: emptyCmcProgress(),
  ready: false,
  saveProgress: () => {},
  toggleBookmark: () => {},
});

export function CmcStudyProvider({ children }: { readonly children: ReactNode }): ReactElement {
  const [progress, setProgress] = useState(emptyCmcProgress);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      setProgress(parseCmcProgress(localStorage.getItem(cmcProgressStorageKey)));
    } catch {
      setStorageError(true);
    }
    setReady(true);
  }, []);

  function saveProgress(next: CmcProgress): void {
    if (!ready) {
      return;
    }
    setProgress(next);
    try {
      localStorage.setItem(cmcProgressStorageKey, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  function toggleBookmark(moduleNumber: number): void {
    saveProgress(toggleCmcBookmark(progress, moduleNumber));
  }

  return (
    <CmcStudyContext.Provider value={{ progress, ready, saveProgress, toggleBookmark }}>
      {storageError ? (
        <p role="alert" className="border-b border-border bg-card p-3 text-center text-sm text-destructive">
          Browser storage is unavailable. CMC progress will not be saved after you close this page.
        </p>
      ) : null}
      {children}
    </CmcStudyContext.Provider>
  );
}

export function useCmcStudy(): CmcStudyState {
  return useContext(CmcStudyContext);
}
