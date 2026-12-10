import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, Brain, CheckCircle2, Clock3, Search, X } from "lucide-react";
import { cmcBlocks, cmcModuleSlots, cmcModules } from "@/data/cmc";
import type { CmcModuleSlot } from "@/data/cmc";
import { cmcAnsweredCount, cmcBestAttempt } from "@/lib/cmc-progress";
import { useCmcStudy } from "@/components/cmc-study-context";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/cmc/")({
  head: () => ({
    meta: [
      { title: "CMC Modules | SMTS Study Companion" },
      { name: "description", content: "Study the 24-module TCCC Combat Medic/Corpsman curriculum in four clinical blocks." },
      { property: "og:title", content: "CMC Modules | SMTS Study Companion" },
      { property: "og:description", content: "Offline CMC study guides, differential-feedback questions and comprehensive exams." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CmcHub,
});

function searchableText(slot: CmcModuleSlot): string {
  const module = slot.module;
  if (module === null) {
    return `${slot.title} ${slot.block.title}`;
  }
  return [
    module.title,
    module.block,
    ...module.learningObjectives,
    ...module.keyConcepts.flatMap((concept) => [concept.topic].concat(concept.points)),
  ].join(" ");
}

function ModuleCard({ slot }: { readonly slot: CmcModuleSlot }): React.ReactElement {
  const { progress, toggleBookmark } = useCmcStudy();
  const bookmarked = progress.bookmarks.includes(slot.moduleNumber);
  const answered = slot.module === null ? 0 : cmcAnsweredCount(progress, slot.module);
  const total = slot.module?.questions.length ?? 0;
  const completion = total === 0 ? 0 : Math.round(answered / total * 100);
  const best = cmcBestAttempt(progress, slot.moduleNumber);

  return (
    <article className="cmc-module-card" data-pending={slot.module === null}>
      <div className="flex items-start gap-3">
        <span className="cmc-module-number">{String(slot.moduleNumber).padStart(2, "0")}</span>
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="cmc-status" data-ready={slot.module !== null}>
              {slot.module === null ? <Clock3 /> : <CheckCircle2 />}
              {slot.module === null ? "Study Data Pending" : "Ready"}
            </span>
            <span className="text-xs text-muted-foreground">{total} {total === 1 ? "question" : "questions"}</span>
          </div>
          {slot.module === null ? (
            <h3 className="text-base font-semibold leading-snug">{slot.title}</h3>
          ) : (
            <Link
              to="/cmc/$moduleNumber/"
              params={{ moduleNumber: String(slot.moduleNumber) }}
              className="text-base font-semibold leading-snug underline-offset-4 hover:text-primary hover:underline"
            >
              {slot.title}
            </Link>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0"
          aria-label={bookmarked ? `Remove Module ${String(slot.moduleNumber)} bookmark` : `Bookmark Module ${String(slot.moduleNumber)}`}
          aria-pressed={bookmarked}
          onClick={() => { toggleBookmark(slot.moduleNumber); }}
        >
          <Bookmark fill={bookmarked ? "currentColor" : "none"} className={bookmarked ? "text-primary" : ""} />
        </Button>
      </div>
      {slot.module === null ? (
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Add module-{String(slot.moduleNumber).padStart(2, "0")}.json to make this lesson available.</p>
      ) : (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>{answered} of {total} answered</span>
            <span>{best === null ? "No completed attempt" : `Best ${String(best.score)}/${String(best.total)}`}</span>
          </div>
          <div className="cmc-progress-track" role="progressbar" aria-label={`Module ${String(slot.moduleNumber)} completion`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion}>
            <div style={{ width: `${String(completion)}%` }} />
          </div>
          <Button asChild variant="outline" className="mt-4 w-full">
            <Link to="/cmc/$moduleNumber/" params={{ moduleNumber: String(slot.moduleNumber) }}>Open module</Link>
          </Button>
        </div>
      )}
    </article>
  );
}

function CmcHub(): React.ReactElement {
  const [search, setSearch] = useState("");
  const [openBlocks, setOpenBlocks] = useState<ReadonlyArray<string>>(cmcBlocks.map((block) => block.id));
  const term = search.trim().toLowerCase();
  const visibleSlots = cmcModuleSlots.filter((slot) => searchableText(slot).toLowerCase().includes(term));

  return (
    <>
      <div className="page-heading cmc-hero">
        <div className="eyebrow mb-2">Combat Medic / Corpsman curriculum</div>
        <h1 className="display-title">CMC Modules<span className="text-primary">.</span></h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">Twenty-four modules across four clinical blocks. Study offline, inspect every rationale, and keep your progress on this device.</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button asChild size="lg" disabled={cmcModules.length === 0}>
            <Link to="/cmc/exam/"><Brain />Comprehensive CMC Quiz</Link>
          </Button>
          <span className="text-xs text-muted-foreground">{cmcModules.length} of 24 modules loaded</span>
        </div>
      </div>
      <section className="mx-auto max-w-5xl">
        <div className="search-field mb-5">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input aria-label="Filter CMC modules" placeholder="Filter modules, objectives, or concepts…" value={search} onChange={(event) => { setSearch(event.target.value); }} />
          {search.length > 0 ? <Button variant="ghost" size="icon" aria-label="Clear module filter" onClick={() => { setSearch(""); }}><X /></Button> : null}
        </div>
        <Accordion type="multiple" value={[...openBlocks]} onValueChange={setOpenBlocks} className="space-y-4">
          {cmcBlocks.map((block) => {
            const slots = visibleSlots.filter((slot) => slot.block.id === block.id);
            if (slots.length === 0) {
              return null;
            }
            return (
              <AccordionItem key={block.id} value={block.id} className="cmc-block">
                <AccordionTrigger className="cmc-block-trigger">
                  <span>
                    <span className="eyebrow mb-1 block">Modules {block.start}–{block.end}</span>
                    <span className="font-display text-2xl font-semibold">{block.shortTitle}</span>
                  </span>
                  <span className="mr-3 text-xs font-normal text-muted-foreground">{slots.length} modules</span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="cmc-module-grid">
                    {slots.map((slot) => <ModuleCard key={slot.moduleNumber} slot={slot} />)}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
        {visibleSlots.length === 0 ? <div className="study-panel py-12 text-center text-muted-foreground">No modules match this filter.</div> : null}
      </section>
    </>
  );
}
