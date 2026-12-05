import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode, ReactElement } from "react";

interface StudyState {
  readonly haptics: boolean;
  readonly toggleHaptics: () => void;
  readonly pulse: () => void;
}
const StudyContext = createContext<StudyState>({
  haptics: true,
  toggleHaptics: () => {},
  pulse: () => {},
});

export function StudyProvider({ children }: { readonly children: ReactNode }): ReactElement {
  const [haptics, setHaptics] = useState(true);
  useEffect(() => {
    setHaptics(localStorage.getItem("tccc-haptics") !== "off");
  }, []);
  function pulse(): void {
    if (haptics && "vibrate" in navigator) {
      navigator.vibrate(12);
    }
  }
  function toggleHaptics(): void {
    const next = !haptics;
    setHaptics(next);
    localStorage.setItem("tccc-haptics", next ? "on" : "off");
    if (next && "vibrate" in navigator) {
      navigator.vibrate(12);
    }
  }
  return (
    <StudyContext.Provider value={{ haptics, toggleHaptics, pulse }}>
      {children}
    </StudyContext.Provider>
  );
}
export function useStudy(): StudyState {
  return useContext(StudyContext);
}
