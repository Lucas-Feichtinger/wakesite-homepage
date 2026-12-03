import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "../../../../test/render";
import { bookingSessionApi } from "../../booking-api";
import { LiftRentalPicker } from "./lift-rental-picker";

vi.mock("../../booking-api", () => ({
   bookingSessionApi: { getRentalAvailabilityRange: vi.fn() },
}));

const getRange = vi.mocked(bookingSessionApi.getRentalAvailabilityRange);

// Fixed "now" mid-month so LIMITED (10th) and FULL (11th) are future days of the current month.
const NOW = new Date(2030, 0, 5, 12, 0);

const RESOURCES = {
   "booking.calendar.weekdaysShort": ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
} as unknown as Record<string, string>;

const dayButton = (n: number) =>
   screen.getAllByRole("button").find((b) => b.textContent === String(n))!;

describe("LiftRentalPicker", () => {
   beforeEach(() => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(NOW);
      getRange.mockResolvedValue([
         { date: "2030-01-10", status: "LIMITED" },
         { date: "2030-01-11", status: "FULL" },
      ] as never);
   });

   afterEach(() => {
      vi.useRealTimers();
      vi.clearAllMocks();
   });

   async function renderLoaded() {
      renderWithProviders(<LiftRentalPicker />, { resources: RESOURCES });
      await waitFor(() => expect(dayButton(11)).toBeDisabled());
   }

   it("LIMITED day shows a mobile dot and a desktop-only icon, and stays enabled", async () => {
      await renderLoaded();
      const btn = dayButton(10);
      expect(btn).toBeEnabled();
      const dot = btn.querySelector("span.bg-status-few-dot");
      expect(dot).not.toBeNull();
      expect(dot).toHaveClass("sm:hidden");
      expect(btn.querySelector("svg")).toHaveClass("hidden", "sm:block");
   });

   it("FULL day shows a mobile dot and a desktop-only icon, and is disabled", async () => {
      await renderLoaded();
      const btn = dayButton(11);
      expect(btn).toBeDisabled();
      const dot = btn.querySelector("span.bg-status-full-dot");
      expect(dot).not.toBeNull();
      expect(dot).toHaveClass("sm:hidden");
      expect(btn.querySelector("svg")).toHaveClass("hidden", "sm:block");
   });
});
