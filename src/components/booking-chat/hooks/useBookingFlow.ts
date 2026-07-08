import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  BookingState,
  ChatMessage,
  Clinic,
  FlowPhase,
  StepId,
} from "../types";
import { formatBookingDate } from "../utils/formatDate";
import { formatBookingSummary } from "../utils/formatBookingSummary";
import {
  STEP_ORDER,
  getStepDefinition,
  type LinearStepId,
} from "../steps/stepDefinitions";

const DEFAULT_CITY = "Москва";

const INITIAL_STATE: BookingState = {
  city: DEFAULT_CITY,
  preferredDate: null,
  metro: null,
  selectedClinic: null,
  selectedTime: null,
};

function createMessage(
  role: ChatMessage["role"],
  content: string,
  stepId?: StepId,
): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random()}`,
    role,
    content,
    ...(stepId && { stepId }),
  };
}

function getStateResetForStep(
  targetStepId: LinearStepId,
  currentState: BookingState,
): Partial<BookingState> {
  const targetIndex = STEP_ORDER.indexOf(targetStepId);
  const resets: Partial<BookingState> = {};
  const stateWithResets = () => ({ ...currentState, ...resets });

  for (let i = targetIndex + 1; i < STEP_ORDER.length; i++) {
    const stepId = STEP_ORDER[i];
    const step = getStepDefinition(stepId);
    if (step.shouldSkip?.(stateWithResets())) continue;

    switch (stepId) {
      case "date":
        resets.preferredDate = null;
        break;
      case "metro":
        resets.metro = null;
        break;
      case "clinics":
        resets.selectedClinic = null;
        resets.selectedTime = null;
        break;
    }
  }

  return resets;
}

function findBotMessageIndex(
  messages: ChatMessage[],
  stepId: StepId,
): number {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "bot" && messages[i].stepId === stepId) {
      return i;
    }
  }
  return -1;
}

/** Оставляет вопрос целевого шага, удаляет ответ пользователя и всё ниже. */
function trimMessagesToStep(
  messages: ChatMessage[],
  targetStepId: StepId,
): ChatMessage[] {
  const anchorIndex = findBotMessageIndex(messages, targetStepId);
  if (anchorIndex >= 0) {
    return messages.slice(0, anchorIndex + 1);
  }
  return messages;
}

/** Удаляет выбор клиники и вопрос подтверждения. */
function trimConfirmationMessages(messages: ChatMessage[]): ChatMessage[] {
  const confirmationIndex = findBotMessageIndex(messages, "confirmation");
  if (confirmationIndex < 0) return messages;
  if (confirmationIndex > 0) {
    return messages.slice(0, confirmationIndex - 1);
  }
  return messages.slice(0, confirmationIndex);
}

function getNextStepId(
  currentId: LinearStepId,
  state: BookingState,
): LinearStepId | null {
  const currentIndex = STEP_ORDER.indexOf(currentId);
  for (let i = currentIndex + 1; i < STEP_ORDER.length; i++) {
    const stepId = STEP_ORDER[i];
    const step = getStepDefinition(stepId);
    if (!step.shouldSkip?.(state)) {
      return stepId;
    }
  }
  return null;
}

function getPreviousStepId(
  currentId: LinearStepId,
  state: BookingState,
): LinearStepId | null {
  const currentIndex = STEP_ORDER.indexOf(currentId);
  for (let i = currentIndex - 1; i >= 0; i--) {
    const stepId = STEP_ORDER[i];
    const step = getStepDefinition(stepId);
    if (!step.shouldSkip?.(state)) {
      return stepId;
    }
  }
  return null;
}

export interface BookingFlowContextValue {
  state: BookingState;
  messages: ChatMessage[];
  currentStepId: LinearStepId;
  phase: FlowPhase;
  canGoBack: boolean;
  addUserMessage: (content: string) => void;
  addBotMessage: (content: string) => void;
  completeStep: (userAnswer: string, updates?: Partial<BookingState>) => void;
  goBack: () => void;
  selectClinic: (clinic: Clinic, time?: string) => void;
  confirmBooking: () => void;
  backToClinics: () => void;
  changeTime: () => void;
  restart: () => void;
}

const BookingFlowContext = createContext<BookingFlowContextValue | null>(null);

export function useBookingFlowContext(): BookingFlowContextValue {
  const context = useContext(BookingFlowContext);
  if (!context) {
    throw new Error("useBookingFlowContext must be used within BookingFlowProvider");
  }
  return context;
}

export function useBookingFlow() {
  const [state, setState] = useState<BookingState>(INITIAL_STATE);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentStepId, setCurrentStepId] = useState<LinearStepId>("city");
  const [phase, setPhase] = useState<FlowPhase>("steps");
  const initialized = useRef(false);

  const addUserMessage = useCallback((content: string) => {
    setMessages((prev) => [...prev, createMessage("user", content)]);
  }, []);

  const addBotMessage = useCallback((content: string, stepId?: StepId) => {
    setMessages((prev) => [...prev, createMessage("bot", content, stepId)]);
  }, []);

  const askStepQuestion = useCallback(
    (stepId: LinearStepId, bookingState: BookingState) => {
      const step = getStepDefinition(stepId);
      const question = step.getQuestion(bookingState);
      if (question) {
        addBotMessage(question, stepId);
      }
    },
    [addBotMessage],
  );

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      askStepQuestion("city", INITIAL_STATE);
    }
  }, [askStepQuestion]);

  const completeStep = useCallback(
    (userAnswer: string, updates: Partial<BookingState> = {}) => {
      addUserMessage(userAnswer);
      const nextState = { ...state, ...updates };
      setState(nextState);

      const nextStepId = getNextStepId(currentStepId, nextState);
      if (nextStepId) {
        setCurrentStepId(nextStepId);
        askStepQuestion(nextStepId, nextState);
      }
    },
    [addUserMessage, askStepQuestion, currentStepId, state],
  );

  const goBack = useCallback(() => {
    if (phase === "confirmation") {
      setState((prev) => ({
        ...prev,
        selectedClinic: null,
        selectedTime: null,
      }));
      setPhase("steps");
      setCurrentStepId("clinics");
      setMessages((prev) => trimConfirmationMessages(prev));
      return;
    }

    const prevStepId = getPreviousStepId(currentStepId, state);
    if (prevStepId) {
      setState((prev) => ({ ...prev, ...getStateResetForStep(prevStepId, prev) }));
      setMessages((prev) => trimMessagesToStep(prev, prevStepId));
      setCurrentStepId(prevStepId);
    }
  }, [currentStepId, phase, state]);

  const selectClinic = useCallback(
    (clinic: Clinic, time?: string) => {
      const timeLabel = time ? `, ${time}` : "";
      addUserMessage(`${clinic.name}${timeLabel}`);

      const nextState: BookingState = {
        ...state,
        selectedClinic: clinic,
        selectedTime: time ?? null,
      };
      setState(nextState);
      setPhase("confirmation");

      const dateLabel = nextState.preferredDate
        ? formatBookingDate(nextState.preferredDate)
        : "сегодня";
      const timePart = time ? ` в ${time}` : "";
      addBotMessage(
        `Записываю в эту клинику ${dateLabel}${timePart}. Подтверждаете?`,
        "confirmation",
      );
    },
    [addBotMessage, addUserMessage, state],
  );

  const confirmBooking = useCallback(() => {
    addUserMessage("Да, записать");
    addBotMessage(formatBookingSummary(state));
    setPhase("completed");
  }, [addBotMessage, addUserMessage, state]);

  const restart = useCallback(() => {
    setState({ ...INITIAL_STATE });
    setCurrentStepId("city");
    setPhase("steps");
    const step = getStepDefinition("city");
    setMessages([
      createMessage("bot", step.getQuestion(INITIAL_STATE), "city"),
    ]);
  }, []);

  const backToClinics = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedClinic: null,
      selectedTime: null,
    }));
    setPhase("steps");
    setCurrentStepId("clinics");
    setMessages((prev) => [
      ...trimConfirmationMessages(prev),
      createMessage("user", "Назад к выбору клиник"),
    ]);
  }, []);

  const changeTime = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedClinic: null,
      selectedTime: null,
    }));
    setPhase("steps");
    setCurrentStepId("clinics");
    setMessages((prev) => [
      ...trimConfirmationMessages(prev),
      createMessage("user", "Изменить время"),
    ]);
  }, []);

  const canGoBack = useMemo(() => {
    if (phase === "confirmation") return true;
    return getPreviousStepId(currentStepId, state) !== null;
  }, [currentStepId, phase, state]);

  const value = useMemo<BookingFlowContextValue>(
    () => ({
      state,
      messages,
      currentStepId,
      phase,
      canGoBack,
      addUserMessage,
      addBotMessage,
      completeStep,
      goBack,
      selectClinic,
      confirmBooking,
      backToClinics,
      changeTime,
      restart,
    }),
    [
      state,
      messages,
      currentStepId,
      phase,
      canGoBack,
      addUserMessage,
      addBotMessage,
      completeStep,
      goBack,
      selectClinic,
      confirmBooking,
      backToClinics,
      changeTime,
      restart,
    ],
  );

  return { value, BookingFlowContext };
}
