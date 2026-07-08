import { Fragment, useEffect, useMemo, useRef } from "react";
import { useBookingFlowContext } from "./hooks/useBookingFlow";
import { getStepDefinition } from "./steps/stepDefinitions";
import type { StepId } from "./types";
import { ChatMessage } from "./ui/ChatMessage";
import { BackButton } from "./ui/BackButton";
import styles from "./BookingChat.module.css";

function findActiveBotMessageId(
  messages: { id: string; role: string; stepId?: StepId }[],
  activeStepId: StepId,
): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.role === "bot" && msg.stepId === activeStepId) {
      return msg.id;
    }
  }
  return null;
}

export function BookingChat() {
  const value = useBookingFlowContext();
  const {
    messages,
    currentStepId,
    phase,
    canGoBack,
    goBack,
  } = value;

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeStepId: StepId =
    phase === "confirmation" ? "confirmation" : currentStepId;

  const activeBotMessageId = useMemo(() => {
    if (phase === "completed") return null;
    return findActiveBotMessageId(messages, activeStepId);
  }, [messages, activeStepId, phase]);

  const step = getStepDefinition(activeStepId);
  const StepComponent = step.Component;

  const showInlineAtBottom =
    phase !== "completed" && activeBotMessageId === null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentStepId, phase, activeBotMessageId, showInlineAtBottom]);

  const inlineStep = (
    <div className={styles.inlineStep}>
      {canGoBack && <BackButton onClick={goBack} />}
      <StepComponent onComplete={value.completeStep} onBack={goBack} />
    </div>
  );

  return (
    <div className={styles.chat}>
      <div className={styles.messages}>
        {messages.map((message) => (
          <Fragment key={message.id}>
            <ChatMessage message={message} />
            {message.id === activeBotMessageId && inlineStep}
          </Fragment>
        ))}
        {showInlineAtBottom && inlineStep}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
