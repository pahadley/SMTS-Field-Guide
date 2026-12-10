import type { ReactElement } from "react";
import { Shield } from "lucide-react";
import type { PhaseIcon } from "@/components/phase-icons";
import { Button } from "@/components/ui/button";

export function PhaseTabs({
  phases,
  value,
  onChange,
  icons,
}: {
  readonly phases: ReadonlyArray<{ id: string; label: string; short: string }>;
  readonly value: string;
  readonly onChange: (phase: string) => void;
  readonly icons: ReadonlyArray<PhaseIcon>;
}): ReactElement {
  return (
    <div className="phase-bar" aria-label="Section group">
      {phases.map((phase, index) => {
        const Icon = icons[index] ?? Shield;
        return (
          <Button
            key={phase.id}
            variant="ghost"
            className="phase-button"
            data-active={value === phase.id}
            aria-pressed={value === phase.id}
            onClick={() => {
              onChange(phase.id);
            }}
          >
            <Icon />
            <span className="hidden sm:inline">{phase.label}</span>
            <span className="sm:hidden">{phase.short}</span>
          </Button>
        );
      })}
    </div>
  );
}
