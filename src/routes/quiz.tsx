import { useState } from "react";
import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw, Check, X, Brain, Trophy, Rotate3D } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SourceViewer } from "@/components/source-viewer";
import { ScenarioQuiz } from "@/components/scenario-quiz";
import { useStudy } from "@/components/study-context";
import { advanceSession, emptySession } from "@/lib/study-progress";

export const Route = createFileRoute("/quiz")({
  validateSearch: z.object({ topic: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Clinical Scenarios & Flashcards | SMTS Field Guide" },
      { name: "description", content: "Practice TCCC and PCC clinical scenarios with source citations, intervention-specific remediation, topic progress and missed-question review." },
      { property: "og:title", content: "Clinical Scenarios & Flashcards | SMTS Field Guide" },
      { property: "og:description", content: "Source-based TCCC and PCC scenarios, detailed answer explanations and on-device study progress." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Quiz,
});

function Quiz() {
  const [view, setView] = useState<"scenarios" | "cards">("scenarios");
  const { source } = useStudy();
  const { topic } = Route.useSearch();
  return <>
    <div className="page-heading">
      <div className="eyebrow mb-2">Learn. Recall. Reinforce.</div>
      <h1 className="display-title">Clinical Practice<span className="text-primary">.</span></h1>
      <p className="mt-3 text-sm text-muted-foreground">{source.name} · {source.edition}</p>
    </div>
    <div className="mx-auto mb-6 max-w-3xl">
      <div className="phase-bar" role="group" aria-label="Practice mode">
        <Button variant="ghost" className="phase-button" data-active={view === "scenarios"} aria-pressed={view === "scenarios"} onClick={() => { setView("scenarios"); }}><Brain />Scenarios</Button>
        <Button variant="ghost" className="phase-button" data-active={view === "cards"} aria-pressed={view === "cards"} onClick={() => { setView("cards"); }}><Rotate3D />Flashcards</Button>
      </div>
    </div>
    {view === "scenarios" ? <ScenarioQuiz requestedTopic={topic ?? ""} /> : <Flashcards />}
  </>;
}

function Flashcards() {
  const { source, workspace, saveWorkspace, progressReady, pulse } = useStudy();
  const { index, score, revealed } = workspace.cards;
  const question = source.questions[index];
  function next(recalled: boolean): void {
    saveWorkspace(advanceSession({ ...workspace, mode: "cards" }, score + (recalled ? 1 : 0), source.questions.length, new Date().toISOString()));
    pulse();
  }
  return <section className="mx-auto max-w-3xl">
    <fieldset disabled={!progressReady} className="min-w-0">
      <div className="mb-4 flex justify-between text-sm text-muted-foreground"><span>Flashcards</span><span>{score} recalled · {Math.min(index + 1, source.questions.length)}/{source.questions.length}</span></div>
      {question === undefined ? <div className="py-12 text-center">
        <Trophy className="mx-auto mb-4 size-8 text-primary" /><h2 className="font-display text-3xl">Session complete.</h2><p className="mt-3 text-muted-foreground">{score}/{source.questions.length} cards recalled</p>
        <Button className="mt-6" onClick={() => { saveWorkspace({ ...workspace, cards: emptySession() }); }}><RotateCcw />Start again</Button>
      </div> : <>
        <p className="eyebrow mb-3">{question.topic}</p>
        <div className="study-panel flashcard">
          <h2 className="text-xl font-medium leading-relaxed">{revealed ? `“${question.quote}”` : question.prompt}</h2>
          <Button variant="outline" className="mt-6 self-start" onClick={() => { saveWorkspace({ ...workspace, cards: { ...workspace.cards, revealed: !revealed } }); pulse(); }}><Rotate3D />{revealed ? "Show question" : "Reveal answer"}</Button>
        </div>
        {revealed ? <div className="mt-5">
          <p className="mb-3 text-xs text-muted-foreground">{source.name} · {source.edition} · Page {question.page}</p>
          <div className="flex flex-wrap gap-3"><Button variant="outline" onClick={() => { next(false); }}><X />Keep practicing</Button><Button onClick={() => { next(true); }}><Check />I recalled it</Button><SourceViewer pageNumbers={[question.page]} compact /></div>
        </div> : null}
      </>}
    </fieldset>
    {workspace.results.length > 0 ? <div className="mt-8 border-t border-border pt-5">
      <h2 className="eyebrow mb-3">Previous sessions</h2>
      <ul className="space-y-2">{workspace.results.toReversed().map((result, resultIndex) => <li key={`${result.completedAt}-${resultIndex}`} className="flex flex-wrap justify-between gap-2 text-sm"><span className="text-muted-foreground">{result.mode === "quiz" ? "Self-Quiz" : "Flashcards"} · {result.completedAt.slice(0, 10)}</span><strong className="text-primary">{result.score}/{result.total}</strong></li>)}</ul>
    </div> : null}
  </section>;
}
