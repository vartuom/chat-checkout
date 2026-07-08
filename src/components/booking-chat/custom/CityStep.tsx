import { useState } from "react";
import { fetchCities } from "../api/mockApi";
import { useAsyncData } from "../hooks/useAsyncData";
import { useBookingFlowContext } from "../hooks/useBookingFlow";
import type { StepComponentProps } from "../types";
import { ChatButton, ChatButtonGroup } from "../ui/ChatButton";
import { Modal } from "../ui/Modal";
import { Loader } from "../ui/Loader";
import { ErrorState } from "../ui/ErrorState";
import styles from "../BookingChat.module.css";

export function CityStep({ onComplete }: StepComponentProps) {
  const { state } = useBookingFlowContext();
  const [modalOpen, setModalOpen] = useState(false);
  const { data: cities, loading, error, retry } = useAsyncData(
    fetchCities,
    [],
    { enabled: modalOpen },
  );

  const handleSelectCity = (cityName: string) => {
    setModalOpen(false);
    onComplete(cityName, { city: cityName, metro: null });
  };

  return (
    <>
      <ChatButtonGroup>
        <ChatButton variant="primary" onClick={() => onComplete("Да", {})}>
          Да
        </ChatButton>
        <ChatButton onClick={() => setModalOpen(true)}>Нет, изменить</ChatButton>
      </ChatButtonGroup>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Выберите город"
      >
        {loading && <Loader label="Загружаем города…" />}
        {error && <ErrorState message={error} onRetry={retry} />}
        {!loading && !error && cities && (
          <ul className={styles.optionList}>
            {cities.map((city) => (
              <li key={city.id}>
                <button
                  type="button"
                  className={styles.optionItem}
                  onClick={() => handleSelectCity(city.name)}
                >
                  <span>{city.name}</span>
                  {city.name === state.city && (
                    <span className={styles.optionBadge}>текущий</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  );
}
