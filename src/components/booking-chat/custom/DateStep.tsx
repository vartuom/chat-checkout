import { useMemo, useState } from "react";
import type { StepComponentProps } from "../types";
import { formatBookingDateLabel } from "../utils/formatDate";
import { ChatButton, ChatButtonGroup } from "../ui/ChatButton";
import { Modal } from "../ui/Modal";
import styles from "../BookingChat.module.css";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function getCalendarDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const days: (Date | null)[] = [];

  for (let i = 0; i < startOffset; i++) days.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(new Date(year, month, d));
  }
  return days;
}

function DatePicker({
  selected,
  onSelect,
}: {
  selected: Date | null;
  onSelect: (date: Date) => void;
}) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [viewDate, setViewDate] = useState(() => new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const days = getCalendarDays(year, month);

  const monthLabel = viewDate.toLocaleDateString("ru-RU", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className={styles.calendar}>
      <div className={styles.calendarNav}>
        <button
          type="button"
          className={styles.calendarNavButton}
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          aria-label="Предыдущий месяц"
        >
          ‹
        </button>
        <span className={styles.calendarMonth}>{monthLabel}</span>
        <button
          type="button"
          className={styles.calendarNavButton}
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          aria-label="Следующий месяц"
        >
          ›
        </button>
      </div>
      <div className={styles.calendarWeekdays}>
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className={styles.calendarGrid}>
        {days.map((day, i) => {
          if (!day) return <span key={`empty-${i}`} />;
          const isPast = day < today;
          const isSelected =
            selected && day.toDateString() === selected.toDateString();
          return (
            <button
              key={day.toISOString()}
              type="button"
              className={`${styles.calendarDay} ${
                isSelected ? styles.calendarDaySelected : ""
              }`}
              disabled={isPast}
              onClick={() => onSelect(day)}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DateStep({ onComplete }: StepComponentProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [pickedDate, setPickedDate] = useState<Date | null>(null);

  const selectToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    onComplete("Сегодня", { preferredDate: today });
  };

  const selectTomorrow = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    onComplete("Завтра", { preferredDate: tomorrow });
  };

  const confirmPickedDate = () => {
    if (!pickedDate) return;
    setModalOpen(false);
    onComplete(formatBookingDateLabel(pickedDate), { preferredDate: pickedDate });
  };

  return (
    <>
      <ChatButtonGroup>
        <ChatButton variant="primary" onClick={selectToday}>
          Сегодня
        </ChatButton>
        <ChatButton onClick={selectTomorrow}>Завтра</ChatButton>
        <ChatButton onClick={() => setModalOpen(true)}>Изменить дату</ChatButton>
      </ChatButtonGroup>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Выберите дату"
      >
        <DatePicker selected={pickedDate} onSelect={setPickedDate} />
        <div className={styles.modalFooter}>
          <ChatButton
            variant="primary"
            onClick={confirmPickedDate}
            disabled={!pickedDate}
          >
            Выбрать
          </ChatButton>
        </div>
      </Modal>
    </>
  );
}
