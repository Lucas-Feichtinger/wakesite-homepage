import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminCalendarPage from "./admin-calendar-page";
import { bookingSessionApi } from "../../booking/booking-api";
import type { SessionBookingDetail } from "../../booking/booking-dto";

vi.mock("../../booking/booking-api", () => ({
   bookingSessionApi: { getSessionBookings: vi.fn(), remove: vi.fn() },
}));

const position = {
   id: "s1",
   title: "Morning Ride",
   startTime: "2030-06-01T10:00:00",
   endTime: "2030-06-01T12:00:00",
   bookedCount: 3,
};

vi.mock("./use-admin-calendar", () => ({
   useAdminCalendar: () => ({
      loading: false,
      error: null,
      setError: vi.fn(),
      weekDays: [],
      timeRows: [],
      positionedSessions: [],
      sessions: [],
      upsertSession: vi.fn(),
      removeSession: vi.fn(),
      dropSession: vi.fn(),
      copyWeekTo: vi.fn(),
      duplicateSession: vi.fn(),
   }),
}));
vi.mock("./admin-calendar-grid", () => ({
   default: ({ onDeleteSession }: { onDeleteSession: (p: typeof position) => void }) => (
      <button onClick={() => onDeleteSession(position)}>open-delete</button>
   ),
}));
vi.mock("./upcoming-special-sessions", () => ({ default: () => null }));

const api = vi.mocked(bookingSessionApi);

function booking(id: string, status: string): SessionBookingDetail {
   return {
      bookingId: id,
      contactName: id,
      contactPhone: "1",
      partySize: 1,
      exclusive: false,
      liftPreference: null,
      status,
      createdAt: "2030-01-01T00:00:00",
      tickets: [],
   };
}

beforeEach(() => vi.resetAllMocks());

describe("AdminCalendarPage delete dialog", () => {
   it("warns with the confirmed booking count", async () => {
      api.getSessionBookings.mockResolvedValue([
         booking("a", "CONFIRMED"),
         booking("b", "CONFIRMED"),
         booking("c", "CANCELLED"),
      ]);
      render(<AdminCalendarPage />);
      await userEvent.click(screen.getByText("open-delete"));

      expect(await screen.findByText(/All 2 bookings will be cancelled and the customers notified\./)).toBeInTheDocument();
   });

   it("falls back to the generic warning when loading bookings fails", async () => {
      api.getSessionBookings.mockRejectedValue(new Error("boom"));
      render(<AdminCalendarPage />);
      await userEvent.click(screen.getByText("open-delete"));

      expect(await screen.findByText(/All bookings of this session will be cancelled/)).toBeInTheDocument();
   });
});
