import styles from "../BookingChat.module.css";

interface ChatButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
}

export function ChatButton({
  children,
  onClick,
  variant = "secondary",
  disabled = false,
}: ChatButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.chatButton} ${
        variant === "primary" ? styles.chatButtonPrimary : ""
      }`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

interface ChatButtonGroupProps {
  children: React.ReactNode;
}

export function ChatButtonGroup({ children }: ChatButtonGroupProps) {
  return <div className={styles.buttonGroup}>{children}</div>;
}
