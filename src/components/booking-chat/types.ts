import type { ComponentType } from "react";

export type StepId = "city" | "date" | "metro" | "clinics" | "confirmation";

export type FlowPhase = "steps" | "confirmation" | "completed";

export interface BookingState {
  city: string;
  preferredDate: Date | null;
  metro: string | null;
  selectedClinic: Clinic | null;
  selectedTime: string | null;
}

export interface ChatMessage {
  id: string;
  role: "bot" | "user";
  content: string;
  stepId?: StepId;
}

export interface CityOption {
  id: string;
  name: string;
  hasMetro: boolean;
}

export interface MetroStation {
  id: string;
  name: string;
  line: string;
}

export interface Clinic {
  id: string;
  name: string;
  address: string;
  metro?: string;
  rating: number;
  availableSlots?: string[];
}

export interface StepComponentProps {
  onComplete: (userAnswer: string, updates?: Partial<BookingState>) => void;
  onBack: () => void;
}

export interface StepDefinition<T extends StepId = StepId> {
  id: T;
  getQuestion: (state: BookingState) => string;
  shouldSkip?: (state: BookingState) => boolean;
  Component: ComponentType<StepComponentProps>;
}

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}
