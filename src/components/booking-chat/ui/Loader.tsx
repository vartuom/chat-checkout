import styles from "../BookingChat.module.css";

interface LoaderProps {
  label?: string;
}

export function Loader({ label = "Загрузка…" }: LoaderProps) {
  return (
    <div className={styles.loader} role="status" aria-live="polite">
      <div className={styles.spinner} />
      <span>{label}</span>
    </div>
  );
}
