import protocols from "./pcc-protocols.json";
import type { Protocol, Question } from "./guide";

export const pccPhases: ReadonlyArray<{ id: string; label: string; short: string }> = [
  { id: "foundations", label: "PCC Foundations", short: "Foundations" },
  { id: "march", label: "MARC2H3", short: "MARC2H3" },
  { id: "paws", label: "PAWS-L", short: "PAWS-L" },
];

export const pccGuide: ReadonlyArray<Protocol> = protocols;

export const pccQuestions: ReadonlyArray<Question> = [
  {
    topic: "Massive hemorrhage",
    prompt: "In the PCC role-based guidance for massive hemorrhage, when should tourniquet conversion be considered?",
    options: ["Within the first 30 minutes", "> 2 hours but before 6 hours", "Only after 6 hours"],
    answer: 1,
    quote: "Consider tourniquet conversion (> 2 hours but before 6 hours).",
    page: 11,
    explanations: [
      "Incorrect: the guideline gives a window of more than 2 hours but before 6 hours, not the first 30 minutes.",
      "Correct: the Massive Hemorrhage table lists “Consider tourniquet conversion (> 2 hours but before 6 hours).”",
      "Incorrect: the stated window ends before 6 hours, so waiting until after 6 hours falls outside it.",
    ],
  },
  {
    topic: "Massive hemorrhage",
    prompt: "Which resuscitation endpoint does the PCC hemorrhage guidance list as “best”?",
    options: ["Palpable radial pulse or improved mental status", "SBP > 90 mmHg", "SBP between 100-110 mmHg"],
    answer: 2,
    quote: "best: SBP between 100-110 mmHg",
    page: 11,
    explanations: [
      "Incorrect as “best”: a palpable radial pulse or improved mental status is listed as the minimum endpoint.",
      "Incorrect as “best”: SBP > 90 mmHg is listed as the “better” endpoint.",
      "Correct: the guideline lists “best: SBP between 100-110 mmHg” as the resuscitation endpoint.",
    ],
  },
  {
    topic: "Massive hemorrhage",
    prompt: "What urine output goal is given when establishing a Foley catheter?",
    options: ["> ½ ml/kg per hour", "> 2 ml/kg per hour", "No urine output goal is given"],
    answer: 0,
    quote: "Establish Foley catheter with goal Urine Output (UOP) of > ½ ml/kg per hour.",
    page: 12,
    explanations: [
      "Correct: the guideline sets a goal Urine Output (UOP) of > ½ ml/kg per hour.",
      "Incorrect: the stated goal is > ½ ml/kg per hour, not > 2 ml/kg per hour.",
      "Incorrect: the guideline explicitly gives a goal of > ½ ml/kg per hour.",
    ],
  },
  {
    topic: "Airway management",
    prompt: "What should be used anytime you are using a bag valve mask?",
    options: ["A nasal pharyngeal airway only", "Positive end-expiratory pressure (PEEP) valves", "An active heating blanket"],
    answer: 1,
    quote: "Positive end-expiratory pressure (PEEP) valves should be used anytime you are using a bag valve mask.",
    page: 13,
    explanations: [
      "Incorrect: an NPA is listed as a separate airway step; the bag valve mask rule names PEEP valves.",
      "Correct: the Airway Management table states PEEP valves should be used anytime you are using a bag valve mask.",
      "Incorrect: active heating blankets belong to hypothermia management, not bag valve mask use.",
    ],
  },
  {
    topic: "Hypothermia",
    prompt: "Where should an active heating blanket be placed on the casualty?",
    options: [
      "Directly on the skin over areas under pressure",
      "On the casualty’s anterior torso and under the arms in the axillae",
      "Only on the feet and hands",
    ],
    answer: 1,
    quote: "Place an active heating blanket on the casualty’s anterior torso and under the arms in the axillae.",
    page: 22,
    explanations: [
      "Incorrect: the guideline cautions DO NOT place any active external heating directly on the skin or in areas of skin which are under pressure.",
      "Correct: the Hypothermia table specifies the anterior torso and under the arms in the axillae.",
      "Incorrect: the guideline specifies the anterior torso and the axillae, not only the feet and hands.",
    ],
  },
  {
    topic: "Hyperthermia",
    prompt: "What does heat stroke require?",
    options: ["Immediate cooling", "Replacement of fluids and electrolytes only", "Acetaminophen, aspirin or ibuprofen"],
    answer: 0,
    quote: "Heat stroke requires immediate cooling.",
    page: 24,
    explanations: [
      "Correct: the Hyperthermia section states heat stroke requires immediate cooling.",
      "Incorrect: replacement of fluids and electrolytes is what the guideline says heat exhaustion requires.",
      "Incorrect: the guideline says DO NOT give acetaminophen, aspirin or ibuprofen for hyperthermia, only for fever.",
    ],
  },
  {
    topic: "Head injury / TBI",
    prompt: "At Role 1c, how often should serial neurologic checks including GCS and pupil exam continue?",
    options: ["At least hourly", "Once daily", "Only before evacuation"],
    answer: 0,
    quote: "Continue serial neurologic checks including GCS and pupil exam at least hourly.",
    page: 28,
    explanations: [
      "Correct: the Head Injury/TBI table states to continue these checks at least hourly.",
      "Incorrect: the guideline states at least hourly, not once daily.",
      "Incorrect: the guideline calls for continuing checks at least hourly, not only before evacuation.",
    ],
  },
  {
    topic: "Pain management",
    prompt: "What is the first priority of care related to analgesia and sedation?",
    options: ["Stop awareness", "Manage pain appropriately", "Keep the casualty alive"],
    answer: 2,
    quote: "Keep the casualty alive. DO NOT give analgesia and/or sedation if there are other priorities of care (e.g., hemorrhage control).",
    page: 30,
    explanations: [
      "Incorrect: stop awareness is listed as priority 5.",
      "Incorrect: manage pain appropriately is listed as priority 3.",
      "Correct: priority 1 is to keep the casualty alive and not give analgesia and/or sedation if there are other priorities of care.",
    ],
  },
];
