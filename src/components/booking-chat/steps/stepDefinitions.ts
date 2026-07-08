import { cityHasMetro } from "../api/mockApi";
import type { BookingState, StepDefinition, StepId } from "../types";
import { CityStep } from "../custom/CityStep";
import { DateStep } from "../custom/DateStep";
import { MetroStep } from "../custom/MetroStep";
import { ClinicSearchStep } from "../custom/ClinicSearchStep";
import { ConfirmationStep } from "../custom/ConfirmationStep";

export const STEP_ORDER = ["city", "date", "metro", "clinics"] as const;

export type LinearStepId = (typeof STEP_ORDER)[number];

const LINEAR_STEPS: StepDefinition<LinearStepId>[] = [
  {
    id: "city",
    getQuestion: (state) => `Ваш город ${state.city}?`,
    Component: CityStep,
  },
  {
    id: "date",
    getQuestion: () => "Когда вам удобно прийти на приём?",
    Component: DateStep,
  },
  {
    id: "metro",
    getQuestion: () => "Рядом с каким метро искать клинику?",
    shouldSkip: (state) => !cityHasMetro(state.city),
    Component: MetroStep,
  },
  {
    id: "clinics",
    getQuestion: () => "",
    Component: ClinicSearchStep,
  },
];

const CONFIRMATION_STEP: StepDefinition<"confirmation"> = {
  id: "confirmation",
  getQuestion: () => "",
  Component: ConfirmationStep,
};

const ALL_STEPS: StepDefinition<StepId>[] = [
  ...LINEAR_STEPS,
  CONFIRMATION_STEP,
];

export function getStepDefinition(id: StepId): StepDefinition<StepId> {
  const step = ALL_STEPS.find((s) => s.id === id);
  if (!step) throw new Error(`Unknown step: ${id}`);
  return step;
}

export function getActiveStepIds(state: BookingState): LinearStepId[] {
  return LINEAR_STEPS.filter((step) => !step.shouldSkip?.(state)).map(
    (s) => s.id,
  );
}
