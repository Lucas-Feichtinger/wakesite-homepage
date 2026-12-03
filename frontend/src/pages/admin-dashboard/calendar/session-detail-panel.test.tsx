import { beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SessionDetailPanel from "./session-detail-panel";
import { bookingSessionApi } from "../../booking/booking-api";
import type { SessionBookingDetail } from "../../booking/booking-dto";
import type { SessionCalendarEntry } from "../../booking/models/session-calendar-entry";

vi.mock("../../booking/booking-api", () => ({
   bookingSessionApi: {
      getSessionBookings: vi.fn(),
      cancelSessionBooking: vi.fn(),
      findById: vi.fn(),
      remove: vi.fn(),
   },
}));

const api = vi.mocked(bookingSessionApi);

const session: SessionCalendarEntry = {
   id: "s1",
   title: "Morning Ride",
   sessionType: "SESSION",
   priceAdult: "30",
   priceChild: "20",
   startTime: "2030-06-01T10:00:00",
   endTime: "2030-06-01T12:00:00",
   capacity: 12,
   bookedCount: 2,
   status: "ACTIVE",
   isPublic: true,
   createdAt: "2030-01-01T00:00:00",
   updatedAt: "2030-01-01T00:00:00",
   assignedEmployees: [],
};

function booking(id: string, name: string, status = "CONFIRMED"): SessionBookingDetail {
   return {
      bookingId: id,
      contactName: name,
      contactPhone: "123",
      partySize: 1,
      exclusive: false,
      liftPreference: null,
      status,
      createdAt: "2030-01-01T00:00:00",
      tickets: [],
   };
}

// Like the calendar page: a refreshed session replaces the prop, which reloads the bookings.
function Harness({ onBookingsChanged }: { onBookingsChanged: (s: SessionCalendarEntry) => void }) {
   const [current, setCurrent] = useState(session);
   return (
      <SessionDetailPanel
         session={current}
         onClose={vi.fn()}
         onSaved={vi.fn()}
         onBookingsChanged={(s) => {
            onBookingsChanged(s);
            setCurrent({ ...s });
         }}
         onDeleted={vi.fn()}
      />
   );
}

function renderPanel(onBookingsChanged = vi.fn()) {
   render(<Harness onBookingsChanged={onBookingsChanged} />);
   return onBookingsChanged;
}

beforeEach(() => {
   vi.resetAllMocks();
});

describe("SessionDetailPanel booking cancellation", () => {
   it("cancels a confirmed booking via the dialog and reloads bookings", async () => {
      api.getSessionBookings
         .mockResolvedValueOnce([booking("b1", "Alice"), booking("b2", "Bob")])
         .mockResolvedValueOnce([booking("b1", "Alice", "CANCELLED"), booking("b2", "Bob")]);
      api.cancelSessionBooking.mockResolvedValue(undefined as never);
      api.findById.mockResolvedValue(session);
      const onBookingsChanged = renderPanel();

      await screen.findByText("Alice");
      expect(screen.getAllByRole("button", { name: /^Cancel booking of / })).toHaveLength(2);
      await userEvent.click(screen.getByRole("button", { name: "Cancel booking of Alice" }));

      expect(screen.getByText(/Cancel the booking of Alice\?/)).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Cancel booking" }));

      await waitFor(() => expect(api.cancelSessionBooking).toHaveBeenCalledWith("s1", "b1"));
      await waitFor(() => expect(api.getSessionBookings).toHaveBeenCalledTimes(2));
      await waitFor(() => expect(onBookingsChanged).toHaveBeenCalledWith(session));
      expect(await screen.findByText("Cancelled", { selector: "span" })).toBeInTheDocument();
      expect(screen.getAllByRole("button", { name: /^Cancel booking of / })).toHaveLength(1);
   });

   it("does not show a cancel error when only the refresh after a successful cancel fails", async () => {
      api.getSessionBookings.mockResolvedValue([booking("b1", "Alice")]);
      api.cancelSessionBooking.mockResolvedValue(undefined as never);
      api.findById.mockRejectedValue(new Error("boom"));
      renderPanel();

      await userEvent.click(await screen.findByRole("button", { name: "Cancel booking of Alice" }));
      await userEvent.click(screen.getByRole("button", { name: "Cancel booking" }));

      await waitFor(() => expect(api.findById).toHaveBeenCalled());
      expect(screen.queryByText("Failed to cancel booking.")).not.toBeInTheDocument();
      expect(screen.queryByText("boom")).not.toBeInTheDocument();
   });

   it("dismissing the dialog does not call the API", async () => {
      api.getSessionBookings.mockResolvedValue([booking("b1", "Alice")]);
      renderPanel();

      await userEvent.click(await screen.findByRole("button", { name: "Cancel booking of Alice" }));
      const dialogTitle = screen.getByRole("heading", { name: "Cancel booking" });
      await userEvent.click(within(dialogTitle.parentElement!).getByRole("button", { name: "Back" }));

      expect(screen.queryByText(/Cancel the booking of/)).not.toBeInTheDocument();
      expect(api.cancelSessionBooking).not.toHaveBeenCalled();
   });

   it("shows an error when cancelling fails", async () => {
      api.getSessionBookings.mockResolvedValue([booking("b1", "Alice")]);
      api.cancelSessionBooking.mockRejectedValue(new Error("Booking already cancelled"));
      renderPanel();

      await userEvent.click(await screen.findByRole("button", { name: "Cancel booking of Alice" }));
      await userEvent.click(screen.getByRole("button", { name: "Cancel booking" }));

      expect(await screen.findByText("Booking already cancelled")).toBeInTheDocument();
   });

   it("shows a Cancelled badge and no cancel button for a cancelled booking", async () => {
      api.getSessionBookings.mockResolvedValue([booking("b1", "Alice", "CANCELLED")]);
      renderPanel();

      expect(await screen.findByText("Cancelled", { selector: "span" })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /^Cancel booking of / })).not.toBeInTheDocument();
   });

   it("delete confirmation warns that all confirmed bookings will be cancelled", async () => {
      api.getSessionBookings.mockResolvedValue([
         booking("b1", "Alice"),
         booking("b2", "Bob"),
         booking("b3", "Carol", "CANCELLED"),
      ]);
      renderPanel();

      await screen.findByText("Alice");
      await userEvent.click(screen.getByRole("button", { name: "Delete" }));

      expect(screen.getByText(/All 2 bookings will be cancelled/)).toBeInTheDocument();
   });

   it("delete confirmation falls back to a generic warning when the bookings fetch fails", async () => {
      api.getSessionBookings.mockRejectedValue(new Error("down"));
      renderPanel();

      await screen.findByText("No bookings yet.");
      await userEvent.click(screen.getByRole("button", { name: "Delete" }));

      expect(screen.getByText(/All bookings of this session will be cancelled/)).toBeInTheDocument();
   });

   it("delete confirmation has no cascade warning without confirmed bookings", async () => {
      api.getSessionBookings.mockResolvedValue([]);
      renderPanel();

      await screen.findByText("No bookings yet.");
      await userEvent.click(screen.getByRole("button", { name: "Delete" }));

      expect(screen.getByText(/This cannot be undone\./)).toBeInTheDocument();
      expect(screen.queryByText(/bookings will be cancelled/)).not.toBeInTheDocument();
   });
});
