import { useBookingFlowContext } from "../hooks/useBookingFlow";
import type { StepComponentProps } from "../types";
import { ChatButton, ChatButtonGroup } from "../ui/ChatButton";

export function ConfirmationStep(_props: StepComponentProps) {
  const { confirmBooking, changeTime, backToClinics } = useBookingFlowContext();

  return (
    <ChatButtonGroup>
      <ChatButton variant="primary" onClick={confirmBooking}>
        Да, записать
      </ChatButton>
      <ChatButton onClick={changeTime}>Изменить время</ChatButton>
      <ChatButton onClick={backToClinics}>Назад к выбору клиник</ChatButton>
    </ChatButtonGroup>
  );
}
