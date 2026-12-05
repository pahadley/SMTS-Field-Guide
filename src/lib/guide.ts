import protocols from "./protocols.json";

export type Phase = "fire" | "field" | "evac";
export const phases: ReadonlyArray<{ id: Phase; label: string; short: string }> = [
  { id: "fire", label: "Care Under Fire", short: "Under Fire" },
  { id: "field", label: "Tactical Field Care", short: "Field Care" },
  { id: "evac", label: "Tactical Evacuation", short: "Evacuation" },
];

export interface Protocol {
  readonly id: string;
  readonly title: string;
  readonly phase: string;
  readonly body: string;
  readonly pages: ReadonlyArray<number>;
  readonly badge: string;
  readonly tone: string;
}
export const guide: ReadonlyArray<Protocol> = protocols;

export function filterProtocols(phase: Phase, search: string): ReadonlyArray<Protocol> {
  const term = search.trim().toLowerCase();
  return guide.filter(
    (item) => item.phase === phase && `${item.title} ${item.body}`.toLowerCase().includes(term),
  );
}

export function checklistItems(protocol: Protocol): ReadonlyArray<string> {
  return protocol.body
    .split(/\n\s*\n/u)
    .filter((line) => line.trim().length > 0 && !line.startsWith("#"));
}

export interface Question {
  readonly topic: string;
  readonly prompt: string;
  readonly options: ReadonlyArray<string>;
  readonly answer: number;
  readonly quote: string;
  readonly page: number;
}

export const questions: ReadonlyArray<Question> = [
  {
    topic: "Care Under Fire",
    prompt: "During Care Under Fire/Threat, when is airway management generally best performed?",
    options: [
      "During the Tactical Field Care phase",
      "During Prolonged Casualty Care",
      "During Tactical Evacuation Care",
    ],
    answer: 0,
    quote: "Airway management is generally best deferred until the Tactical Field Care phase.",
    page: 1,
  },
  {
    topic: "Massive hemorrhage",
    prompt:
      "Which hemostatic dressing is the CoTCCC dressing of choice for compressible external hemorrhage not amenable to limb tourniquet use?",
    options: ["Celox Gauze", "Combat Gauze", "ChitoGauze"],
    answer: 1,
    quote:
      "For compressible (external) hemorrhage not amenable to limb tourniquet use or as an adjunct to tourniquet removal, use Combat Gauze as the CoTCCC hemostatic dressing of choice.",
    page: 2,
  },
  {
    topic: "Airway management",
    prompt:
      "An unconscious casualty needs positioning for airway management. Which position is specified?",
    options: [
      "Sitting up and/or leaning forward",
      "The supine position",
      "The recovery position, head tilted back; chin away from chest",
    ],
    answer: 2,
    quote:
      "Place unconscious casualty in the recovery position, head tilted back; chin away from chest.",
    page: 3,
  },
  {
    topic: "IV/IO access",
    prompt:
      "Vascular access is needed but not quickly obtainable via the IV route. Which route does the guideline specify?",
    options: ["IO route", "IN route", "PO route"],
    answer: 0,
    quote:
      "If vascular access is needed but not quickly obtainable via the IV route, use the IO route.",
    page: 6,
  },
  {
    topic: "Penetrating eye trauma",
    prompt: "A penetrating eye injury is suspected. Which covering is specified?",
    options: ["A pressure patch", "A rigid eye shield", "A moist, sterile dressing"],
    answer: 1,
    quote: "Cover the eye with a rigid eye shield (NOT a pressure patch).",
    page: 10,
  },
  {
    topic: "Documentation",
    prompt:
      "Where should clinical assessments, treatments, and changes in casualty status be documented?",
    options: [
      "TCCC Card (DD Form 1380)",
      "Combat Wound Medication Pack (CWMP)",
      "Hypothermia Prevention Kit",
    ],
    answer: 0,
    quote:
      "Document clinical assessments, treatments rendered, and changes in the casualty’s status on a TCCC Card (DD Form 1380).",
    page: 14,
  },
];
