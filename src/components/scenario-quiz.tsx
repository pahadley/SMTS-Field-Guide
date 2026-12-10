import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, X, RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SourceViewer } from "@/components/source-viewer";
import { useStudy } from "@/components/study-context";
import { scenarioQuestions } from "@/data/quizzes";
import type { QuizCitation, ScenarioOption } from "@/data/quizzes";
import { answerScenario, newScenarioRun, restoreScenarioRun, scenarioRunKey } from "@/lib/scenario-progress";
import { quizTopics } from "@/lib/quiz-topics";

function Citation({ citation, showOriginal = false }: { readonly citation: QuizCitation; readonly showOriginal?: boolean }): ReactElement {
  return <div className="mt-3 border-l-2 border-primary pl-3">
    <p className="text-xs font-medium text-primary">{citation.document} · {citation.section} · {citation.pages.length === 1 ? "Page" : "Pages"} {citation.pages.join(", ")}</p>
    <blockquote className="mt-2 text-sm leading-relaxed text-muted-foreground">“{citation.quote}”</blockquote>
    {citation.skillId === undefined ? showOriginal ? <div className="mt-2"><SourceViewer pageNumbers={citation.pages} compact /></div> : null : <Button asChild variant="link" size="sm" className="mt-2 px-0"><Link to="/skills/$skillId/" params={{ skillId: citation.skillId }}>Original Skill Card <ArrowRight /></Link></Button>}
  </div>;
}

function Distractor({ option, letter }: { readonly option: ScenarioOption; readonly letter: string }): ReactElement {
  return <details className="border-t border-border py-4">
    <summary className="cursor-pointer text-sm font-semibold leading-relaxed">{letter}. {option.text}</summary>
    <dl className="mt-3 space-y-3 text-sm leading-relaxed">
      <div><dt className="font-semibold">What it is</dt><dd className="mt-1 text-muted-foreground">{option.what}</dd></div>
      <div><dt className="font-semibold">Why it is incorrect here</dt><dd className="mt-1 text-muted-foreground">{option.rationale}</dd></div>
    </dl>
    <Citation citation={option.citation} />
  </details>;
}

