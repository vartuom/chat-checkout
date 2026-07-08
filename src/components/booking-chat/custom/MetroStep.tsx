import { useState } from "react";
import { fetchMetroStations } from "../api/mockApi";
import { useAsyncData } from "../hooks/useAsyncData";
import { useBookingFlowContext } from "../hooks/useBookingFlow";
import type { StepComponentProps } from "../types";
import { ChatButton, ChatButtonGroup } from "../ui/ChatButton";
import { Modal } from "../ui/Modal";
import { Loader } from "../ui/Loader";
import { ErrorState } from "../ui/ErrorState";
import { EmptyState } from "../ui/EmptyState";
import styles from "../BookingChat.module.css";

export function MetroStep({ onComplete }: StepComponentProps) {
  const { state } = useBookingFlowContext();
  const [modalOpen, setModalOpen] = useState(false);
  const { data: stations, loading, error, retry } = useAsyncData(
    () => fetchMetroStations(state.city),
    [state.city],
    { enabled: modalOpen },
  );

  const handleSelectStation = (stationName: string) => {
    setModalOpen(false);
    onComplete(stationName, { metro: stationName });
  };

  return (
    <>
      <ChatButtonGroup>
        <ChatButton variant="primary" onClick={() => onComplete("Любое", { metro: null })}>
          Любое
        </ChatButton>
        <ChatButton onClick={() => setModalOpen(true)}>Выбрать метро</ChatButton>
      </ChatButtonGroup>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Метро в городе ${state.city}`}
      >
        {loading && <Loader label="Загружаем станции метро…" />}
        {error && <ErrorState message={error} onRetry={retry} />}
        {!loading && !error && stations?.length === 0 && (
          <EmptyState message="Станции метро не найдены" />
        )}
        {!loading && !error && stations && stations.length > 0 && (
          <ul className={styles.optionList}>
            {stations.map((station) => (
              <li key={station.id}>
                <button
                  type="button"
                  className={styles.optionItem}
                  onClick={() => handleSelectStation(station.name)}
                >
                  <span>{station.name}</span>
                  <span className={styles.optionMeta}>{station.line}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  );
}
