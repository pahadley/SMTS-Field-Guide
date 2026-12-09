import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, RotateCcw, Check, X, Brain, Trophy, Rotate3D } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SourceViewer } from "@/components/source-viewer";
import { useStudy } from "@/components/study-context";
import { advanceSession, emptySession } from "@/lib/study-progress";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "Active Recall | SMTS Study Companion" },
      {
        name: "description",
        content:
          "Practice source-based TCCC and PCC flashcards and questions with exact guideline rationales.",
      },
      { property: "og:title", content: "Active Recall | SMTS Study Companion" },
      {
        property: "og:description",
        content: "Test your knowledge of the TCCC and Prolonged Casualty Care guidelines.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Quiz,
});

function Quiz() {
  const { pulse, progressReady, source, workspace, saveWorkspace } = useStudy();
  const { questions } = source;
  const { mode } = workspace;
  const session = workspace[mode];
  const { index, selected, score, revealed } = session;
  const question = questions[index];
  function reset(): void {
    saveWorkspace({ ...workspace, [mode]: emptySession() });
  }
  function next(nextScore: number = score): void {
    saveWorkspace(advanceSession(workspace, nextScore, questions.length, new Date().toISOString()));
    pulse();
  }
  return (
    <>
      <div className="page-heading">
        <div className="eyebrow mb-2">Learn. Recall. Reinforce.</div>
        <h1 className="display-title">
          Active Recall<span className="text-primary">.</span>
        </h1>
        <p className="mt-3 text-muted-foreground">{source.name} · {source.edition}</p>
      </div>
      <section className="mx-auto max-w-3xl">
        <fieldset disabled={!progressReady} className="min-w-0">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div className="phase-bar">
            <Button
              variant="ghost"
              className="phase-button"
              data-active={mode === "quiz"}
              onClick={() => {
                saveWorkspace({ ...workspace, mode: "quiz" });
              }}
            >
              <Brain />
              Self-Quiz
            </Button>
            <Button
              variant="ghost"
              className="phase-button"
              data-active={mode === "cards"}
              onClick={() => {
                saveWorkspace({ ...workspace, mode: "cards" });
              }}
            >
              <Rotate3D />
              Flashcards
            </Button>
          </div>
          <span className="text-xs text-muted-foreground">
            Session score{" "}
            <strong className="ml-2 text-primary">
              {score} / {mode === "quiz" ? index + (selected === null ? 0 : 1) : index}
            </strong>
          </span>
        </div>
        {question === undefined ? (
          <div className="study-panel py-12 text-center">
            <Trophy className="mx-auto mb-5 size-10 text-primary" />
            <h2 className="font-display text-4xl">Session complete.</h2>
            <p className="my-5 text-muted-foreground">
              {score} of {questions.length} {mode === "quiz" ? "correct answers" : "cards recalled"}
            </p>
            <Button onClick={reset}>
              <RotateCcw />
              Start again
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-3 flex justify-between text-xs text-muted-foreground">
              <span className="eyebrow">{question.topic}</span>
              <span>
                {index + 1} / {questions.length}
              </span>
            </div>
            <div className="study-panel flashcard">
              <span className="eyebrow mb-5">
                {mode === "cards" && revealed ? "From the guidelines" : "Question"}
              </span>
              <h2 className="text-xl font-medium leading-relaxed">
                {mode === "cards" && revealed ? `“${question.quote}”` : question.prompt}
              </h2>
              {mode === "cards" ? (
                <Button
                  variant="outline"
                  className="mt-8 self-start"
                  onClick={() => {
                    saveWorkspace({ ...workspace, cards: { ...session, revealed: !revealed } });
                    pulse();
                  }}
                >
                  <Rotate3D />
                  {revealed ? "Show question" : "Reveal answer"}
                </Button>
              ) : null}
            </div>
            {mode === "quiz" ? (
              <div className="mt-4 space-y-3">
                {question.options.map((option, answerIndex) => (
                  <Button
                    key={option}
                    variant="outline"
                    className="answer-option"
                    data-state={
                      selected === null
                        ? "idle"
                        : answerIndex === question.answer
                          ? "correct"
                          : selected === answerIndex
                            ? "incorrect"
                            : "idle"
                    }
                    disabled={selected !== null}
                    onClick={() => {
                      if (selected !== null) { return; }
                      saveWorkspace({ ...workspace, quiz: { ...session, selected: answerIndex, score: score + (answerIndex === question.answer ? 1 : 0) } });
                      pulse();
                    }}
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded border border-border text-xs">
                      {String.fromCodePoint(65 + answerIndex)}
                    </span>
                    <span className="flex-1">{option}</span>
                    {selected !== null && answerIndex === question.answer ? (
                      <Check />
                    ) : selected === answerIndex ? (
                      <X />
                    ) : null}
                  </Button>
                ))}
              </div>
            ) : null}
            {mode === "quiz" && selected !== null ? (
              <div className="mt-5 border-l-2 border-primary bg-card p-5">
                <p className="mb-2 font-semibold">
                  {selected === question.answer ? "Correct." : "Not quite."}
                </p>
                <h3 className="mb-2 text-sm font-semibold text-olive">Why the correct answer is right</h3>
                <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{question.explanations[question.answer]}</p>
                <p className="eyebrow mb-2">{source.short} Guidelines · {source.edition} · Page {question.page}</p>
                <blockquote className="text-sm leading-relaxed text-muted-foreground">
                  “{question.quote}”
                </blockquote>
                <div className="mt-3">
                  <SourceViewer pageNumbers={[question.page]} compact />
                </div>
                <div className="mt-5 border-t border-border pt-5">
                  <h3 className="mb-3 text-sm font-semibold">Why the other answers are incorrect</h3>
                  <ul className="space-y-4">
                    {question.options.map((option, optionIndex) => optionIndex === question.answer ? null : <li key={option}>
                      <p className="mb-1 text-sm font-medium">{String.fromCodePoint(65 + optionIndex)}. {option}</p>
                      <p className="text-sm leading-relaxed text-muted-foreground">{question.explanations[optionIndex]}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{source.short} Guidelines · Page {question.page}</p>
                    </li>)}
                  </ul>
                </div>
                <Button className="mt-5" onClick={() => { next(); }}>
                  {index === questions.length - 1 ? "Finish session" : "Next question"}
                  <ArrowRight />
                </Button>
              </div>
            ) : null}
            {mode === "cards" && revealed ? (
              <div className="mt-5 flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => { next(); }}>
                  <X />
                  Keep practicing
                </Button>
                <Button
                  onClick={() => {
                    next(score + 1);
                  }}
                >
                  <Check />I recalled it
                </Button>
                <SourceViewer pageNumbers={[question.page]} compact />
              </div>
            ) : null}
          </>
        )}
        </fieldset>
        {workspace.results.length > 0 ? <div className="mt-8 border-t border-border pt-5">
          <h2 className="eyebrow mb-3">Previous sessions</h2>
          <ul className="space-y-2">
            {workspace.results.toReversed().map((result, resultIndex) => <li key={`${result.completedAt}-${resultIndex}`} className="flex flex-wrap justify-between gap-2 text-sm">
              <span className="text-muted-foreground">{result.mode === "quiz" ? "Self-Quiz" : "Flashcards"} · {result.completedAt.slice(0, 10)}</span>
              <strong className="text-primary">{result.score} / {result.total}</strong>
            </li>)}
          </ul>
        </div> : null}
      </section>
    </>
  );
}