export function ScenarioQuiz({ requestedTopic }: { readonly requestedTopic: string }): ReactElement {
  const { source, progress, progressReady, saveProgress, pulse } = useStudy();
  const appliedRequest = useRef("");
  const training = progress.training;
  const topics = quizTopics(source.id);
  const topic = training.topics[source.id];
  const questions = scenarioQuestions.filter((question) => question.source === source.id && (topic === "all" || question.topicId === topic));
  const key = scenarioRunKey(source.id, topic, training.missedOnly);
  const run = restoreScenarioRun(questions, training, training.missedOnly, training.runs[key]);
  const questionId = run.ids[run.index];
  const question = questions.find((item) => item.id === questionId);
  const selected = question === undefined ? undefined : run.answers[question.id];
  const correct = question?.options[question.answer];
  const score = run.ids.filter((id) => {
    const item = scenarioQuestions.find((candidate) => candidate.id === id);
    return item !== undefined && run.answers[id] === item.answer;
  }).length;
  const missed = questions.filter((item) => training.attempts[item.id]?.correct === false).length;
  const completed = questions.filter((item) => training.attempts[item.id] !== undefined).length;
  const readyTopics = topics.filter((item) => item.count === 1).length;

  useEffect(() => {
    if (!progressReady || requestedTopic.length === 0 || appliedRequest.current === requestedTopic || !topics.some((item) => item.id === requestedTopic)) { return; }
    appliedRequest.current = requestedTopic;
    if (topic === requestedTopic) { return; }
    saveProgress({ ...progress, training: { ...training, topics: { ...training.topics, [source.id]: requestedTopic } } });
  }, [requestedTopic, progressReady, source.id, topics, topic, saveProgress, progress, training]);

  function restart(): void {
    saveProgress({ ...progress, training: { ...training, runs: { ...training.runs, [key]: newScenarioRun(questions, training, training.missedOnly) } } });
  }
  return <section className="mx-auto max-w-3xl">
    <fieldset disabled={!progressReady} className="min-w-0">
      <label className="block text-sm font-medium" htmlFor="quiz-topic">Topic</label>
      <select id="quiz-topic" value={topic} onChange={(event) => {
        saveProgress({ ...progress, training: { ...training, topics: { ...training.topics, [source.id]: event.target.value } } });
      }} className="mt-2 w-full rounded-md border border-input bg-card px-3 py-3 text-sm text-foreground">
        <option value="all">All ready topics · {scenarioQuestions.filter((item) => item.source === source.id).length} questions</option>
        {[...new Set(topics.map((item) => item.group))].map((group) => <optgroup key={group} label={group}>
          {topics.filter((item) => item.group === group).map((item) => <option key={item.id} value={item.id} disabled={item.count === 0}>{item.title} · {item.count}/1</option>)}
        </optgroup>)}
      </select>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>{completed}/{questions.length} attempted · {readyTopics}/{topics.length} topics ready</span>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground"><input type="checkbox" checked={training.missedOnly} onChange={(event) => {
          saveProgress({ ...progress, training: { ...training, missedOnly: event.target.checked } });
        }} className="size-4 accent-primary" />Missed questions ({missed})</label>
      </div>
      {question === undefined || correct === undefined ? <div className="py-12 text-center">
        <Trophy className="mx-auto mb-4 size-8 text-primary" />
        <h2 className="font-display text-3xl">{run.ids.length === 0 ? training.missedOnly ? "No missed questions." : "Questions pending." : "Session complete."}</h2>
        {run.ids.length > 0 ? <p className="mt-3 text-muted-foreground">{score}/{run.ids.length} correct</p> : null}
        {questions.length > 0 ? <Button className="mt-6" variant="outline" onClick={restart}><RotateCcw />{training.missedOnly ? "Refresh missed questions" : "Start again"}</Button> : null}
      </div> : <>
        <div className="mb-3 mt-7 flex justify-between gap-3 text-xs text-muted-foreground"><span>{topics.find((item) => item.id === question.topicId)?.title}</span><span className="shrink-0 tabular-nums">{run.index + 1}/{run.ids.length} · {score} correct</span></div>
        <progress value={run.index} max={run.ids.length} className="mb-5 h-1 w-full accent-primary" aria-label="Session progress" />
        <div className="border-l-2 border-primary pl-5">
          <p className="text-base leading-relaxed">{question.scenario}</p>
          <h2 className="mt-4 text-xl font-semibold leading-relaxed">{question.prompt}</h2>
        </div>
        <div className="mt-6 space-y-3">
          {question.options.map((option, index) => <Button key={option.text} variant="outline" className="answer-option" data-state={selected === undefined ? "idle" : index === question.answer ? "correct" : selected === index ? "incorrect" : "idle"} disabled={selected !== undefined} onClick={() => {
            saveProgress({ ...progress, training: answerScenario(training, key, run, question, index) }); pulse();
          }}>
            <span className="flex size-6 shrink-0 items-center justify-center rounded border border-border text-xs">{String.fromCodePoint(65 + index)}</span><span className="min-w-0 flex-1">{option.text}</span>
            {selected !== undefined && index === question.answer ? <Check className="shrink-0" /> : selected === index ? <X className="shrink-0" /> : null}
          </Button>)}
        </div>
        {selected === undefined ? null : <div className="mt-6 border-l-2 border-primary bg-card p-5" aria-live="polite">
          <h3 className="flex items-center gap-2 font-semibold">{selected === question.answer ? <Check className="size-5 text-olive" /> : <X className="size-5 text-destructive" />}{selected === question.answer ? "Correct" : "Incorrect"}</h3>
          <p className="mt-4 text-sm font-semibold">Correct answer: {String.fromCodePoint(65 + question.answer)}. {correct.text}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{question.explanation}</p>
          <Citation citation={correct.citation} showOriginal />
          <h4 className="mb-1 mt-6 text-sm font-semibold">Distractor breakdown</h4>
          {question.options.map((option, index) => index === question.answer ? null : <Distractor key={option.text} option={option} letter={String.fromCodePoint(65 + index)} />)}
          <Button className="mt-4" onClick={() => {
            saveProgress({ ...progress, training: { ...training, runs: { ...training.runs, [key]: { ...run, index: run.index + 1 } } } }); pulse();
          }}>{run.index + 1 === run.ids.length ? "Finish session" : "Next question"}<ArrowRight /></Button>
        </div>}
      </>}
    </fieldset>
  </section>;
}