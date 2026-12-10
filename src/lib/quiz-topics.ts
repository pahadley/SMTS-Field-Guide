import { skillCards } from "@/data/skills";
import { scenarioQuestions } from "@/data/quizzes";
import { sources } from "./sources";
import type { SourceId } from "./sources";

export interface QuizTopic {
  readonly id: string;
  readonly title: string;
  readonly group: string;
  readonly count: number;
}

export function quizTopics(source: SourceId): ReadonlyArray<QuizTopic> {
  const guideline = sources[source];
  const sections = guideline.protocols.map((protocol) => ({
    id: `section:${protocol.id}`,
    title: protocol.title,
    group: guideline.phases.find((phase) => phase.id === protocol.phase)?.label ?? guideline.short,
  }));
  // Uploaded Skill Cards are TCCC-CMC sources, not PCC-specific cards.
  const cards = source === "tccc" ? skillCards.map((card) => ({ id: `skill:${card.skillId}`, title: card.title, group: "Skill Cards" })) : [];
  return [...sections, ...cards].map((topic) => ({ id: topic.id, title: topic.title, group: topic.group, count: scenarioQuestions.filter((question) => question.source === source && question.topicId === topic.id).length }));
}