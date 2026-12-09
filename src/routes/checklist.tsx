import { createFileRoute } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import { RotateCcw, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PhaseTabs } from "@/components/phase-tabs";
import { SourceViewer } from "@/components/source-viewer";
import { useStudy } from "@/components/study-context";
import { checklistItems } from "@/lib/guide";
import { filterSource } from "@/lib/sources";

export const Route = createFileRoute("/checklist")({
  head: () => ({
    meta: [
      { title: "Walkthrough | SMTS Study Companion" },
      {
        name: "description",
        content: "Practice TCCC guideline steps with source-faithful interactive drill checklists.",
      },
      { property: "og:title", content: "Walkthrough | SMTS Study Companion" },
      {
        property: "og:description",
        content: "Step through the original TCCC guidelines for educational practice.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Checklist,
});

function Checklist() {
  const { pulse, haptics, progress, progressReady, saveProgress, source, workspace, saveWorkspace } = useStudy();
  const { phase, protocolId } = workspace;
  const protocols = filterSource(source, phase, "");
  const protocol = protocols.find((item) => item.id === protocolId) ?? protocols[0];
  const steps = protocol === undefined ? [] : checklistItems(protocol);
  const checked = (progress.checklists[protocol?.id ?? ""] ?? []).filter((index) => index < steps.length);
  function setChecked(next: Array<number>): void {
    if (protocol === undefined) { return; }
    saveProgress({ ...progress, checklists: { ...progress.checklists, [protocol.id]: next } });
  }
  return (
    <>
      <div className="page-heading">
        <div className="eyebrow mb-2">One step at a time.</div>
        <h1 className="display-title">
          Walkthrough<span className="text-primary">.</span>
        </h1>
        <p className="mt-3 text-muted-foreground">
          Educational drill · {source.name}, {source.edition}
        </p>
      </div>
      <section className="mx-auto max-w-3xl">
        <fieldset disabled={!progressReady} className="min-w-0">
        <PhaseTabs
          phases={source.phases}
          value={phase}
          onChange={(next) => {
            saveWorkspace({ ...workspace, phase: next, protocolId: "" });
            pulse();
          }}
        />
        <label className="eyebrow mt-6 block" htmlFor="protocol">
          Protocol
        </label>
        <select
          id="protocol"
          value={protocol?.id ?? ""}
          onChange={(event) => {
            saveWorkspace({ ...workspace, protocolId: event.target.value });
          }}
          className="mt-2 h-12 w-full rounded-md border border-border bg-card px-4"
        >
          {protocols.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
        <div className="mb-3 mt-6 flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm">
            <ListChecks className="size-4 text-primary" />
            {checked.length} / {steps.length} completed
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setChecked([]);
              pulse();
            }}
          >
            <RotateCcw />
            Reset
          </Button>
        </div>
        <progress
          aria-label="Walkthrough progress"
          value={checked.length}
          max={Math.max(steps.length, 1)}
          className="mb-5 h-1.5 w-full accent-primary"
        />
        <div className="study-panel py-2">
          {steps.map((step, index) => (
            <label key={step} className="check-item" data-checked={checked.includes(index)}>
              <input
                type="checkbox"
                {...(haptics ? { switch: "" } : {})}
                aria-label={`Step ${index + 1}`}
                checked={checked.includes(index)}
                onChange={() => {
                  setChecked(
                    checked.includes(index)
                      ? checked.filter((item) => item !== index)
                      : [...checked, index],
                  );
                  pulse();
                }}
              />
              <div className="clinical-copy -mt-3 min-w-0 flex-1">
                <ReactMarkdown>{step}</ReactMarkdown>
              </div>
            </label>
          ))}
        </div>
        {checked.length === steps.length && steps.length > 0 ? (
          <p className="mt-5 text-center text-olive">Walkthrough complete.</p>
        ) : null}
        <div className="mt-4">
          {protocol === undefined ? null : <SourceViewer pageNumbers={protocol.pages} compact />}
        </div>
        </fieldset>
      </section>
    </>
  );
}
