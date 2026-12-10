import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { ArrowRight, Check, Eye, EyeOff, RotateCcw, Trophy, X } from "lucide-react";
import type { CmcOption, CmcQuestion } from "@/data/cmc";
import { cmcScore, correctCmcOption, createCmcAttempt } from "@/lib/cmc-quiz";
import type { CmcAttemptQuestion } from "@/lib/cmc-quiz";
import { recordCmcAnswer, recordCmcAttempt, recordCmcExam } from "@/lib/cmc-progress";
import { useCmcStudy } from "./cmc-study-context";
import { Button } from "./ui/button";

interface CmcQuizProps {
  readonly questions: ReadonlyArray<CmcQuestion>;
  readonly moduleNumber: number | null;
  readonly shuffleQuestions: boolean;
  readonly scopeLabel: string;
}

function Rationale({ option }: { readonly option: CmcOption }): ReactElement {
  const prefix = "When this WOULD be correct:";
  const differential = option.rationale.startsWith(prefix);
  return (
    <p className="text-sm leading-relaxed text-muted-foreground">
      {differential ? (
        <>
          <strong className="mr-1 text-primary">{prefix}</strong>
          {option.rationale.slice(prefix.length)}
        </>
      ) : option.rationale}
    </p>
  );
}

export function CmcQuiz({ questions, moduleNumber, shuffleQuestions, scopeLabel }: CmcQuizProps): ReactElement {
  const { progress, ready, saveProgress } = useCmcStudy();
  const [attempt, setAttempt] = useState(() => createCmcAttempt(questions, shuffleQuestions, () => 0.5));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Readonly<Record<string, string>>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [inspectAll, setInspectAll] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setAttempt(createCmcAttempt(questions, shuffleQuestions));
  }, [questions, shuffleQuestions]);

  const question: CmcAttemptQuestion | undefined = attempt[index];
  const score = cmcScore(attempt, answers);
  const activeOptionId = inspectedId ?? selectedId;
  const activeOption = question?.options.find((option) => option.id === activeOptionId) ?? null;

  function reset(): void {
    setAttempt(createCmcAttempt(questions, shuffleQuestions));
    setIndex(0);
    setAnswers({});
    setSelectedId(null);
    setInspectedId(null);
    setInspectAll(false);
    setFinished(false);
  }

  function selectOption(option: CmcOption): void {
    if (question === undefined) {
      return;
    }
    if (selectedId !== null) {
      if (inspectAll) {
        setInspectedId(option.id);
      }
      return;
    }
    setSelectedId(option.id);
    setAnswers({ ...answers, [question.id]: option.id });
    if (moduleNumber !== null) {
      saveProgress(recordCmcAnswer(progress, moduleNumber, question.id, option.id));
    }
  }

  function next(): void {
    if (index < attempt.length - 1) {
      setIndex(index + 1);
      setSelectedId(null);
      setInspectedId(null);
      setInspectAll(false);
      return;
    }
    const result = { score, total: attempt.length, completedAt: new Date().toISOString() };
    saveProgress(moduleNumber === null ? recordCmcExam(progress, result) : recordCmcAttempt(progress, moduleNumber, result));
    setFinished(true);
  }

  if (questions.length === 0) {
    return <div className="study-panel text-center text-muted-foreground">No questions are available yet.</div>;
  }

  if (finished) {
    return (
      <div className="study-panel py-12 text-center">
        <Trophy className="mx-auto mb-5 size-10 text-primary" />
        <h2 className="font-display text-4xl">Attempt complete.</h2>
        <p className="my-5 text-muted-foreground">{score} of {attempt.length} correct answers</p>
        <p className="mb-5 text-xs text-muted-foreground">This score is saved on this device.</p>
        <Button onClick={reset}><RotateCcw />Start a new attempt</Button>
      </div>
    );
  }

  if (question === undefined) {
    return <div className="study-panel text-center text-muted-foreground">This attempt could not be loaded.</div>;
  }

  const correct = correctCmcOption(question);
  const selectedCorrect = selectedId === correct.id;

  return (
    <fieldset disabled={!ready} className="min-w-0">
      <div className="mb-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="eyebrow">{scopeLabel} · ELO {question.elo}</span>
        <span>{index + 1} / {attempt.length}</span>
      </div>
      <div className="study-panel cmc-question-panel">
        <span className="eyebrow mb-4">Differential feedback question</span>
        <h2 className="text-xl font-medium leading-relaxed">{question.stem}</h2>
      </div>
      <div className="mt-4 space-y-3">
        {question.options.map((option, optionIndex) => {
          const state = selectedId === null
            ? "idle"
            : option.isCorrect
              ? "correct"
              : selectedId === option.id
                ? "incorrect"
                : activeOptionId === option.id
                  ? "inspected"
                  : "idle";
          return (
            <Button
              key={option.id}
              variant="outline"
              className="answer-option cmc-answer"
              data-state={state}
              aria-pressed={activeOptionId === option.id}
              onClick={() => { selectOption(option); }}
            >
              <span className="flex size-6 shrink-0 items-center justify-center rounded border border-border text-xs">
                {String.fromCodePoint(65 + optionIndex)}
              </span>
              <span className="flex-1">{option.text}</span>
              {selectedId !== null && option.isCorrect ? <Check /> : selectedId === option.id ? <X /> : null}
            </Button>
          );
        })}
      </div>
      {selectedId === null ? null : (
        <div className="cmc-feedback mt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold">{selectedCorrect ? "Correct." : "Not quite."}</p>
            <Button
              variant="outline"
              size="sm"
              aria-pressed={inspectAll}
              onClick={() => {
                setInspectAll(!inspectAll);
                setInspectedId(null);
              }}
            >
              {inspectAll ? <EyeOff /> : <Eye />}
              {inspectAll ? "Hide Other Rationales" : "Inspect All Rationales"}
            </Button>
          </div>
          {inspectAll ? <p className="mt-3 text-xs text-muted-foreground">Tap any answer above to compare when each intervention would be correct.</p> : null}
          {activeOption === null ? null : (
            <div className="mt-4 border-l-2 border-primary pl-4">
              <h3 className="mb-2 text-sm font-semibold text-olive">
                {activeOption.isCorrect ? "Why this answer is correct" : "Differential rationale"}
              </h3>
              <Rationale option={activeOption} />
              <p className="mt-3 text-xs text-muted-foreground">{question.citation}</p>
            </div>
          )}
          <Button className="mt-5" onClick={next}>
            {index === attempt.length - 1 ? "Finish attempt" : "Next question"}
            <ArrowRight />
          </Button>
        </div>
      )}
    </fieldset>
  );
}
