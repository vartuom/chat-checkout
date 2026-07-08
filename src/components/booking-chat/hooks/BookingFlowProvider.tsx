import type { ReactNode } from "react";
import { useBookingFlow } from "./useBookingFlow";

export function BookingFlowProvider({ children }: { children: ReactNode }) {
  const { value, BookingFlowContext } = useBookingFlow();
  return (
    <BookingFlowContext.Provider value={value}>
      {children}
    </BookingFlowContext.Provider>
  );
}
