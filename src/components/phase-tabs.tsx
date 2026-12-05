import type { ReactElement } from "react";
import { Shield, Crosshair, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { phases } from "@/lib/guide";
import type { Phase } from "@/lib/guide";

export function PhaseTabs({
  value,
  onChange,
}: {
  readonly value: Phase;
  readonly onChange: (phase: Phase) => void;
}): ReactElement {
  return (
    <div className="phase-bar" aria-label="Phase of care">
      {phases.map((phase) => (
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
          {phase.id === "fire" ? <Crosshair /> : phase.id === "field" ? <Shield /> : <Plane />}
          <span className="hidden sm:inline">{phase.label}</span>
          <span className="sm:hidden">{phase.short}</span>
        </Button>
      ))}
    </div>
  );
}
