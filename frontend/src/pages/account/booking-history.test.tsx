import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../test/render";
import { BookingHistory } from "./booking-history";
import { bookingSessionApi } from "../booking/booking-api";
import type { BookingHistoryEntry } from "../booking/booking-dto";

vi.mock("../booking/booking-api", () => ({
   bookingSessionApi: {
      getMyBookings: vi.fn(),
      cancelMyBooking: vi.fn(),
   },
}));

const api = vi.mocked(bookingSessionApi);
const future = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

function entry(overrides: Partial<BookingHistoryEntry> = {}): BookingHistoryEntry {
   return {
      bookingId: "b1",
      sessionId: "s1",
      title: "Evening Session",
      sessionType: "SESSION",
      startTime: future(5),
      endTime: future(5),
      location: null,
      partySize: 2,
      exclusive: false,
      status: "CONFIRMED",
      createdAt: future(-1),
      cancellableUntil: future(3),
      ...overrides,
   };
}

beforeEach(() => {
   vi.resetAllMocks();
   api.cancelMyBooking.mockResolvedValue(undefined as never);
});

describe("BookingHistory cancellation", () => {
   it("shows cancel button and free-cancellation text only for entries with cancellableUntil", async () => {
      api.getMyBookings.mockResolvedValue([
         entry(),
         entry({ bookingId: "b2", title: "No window", cancellableUntil: null }),
      ]);
      renderWithProviders(<BookingHistory />);

      await screen.findByText("Evening Session");
      expect(screen.getAllByRole("button", { name: "account.bookings.cancel" })).toHaveLength(1);
      expect(screen.getAllByText("account.bookings.cancelFreeUntil")).toHaveLength(1);
   });

   it("keep closes the inline confirm without calling the API", async () => {
      api.getMyBookings.mockResolvedValue([entry()]);
      renderWithProviders(<BookingHistory />);

      await userEvent.click(await screen.findByRole("button", { name: "account.bookings.cancel" }));
      expect(screen.getByText("account.bookings.cancelConfirm")).toBeInTheDocument();

      expect(screen.getByRole("button", { name: "account.bookings.cancelKeep" })).toHaveFocus();
      await userEvent.click(screen.getByRole("button", { name: "account.bookings.cancelKeep" }));
      expect(screen.getByRole("button", { name: "account.bookings.cancel" })).toHaveFocus();

      expect(screen.queryByText("account.bookings.cancelConfirm")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "account.bookings.cancel" })).toBeInTheDocument();
      expect(api.cancelMyBooking).not.toHaveBeenCalled();
   });

   it("confirm cancels, reloads the list and shows a success status", async () => {
      api.getMyBookings
         .mockResolvedValueOnce([entry()])
         .mockResolvedValueOnce([entry({ status: "CANCELLED", cancellableUntil: null })]);
      renderWithProviders(<BookingHistory />);

      await userEvent.click(await screen.findByRole("button", { name: "account.bookings.cancel" }));
      await userEvent.click(screen.getByRole("button", { name: "account.bookings.cancelConfirmYes" }));

      await waitFor(() => expect(api.cancelMyBooking).toHaveBeenCalledWith("b1"));
      await waitFor(() => expect(api.getMyBookings).toHaveBeenCalledTimes(2));
      expect(await screen.findByRole("status")).toHaveTextContent("account.bookings.cancelSuccess");
      expect(screen.getByText("account.bookings.statusCancelled")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "account.bookings.cancel" })).not.toBeInTheDocument();
   });

   it("shows an error alert when cancelling fails and does not reload", async () => {
      api.getMyBookings.mockResolvedValue([entry()]);
      api.cancelMyBooking.mockRejectedValue(new Error("Too late to cancel"));
      renderWithProviders(<BookingHistory />);

      await userEvent.click(await screen.findByRole("button", { name: "account.bookings.cancel" }));
      await userEvent.click(screen.getByRole("button", { name: "account.bookings.cancelConfirmYes" }));

      expect(await screen.findByRole("alert")).toHaveTextContent("Too late to cancel");
      expect(api.getMyBookings).toHaveBeenCalledTimes(1);
      expect(screen.queryByText("account.bookings.cancelConfirm")).not.toBeInTheDocument();
   });

   it("shows the by-phone note for an upcoming confirmed session booking without cancellableUntil", async () => {
      api.getMyBookings.mockResolvedValue([entry({ cancellableUntil: null })]);
      renderWithProviders(<BookingHistory />);

      expect(await screen.findByText("account.bookings.cancelByPhone")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "account.bookings.cancel" })).not.toBeInTheDocument();
   });

   it("shows neither button nor phone note for a cancelled booking", async () => {
      api.getMyBookings.mockResolvedValue([entry({ status: "CANCELLED", cancellableUntil: null })]);
      renderWithProviders(<BookingHistory />);

      await screen.findByText("account.bookings.statusCancelled");
      expect(screen.queryByRole("button", { name: "account.bookings.cancel" })).not.toBeInTheDocument();
      expect(screen.queryByText("account.bookings.cancelByPhone")).not.toBeInTheDocument();
   });

   it("shows neither button nor phone note for a product order (sessionId null)", async () => {
      api.getMyBookings.mockResolvedValue([
         entry({ sessionId: null, startTime: null, endTime: null, cancellableUntil: null, title: "Shop order" }),
      ]);
      renderWithProviders(<BookingHistory />);

      await screen.findByText("Shop order");
      expect(screen.queryByRole("button", { name: "account.bookings.cancel" })).not.toBeInTheDocument();
      expect(screen.queryByText("account.bookings.cancelByPhone")).not.toBeInTheDocument();
   });
});

describe("BookingHistory grouping", () => {
   const titles = () => screen.getAllByRole("listitem").map((li) => li.querySelector("p")?.textContent);

   it("orders upcoming ascending with undated orders last, and past descending", async () => {
      api.getMyBookings.mockResolvedValue([
         entry({ bookingId: "u2", title: "Up later", startTime: future(9) }),
         entry({ bookingId: "o1", title: "Shop order", sessionId: null, startTime: null, endTime: null }),
         entry({ bookingId: "p1", title: "Past older", startTime: future(-10) }),
         entry({ bookingId: "u1", title: "Up soon", startTime: future(2) }),
         entry({ bookingId: "p2", title: "Past newer", startTime: future(-2) }),
      ]);
      renderWithProviders(<BookingHistory />);

      await screen.findByText("Up soon");
      expect(titles()).toEqual(["Up soon", "Up later", "Shop order", "Past newer", "Past older"]);
      const headings = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
      expect(headings).toEqual(["account.bookings.upcoming", "account.bookings.past"]);
   });

   it("renders only the upcoming heading when there are no past entries", async () => {
      api.getMyBookings.mockResolvedValue([entry()]);
      renderWithProviders(<BookingHistory />);

      await screen.findByText("Evening Session");
      expect(screen.getByRole("heading", { name: "account.bookings.upcoming" })).toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: "account.bookings.past" })).not.toBeInTheDocument();
   });

   it("renders only the past heading when there are no upcoming entries", async () => {
      api.getMyBookings.mockResolvedValue([entry({ startTime: future(-3), cancellableUntil: null })]);
      renderWithProviders(<BookingHistory />);

      await screen.findByText("Evening Session");
      expect(screen.getByRole("heading", { name: "account.bookings.past" })).toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: "account.bookings.upcoming" })).not.toBeInTheDocument();
   });
});
