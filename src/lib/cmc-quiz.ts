import type { CmcOption, CmcQuestion } from "@/data/cmc";

export type CmcAttemptQuestion = Omit<CmcQuestion, "options"> & { readonly options: ReadonlyArray<CmcOption> };

export function shuffleItems<T>(items: ReadonlyArray<T>, random: () => number): Array<T> {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    const current = shuffled[index];
    const replacement = shuffled[target];
    if (current !== undefined && replacement !== undefined) {
      shuffled[index] = replacement;
      shuffled[target] = current;
    }
  }
  return shuffled;
}

export function createCmcAttempt(questions: ReadonlyArray<CmcQuestion>, shuffleQuestions: boolean, random: () => number = Math.random): ReadonlyArray<CmcAttemptQuestion> {
  const ordered = shuffleQuestions ? shuffleItems(questions, random) : [...questions];
  return ordered.map((question) => Object.assign({}, question, { options: shuffleItems(question.options, random) }));
}

export function correctCmcOption(question: { readonly id: string; readonly options: ReadonlyArray<CmcOption> }): CmcOption {
  const answer = question.options.find((option) => option.isCorrect);
  if (answer === undefined) {
    throw new Error(`${question.id} has no correct answer.`);
  }
  return answer;
}

export function cmcScore(questions: ReadonlyArray<CmcAttemptQuestion>, answers: Readonly<Record<string, string>>): number {
  return questions.filter((question) => answers[question.id] === correctCmcOption(question).id).length;
}
