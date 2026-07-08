import type { BookingState } from "../types";
import { cityHasMetro } from "../api/mockApi";
import { formatBookingDateLabel } from "./formatDate";

export function formatBookingSummary(state: BookingState): string {
  const clinic = state.selectedClinic;
  const dateLabel = state.preferredDate
    ? formatBookingDateLabel(state.preferredDate)
    : "—";

  const lines = [
    "Запись подтверждена!",
    "",
    `Город: ${state.city}`,
    `Дата: ${dateLabel}`,
  ];

  if (cityHasMetro(state.city)) {
    lines.push(`Метро: ${state.metro ?? "Любое"}`);
  }

  if (clinic) {
    lines.push(`Клиника: ${clinic.name}`);
    lines.push(`Адрес: ${clinic.address}`);
    if (clinic.metro) {
      lines.push(`Станция: м. ${clinic.metro}`);
    }
  }

  if (state.selectedTime) {
    lines.push(`Время: ${state.selectedTime}`);
  } else {
    lines.push("Время: ближайшее доступное");
  }

  return lines.join("\n");
}
