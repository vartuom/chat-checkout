import type { ChatMessage as ChatMessageType } from "../types";
import styles from "../BookingChat.module.css";

interface ChatMessageProps {
  message: ChatMessageType;
}

export function ChatMessage({ message }: ChatMessageProps) {
  return (
    <div
      className={`${styles.message} ${
        message.role === "user" ? styles.messageUser : styles.messageBot
      }`}
    >
      <div className={styles.messageBubble}>{message.content}</div>
    </div>
  );
}
