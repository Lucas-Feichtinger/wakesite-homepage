import { useState } from "react";
import type { TicketGear } from "./booking-details/booking-price-preview";

const DEFAULT_TICKET: TicketGear = {
   board: "none",
   wetsuit: false,
   ticketType: "ADULT",
};

/** Manages a per-ticket gear list capped at `maxCount`; ticket count is derived from the list length. */
export function useTicketsGear(maxCount: number) {
   const [ticketsGear, setTicketsGear] = useState<TicketGear[]>([
      DEFAULT_TICKET,
   ]);

   function handleTicketCountChange(value: number) {
      const clamped = Math.min(maxCount, Math.max(1, value));
      setTicketsGear((prev) => {
         if (clamped <= prev.length) return prev.slice(0, clamped);
         return [
            ...prev,
            ...Array.from({ length: clamped - prev.length }, () => ({
               ...DEFAULT_TICKET,
            })),
         ];
      });
   }

   function handleTicketGearChange(index: number, patch: Partial<TicketGear>) {
      setTicketsGear((prev) =>
         prev.map((ticket, i) =>
            i === index ? { ...ticket, ...patch } : ticket,
         ),
      );
   }

   return {
      ticketsGear,
      ticketCount: ticketsGear.length,
      handleTicketCountChange,
      handleTicketGearChange,
   };
}
