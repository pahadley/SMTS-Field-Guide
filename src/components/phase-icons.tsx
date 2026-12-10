import type { ComponentType, ReactElement } from "react";
import { Cross } from "lucide-react";

export type PhaseIcon = ComponentType<{ readonly className?: string }>;

export function RedCrossIcon(): ReactElement {
  return <Cross className="phase-icon-red-cross" fill="currentColor" />;
}
