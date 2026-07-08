import styles from "../BookingChat.module.css";

interface BackButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function BackButton({ onClick, disabled }: BackButtonProps) {
  return (
    <button
      type="button"
      className={styles.backButton}
      onClick={onClick}
      disabled={disabled}
    >
      ← Назад
    </button>
  );
}
