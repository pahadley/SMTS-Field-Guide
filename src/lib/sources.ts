import { Crosshair, Plane, Stethoscope, PawPrint } from "lucide-react";
import { CrossEmblemIcon } from "@/components/phase-icons";
import type { PhaseIcon } from "@/components/phase-icons";
import tcccPages from "./source-pages.json";
import pccPages from "./pcc-source-pages.json";
import tcccPdf from "@/assets/tccc-guidelines.pdf.asset.json";
import pccPdf from "@/assets/pcc-guidelines.pdf.asset.json";
import { guide, phases, questions } from "./guide";
import type { Protocol, Question } from "./guide";
import { pccGuide, pccPhases, pccQuestions } from "./pcc-guide";

export type SourceId = "tccc" | "pcc";

export interface StudySource {
  readonly id: SourceId;
  readonly short: string;
  readonly name: string;
  readonly edition: string;
  readonly pages: ReadonlyArray<string>;
  readonly pdfUrl: string;
  readonly phases: ReadonlyArray<{ id: string; label: string; short: string }>;
  readonly phaseIcons: ReadonlyArray<PhaseIcon>;
  readonly protocols: ReadonlyArray<Protocol>;
  readonly questions: ReadonlyArray<Question>;
  readonly defaultPhase: string;
}

export const sources: Readonly<Record<SourceId, StudySource>> = {
  tccc: {
    id: "tccc",
    short: "TCCC",
    name: "TCCC Guidelines",
    edition: "01 May 2026",
    pages: tcccPages,
    pdfUrl: tcccPdf.url,
    phases,
    phaseIcons: [Crosshair, CrossEmblemIcon, Plane],
    protocols: guide,
    questions,
    defaultPhase: "fire",
  },
  pcc: {
    id: "pcc",
    short: "PCC",
    name: "Prolonged Casualty Care Guidelines (CPG ID:91)",
    edition: "21 Dec 2021",
    pages: pccPages,
    pdfUrl: pccPdf.url,
    phases: pccPhases,
    phaseIcons: [Crosshair, Stethoscope, PawPrint],
    protocols: pccGuide,
    questions: pccQuestions,
    defaultPhase: "foundations",
  },
};

export const sourceIds: ReadonlyArray<SourceId> = ["tccc", "pcc"];

export function filterSource(source: StudySource, phase: string, search: string): ReadonlyArray<Protocol> {
  const term = search.trim().toLowerCase();
  return source.protocols.filter(
    (item) => (term.length > 0 || item.phase === phase) && `${item.title} ${item.body}`.toLowerCase().includes(term),
  );
}
