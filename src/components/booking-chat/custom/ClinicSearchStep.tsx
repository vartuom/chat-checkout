import { useBookingFlowContext } from "../hooks/useBookingFlow";
import { useAsyncData } from "../hooks/useAsyncData";
import { searchClinics } from "../api/mockApi";
import type { Clinic, StepComponentProps } from "../types";
import { Loader } from "../ui/Loader";
import { ErrorState } from "../ui/ErrorState";
import { EmptyState } from "../ui/EmptyState";
import { ChatButton } from "../ui/ChatButton";
import styles from "../BookingChat.module.css";

function ClinicCard({
  clinic,
  onBook,
  onSelectSlot,
}: {
  clinic: Clinic;
  onBook: (clinic: Clinic) => void;
  onSelectSlot: (clinic: Clinic, time: string) => void;
}) {
  return (
    <article className={styles.clinicCard}>
      <div className={styles.clinicHeader}>
        <h3 className={styles.clinicName}>{clinic.name}</h3>
        <span className={styles.clinicRating}>★ {clinic.rating}</span>
      </div>
      <p className={styles.clinicAddress}>{clinic.address}</p>
      {clinic.metro && (
        <p className={styles.clinicMetro}>м. {clinic.metro}</p>
      )}
      <div className={styles.clinicActions}>
        {clinic.availableSlots && clinic.availableSlots.length > 0 ? (
          clinic.availableSlots.map((slot) => (
            <ChatButton
              key={slot}
              variant="primary"
              onClick={() => onSelectSlot(clinic, slot)}
            >
              {slot}
            </ChatButton>
          ))
        ) : (
          <ChatButton variant="primary" onClick={() => onBook(clinic)}>
            Записаться
          </ChatButton>
        )}
      </div>
    </article>
  );
}

export function ClinicSearchStep(_props: StepComponentProps) {
  const { state, selectClinic } = useBookingFlowContext();

  const { data: clinics, loading, error, retry } = useAsyncData(
    () =>
      searchClinics({
        city: state.city,
        date: state.preferredDate ?? new Date(),
        metro: state.metro,
      }),
    [state.city, state.preferredDate, state.metro],
  );

  if (loading) {
    return <Loader label="Ищем клиники…" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={retry} />;
  }

  if (!clinics || clinics.length === 0) {
    return <EmptyState message="Клиники не найдены. Попробуйте изменить фильтры." />;
  }

  return (
    <div className={styles.clinicList}>
      {clinics.map((clinic) => (
        <ClinicCard
          key={clinic.id}
          clinic={clinic}
          onBook={(c) => selectClinic(c)}
          onSelectSlot={(c, time) => selectClinic(c, time)}
        />
      ))}
    </div>
  );
}
