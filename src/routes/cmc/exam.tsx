import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Brain } from "lucide-react";
import { allCmcQuestions, cmcModules } from "@/data/cmc";
import { CmcQuiz } from "@/components/cmc-quiz";
import { Button } from "@/components/ui/button";

const comprehensiveQuestions = allCmcQuestions();

export const Route = createFileRoute("/cmc/exam")({
  head: () => ({
    meta: [
      { title: "Comprehensive CMC Quiz | SMTS Study Companion" },
      { name: "description", content: "Take a randomized comprehensive quiz across all loaded TCCC-CMC curriculum modules." },
      { property: "og:title", content: "Comprehensive CMC Quiz | SMTS Study Companion" },
      { property: "og:description", content: "Randomized offline CMC questions with differential feedback for every answer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComprehensiveCmcExam,
});

function ComprehensiveCmcExam(): React.ReactElement {
  const questions = comprehensiveQuestions;
  return (
    <section className="mx-auto max-w-4xl">
      <Button asChild variant="ghost" className="mt-6"><Link to="/cmc/"><ArrowLeft />All CMC Modules</Link></Button>
      <div className="page-heading">
        <div className="eyebrow mb-2">Across every loaded module</div>
        <h1 className="display-title">Comprehensive CMC Quiz<span className="text-primary">.</span></h1>
        <p className="mt-3 text-muted-foreground">{questions.length} questions from {cmcModules.length} {cmcModules.length === 1 ? "module" : "modules"}. Question and answer order change on each attempt.</p>
      </div>
      <div className="mb-5 flex items-center gap-2 text-sm text-olive"><Brain className="size-4" />Differential Feedback Mode</div>
      <CmcQuiz questions={questions} moduleNumber={null} shuffleQuestions scopeLabel="Comprehensive" />
    </section>
  );
}
