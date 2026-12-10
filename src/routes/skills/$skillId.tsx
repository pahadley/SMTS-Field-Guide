import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, ArrowLeft, Brain, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSkillCard } from "@/data/skills";
import type { SkillStep } from "@/data/skills";
import { useStudy } from "@/components/study-context";
import { appUrl } from "@/lib/app-url";
import { scenarioQuestions } from "@/data/quizzes";

export const Route = createFileRoute("/skills/$skillId")({
  loader: ({ params }) => {
    const card = getSkillCard(params.skillId);
    if (card === undefined) {
      throw notFound();
    }
    return card;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData === undefined ? "Skill Card | SMTS Field Guide" : `${loaderData.title} | SMTS Field Guide` },
      { name: "description", content: loaderData === undefined ? "TCCC-CMC skill card." : `${loaderData.title}: ${loaderData.indication}` },
      { property: "og:title", content: loaderData === undefined ? "Skill Card | SMTS Field Guide" : `${loaderData.title} | SMTS Field Guide` },
      { property: "og:description", content: loaderData === undefined ? "TCCC-CMC skill card." : `${loaderData.title}: ${loaderData.indication}` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  notFoundComponent: () => <p className="mt-10 text-center">Skill card not found. <Link to="/skills/" className="text-primary">All skill cards</Link></p>,
  errorComponent: () => <p className="mt-10 text-center">This skill card couldn't load.</p>,
  component: SkillCardPage,
});

function assetSrc(url: string): string {
  return url.startsWith("/__l5e/") ? appUrl(url.slice(1)) : url;
}

function StepPanel({ step, checked, onToggle, onZoom }: { readonly step: SkillStep; readonly checked: boolean; readonly onToggle: () => void; readonly onZoom: (src: string) => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = step.image;
  return (
    <article className="skill-step" data-checked={checked}>
      <header className="flex items-center gap-3">
        <span className="skill-step-number">{step.step}</span>
        <h3 className="min-w-0 flex-1 font-display text-lg font-semibold uppercase">{step.title}</h3>
        <label className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          <input type="checkbox" checked={checked} onChange={onToggle} className="h-5 w-5 accent-primary" aria-label={`Step ${step.step} done`} />
          Done
        </label>
      </header>
      {image !== undefined && !imageFailed ? (
        <button type="button" className="skill-step-image" onClick={() => { onZoom(assetSrc(image)); }} aria-label={`Zoom step ${step.step} image`}>
          <img src={assetSrc(image)} alt={`Step ${step.step}: ${step.title}`} loading="lazy" onError={() => { setImageFailed(true); }} />
        </button>
      ) : null}
      <p className="mt-3 leading-relaxed">{step.instruction}</p>
      {step.warning === undefined ? null : (
        <p className="skill-warning"><AlertTriangle className="mt-0.5 size-4 shrink-0" />{step.warning}</p>
      )}
    </article>
  );
}

function SkillCardPage() {
  const card = Route.useLoaderData();
  const { setSource, pulse } = useStudy();
  const [view, setView] = useState<"scroll" | "swipe">("scroll");
  const [done, setDone] = useState<ReadonlyArray<number>>([]);
  const [current, setCurrent] = useState(0);
  const [zoom, setZoom] = useState<string | null>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const total = card.steps.length;
  const originalPages = card.sourcePages ?? (card.sourceImage === undefined ? [] : [card.sourceImage]);
  function toggle(index: number): void {
    setDone(done.includes(index) ? done.filter((item) => item !== index) : [...done, index]);
    pulse();
  }
  function move(step: number): void {
    setCurrent(Math.min(total - 1, Math.max(0, current + step)));
  }
  const panel = (index: number) => {
    const step = card.steps[index];
    return step === undefined ? null : <StepPanel key={index} step={step} checked={done.includes(index)} onToggle={() => { toggle(index); }} onZoom={setZoom} />;
  };
  return (
    <>
      <div className="mx-auto mt-6 max-w-3xl">
        <Link to="/skills/" className="inline-flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeft className="size-4" />All skill cards</Link>
        <div className="eyebrow mt-4">{card.marchCategory} · {card.marchLabel} · {card.skillId}</div>
        <h1 className="display-title mt-2 text-3xl">{card.title}</h1>
        <div className="skill-indication">{card.indication}</div>
        {card.equipment.length === 0 ? null : (
          <section className="mt-4 rounded-lg border border-border bg-card p-4">
            <h2 className="eyebrow mb-2">Equipment</h2>
            <ul className="grid gap-1">{card.equipment.map((item) => <li key={item}>☐ {item}</li>)}</ul>
          </section>
        )}
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="phase-bar" role="group" aria-label="Step view">
            <button type="button" className="phase-button" data-active={view === "scroll"} aria-pressed={view === "scroll"} onClick={() => { setView("scroll"); }}>Scroll All Steps</button>
            <button type="button" className="phase-button" data-active={view === "swipe"} aria-pressed={view === "swipe"} onClick={() => { setView("swipe"); }}>Swipe Panel View</button>
          </div>
          <span className="text-sm text-muted-foreground">{done.length}/{total} done</span>
        </div>
        {view === "scroll" ? (
          <div className="mt-4 grid gap-4">{card.steps.map((_, index) => panel(index))}</div>
        ) : (
          <div
            className="mt-4"
            onTouchStart={(event) => { setTouchStart(event.touches[0]?.clientX ?? null); }}
            onTouchEnd={(event) => {
              const end = event.changedTouches[0]?.clientX;
              if (touchStart !== null && end !== undefined && Math.abs(end - touchStart) > 50) {
                move(end < touchStart ? 1 : -1);
              }
              setTouchStart(null);
            }}
          >
            {panel(current)}
            <div className="mt-3 flex items-center justify-between">
              <Button variant="outline" onClick={() => { move(-1); }} disabled={current === 0}><ChevronLeft className="size-4" />Previous</Button>
              <span className="text-sm text-muted-foreground">Step {current + 1} of {total}</span>
              <Button variant="outline" onClick={() => { move(1); }} disabled={current === total - 1}>Next<ChevronRight className="size-4" /></Button>
            </div>
          </div>
        )}
        {originalPages.length === 0 ? null : (
          <details className="mt-6 rounded-lg border border-border bg-card p-4">
            <summary className="cursor-pointer font-semibold">View original skill card</summary>
            {originalPages.map((page, index) => (
              <button key={page} type="button" className="skill-step-image mt-3" onClick={() => { setZoom(assetSrc(page)); }} aria-label={`Zoom original skill card page ${index + 1}`}>
                <img src={assetSrc(page)} alt={`Original ${card.skillId} skill card, page ${index + 1}`} loading="lazy" />
              </button>
            ))}
          </details>
        )}
        <p className="mt-4 text-xs text-muted-foreground">Source: {card.citation}</p>
        {scenarioQuestions.some((question) => question.topicId === `skill:${card.skillId}`) ? <Link to="/quiz/" search={{ topic: `skill:${card.skillId}` }} className="skill-quiz-link" onClick={() => { setSource("tccc"); }}>
          <Brain className="size-5" />Practice Questions on This Topic
        </Link> : null}
      </div>
      {zoom === null ? null : (
        <div className="skill-zoom" role="dialog" aria-label="Zoomed image">
          <button type="button" className="skill-zoom-close" onClick={() => { setZoom(null); }} aria-label="Close zoom"><X className="size-6" /></button>
          <div className="skill-zoom-scroll"><img src={zoom} alt="Zoomed step" /></div>
        </div>
      )}
    </>
  );
}
