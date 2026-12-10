import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Bookmark, BookOpen, Brain, ChevronDown, Clock3 } from "lucide-react";
import { getCmcModule, getCmcSlot } from "@/data/cmc";
import { CmcQuiz } from "@/components/cmc-quiz";
import { useCmcStudy } from "@/components/cmc-study-context";
import { cmcBestAttempt } from "@/lib/cmc-progress";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/cmc/$moduleNumber")({
  head: () => ({
    meta: [
      { title: "CMC Module Study | SMTS Study Companion" },
      { name: "description", content: "Study a TCCC-CMC module and practice with differential-feedback questions." },
      { property: "og:title", content: "CMC Module Study | SMTS Study Companion" },
      { property: "og:description", content: "Offline Combat Medic/Corpsman study guide and practice quiz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CmcModuleDetail,
});

function CmcModuleDetail(): React.ReactElement {
  const { moduleNumber: rawNumber } = Route.useParams();
  const moduleNumber = Number(rawNumber);
  const slot = Number.isInteger(moduleNumber) ? getCmcSlot(moduleNumber) : null;
  const module = Number.isInteger(moduleNumber) ? getCmcModule(moduleNumber) : null;
  const [tab, setTab] = useState<"guide" | "quiz">("guide");
  const { progress, toggleBookmark } = useCmcStudy();
  const bookmarked = progress.bookmarks.includes(moduleNumber);
  const best = cmcBestAttempt(progress, moduleNumber);

  if (slot === null) {
    return (
      <div className="study-panel mx-auto mt-10 max-w-2xl py-12 text-center">
        <h1 className="font-display text-4xl">Module not found.</h1>
        <Button asChild className="mt-5"><Link to="/cmc/">Return to CMC Modules</Link></Button>
      </div>
    );
  }

  if (module === null) {
    return (
      <section className="mx-auto max-w-3xl">
        <Button asChild variant="ghost" className="mt-6"><Link to="/cmc/"><ArrowLeft />All CMC Modules</Link></Button>
        <div className="study-panel mt-5 py-12 text-center">
          <Clock3 className="mx-auto mb-5 size-10 text-primary" />
          <div className="eyebrow mb-2">Module {String(slot.moduleNumber).padStart(2, "0")} · {slot.block.shortTitle}</div>
          <h1 className="font-display text-4xl">{slot.title}</h1>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">Study Data Pending. Add module-{String(slot.moduleNumber).padStart(2, "0")}.json using the curriculum schema to activate this lesson.</p>
          <Button asChild variant="outline" className="mt-6"><Link to="/cmc/">Back to module hub</Link></Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl">
      <Button asChild variant="ghost" className="mt-6"><Link to="/cmc/"><ArrowLeft />All CMC Modules</Link></Button>
      <div className="page-heading pb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">{module.moduleId} · {module.block}</div>
            <h1 className="display-title">{module.title}<span className="text-primary">.</span></h1>
            <p className="mt-3 text-sm text-muted-foreground">{module.sourceVersion} · {module.questions.length} questions</p>
          </div>
          <Button variant="outline" size="icon" aria-label={bookmarked ? "Remove module bookmark" : "Bookmark module"} aria-pressed={bookmarked} onClick={() => { toggleBookmark(module.moduleNumber); }}>
            <Bookmark fill={bookmarked ? "currentColor" : "none"} className={bookmarked ? "text-primary" : ""} />
          </Button>
        </div>
      </div>
      <div className="phase-bar mb-6 grid grid-cols-2">
        <Button variant="ghost" className="phase-button" data-active={tab === "guide"} onClick={() => { setTab("guide"); }}><BookOpen />Study Guide</Button>
        <Button variant="ghost" className="phase-button" data-active={tab === "quiz"} onClick={() => { setTab("quiz"); }}><Brain />Practice Quiz</Button>
      </div>
      {tab === "guide" ? (
        <div>
          <details className="cmc-objectives" open>
            <summary><span><span className="eyebrow mb-1 block">What you will learn</span><strong>Learning Objectives</strong></span><ChevronDown /></summary>
            <ol className="mt-5 space-y-4">
              {module.learningObjectives.map((objective, index) => (
                <li key={objective} className="flex gap-3 leading-relaxed"><span className="cmc-objective-number">{String(index + 1).padStart(2, "0")}</span><span>{objective}</span></li>
              ))}
            </ol>
          </details>
          <div className="mb-4 mt-8 flex items-center justify-between">
            <h2 className="eyebrow">Key concepts</h2>
            <span className="text-xs text-muted-foreground">{module.keyConcepts.length} topics</span>
          </div>
          <div className="cmc-concept-grid">
            {module.keyConcepts.map((concept, index) => (
              <article key={concept.topic} className="cmc-concept-card">
                <div className="mb-4 flex items-start gap-3">
                  <span className="step-badge">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="pt-1 font-display text-2xl font-semibold leading-tight">{concept.topic}</h3>
                </div>
                <ul className="space-y-3">
                  {concept.points.map((point) => <li key={point}>{point.replace(" -> ", " → ")}</li>)}
                </ul>
              </article>
            ))}
          </div>
          <Button className="mt-6 w-full sm:w-auto" onClick={() => { setTab("quiz"); }}><Brain />Practice this module</Button>
        </div>
      ) : (
        <div>
          {best === null ? null : <p className="mb-4 text-sm text-muted-foreground">Best completed attempt on this device: <strong className="text-primary">{best.score} / {best.total}</strong></p>}
          <CmcQuiz key={module.moduleId} questions={module.questions} moduleNumber={module.moduleNumber} shuffleQuestions={false} scopeLabel={module.moduleId} />
        </div>
      )}
    </section>
  );
}
