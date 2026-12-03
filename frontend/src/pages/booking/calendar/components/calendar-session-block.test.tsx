import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { renderWithProviders } from "../../../../test/render";
import type { SessionCalendarEntry } from "../../models/session-calendar-entry";
import { CalendarSessionBlock } from "./calendar-session-block";

// Fixed "now" (local time) so past/future/running states never depend on the real clock.
const NOW = new Date(2030, 0, 5, 12, 0);
const FUTURE_START = new Date(2030, 0, 8, 18, 30);
const FUTURE_END = new Date(2030, 0, 8, 20, 30);
const PAST_START = new Date(2030, 0, 1, 18, 30);
const PAST_END = new Date(2030, 0, 1, 20, 30);
const TIME_RANGE = "18:30 – 20:30";

const RESOURCES = {
   "booking.calendar.sessionAria": "{{title}}|{{time}}|{{status}}|{{booked}}/{{capacity}}",
};

function makeSession(overrides: Partial<SessionCalendarEntry> = {}): SessionCalendarEntry {
   return {
      id: "s-1",
      title: "Evening Ride",
      sessionType: "SESSION",
      priceAdult: "EUR 25",
      priceChild: "EUR 15",
      startTime: FUTURE_START.toISOString(),
      endTime: FUTURE_END.toISOString(),
      capacity: 10,
      bookedCount: 0,
      status: "ACTIVE",
      isPublic: true,
      createdAt: NOW.toISOString(),
      updatedAt: NOW.toISOString(),
      assignedEmployees: [],
      ...overrides,
   };
}

const pastTimes = {
   startTime: PAST_START.toISOString(),
   endTime: PAST_END.toISOString(),
};

function renderBlock(session: SessionCalendarEntry, rowSpan?: number) {
   return renderWithProviders(
      <Routes>
         <Route path="/" element={<CalendarSessionBlock session={session} rowSpan={rowSpan} />} />
         <Route path="/book/:id" element={<div>booking-page</div>} />
      </Routes>,
      { resources: RESOURCES },
   );
}

const getBlock = () => screen.getByRole("button");

/** Strict accessible name: title|time|statusKey|booked/capacity. */
function ariaName(status: string, booked: number, capacity = 10, time = TIME_RANGE) {
   return `Evening Ride|${time}|booking.calendar.${status}|${booked}/${capacity}`;
}

describe("CalendarSessionBlock", () => {
   beforeEach(() => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(NOW);
   });

   afterEach(() => {
      vi.useRealTimers();
   });

   describe.each([
      ["available", 2],
      ["partial", 6],
   ])("%s session", (_label, booked) => {
      it("is an enabled button that navigates on click", async () => {
         renderBlock(makeSession({ bookedCount: booked }));
         expect(getBlock()).toBeEnabled();
         await userEvent.click(getBlock());
         expect(screen.getByText("booking-page")).toBeInTheDocument();
      });

      it("navigates on Enter", async () => {
         renderBlock(makeSession({ bookedCount: booked }));
         getBlock().focus();
         await userEvent.keyboard("{Enter}");
         expect(screen.getByText("booking-page")).toBeInTheDocument();
      });

      it("navigates on Space", async () => {
         renderBlock(makeSession({ bookedCount: booked }));
         getBlock().focus();
         await userEvent.keyboard(" ");
         expect(screen.getByText("booking-page")).toBeInTheDocument();
      });
   });

   describe("status mapping", () => {
      it("available below 60% (50%)", () => {
         renderBlock(makeSession({ bookedCount: 5 }));
         expect(getBlock()).toHaveAttribute("data-status", "available");
         expect(getBlock()).toHaveAccessibleName(ariaName("statusAvailable", 5));
      });

      it("available with an empty session", () => {
         renderBlock(makeSession({ bookedCount: 0 }));
         expect(getBlock()).toHaveAttribute("data-status", "available");
         expect(getBlock()).toHaveAccessibleName(ariaName("statusAvailable", 0));
      });

      it("partial at exactly 60%", () => {
         renderBlock(makeSession({ bookedCount: 6 }));
         expect(getBlock()).toHaveAttribute("data-status", "partial");
         expect(getBlock()).toHaveAccessibleName(ariaName("statusPartial", 6));
      });

      it("full when booked equals capacity", () => {
         renderBlock(makeSession({ bookedCount: 10 }));
         expect(getBlock()).toHaveAttribute("data-status", "full");
         expect(getBlock()).toHaveAccessibleName(ariaName("statusFull", 10));
      });

      it("full when overbooked", () => {
         renderBlock(makeSession({ bookedCount: 12 }));
         expect(getBlock()).toHaveAttribute("data-status", "full");
         expect(getBlock()).toHaveAccessibleName(ariaName("statusFull", 12));
      });

      it("private for a non-public future session", () => {
         renderBlock(makeSession({ isPublic: false }));
         expect(getBlock()).toHaveAttribute("data-status", "private");
         expect(getBlock()).toHaveAccessibleName(ariaName("statusPrivate", 0));
      });

      it("past for an ended public session", () => {
         renderBlock(makeSession(pastTimes));
         expect(getBlock()).toHaveAttribute("data-status", "past");
         expect(getBlock()).toHaveAccessibleName(ariaName("statusPast", 0));
      });

      it("private wins over past when a session is both", () => {
         renderBlock(makeSession({ isPublic: false, ...pastTimes }));
         expect(getBlock()).toHaveAttribute("data-status", "private");
         expect(getBlock()).toHaveAccessibleName(ariaName("statusPrivate", 0));
      });

      it("past wins over full for an ended, fully booked session", () => {
         renderBlock(makeSession({ bookedCount: 10, ...pastTimes }));
         expect(getBlock()).toHaveAttribute("data-status", "past");
      });

      it("a session running now keeps its booking status and is bookable", () => {
         renderBlock(
            makeSession({
               bookedCount: 6,
               startTime: new Date(2030, 0, 5, 11, 0).toISOString(),
               endTime: new Date(2030, 0, 5, 13, 0).toISOString(),
            }),
         );
         expect(getBlock()).toHaveAttribute("data-status", "partial");
         expect(getBlock()).toBeEnabled();
         expect(getBlock()).toHaveAccessibleName(ariaName("statusPartial", 6, 10, "11:00 – 13:00"));
      });

      it("a session ending exactly now counts as past", () => {
         renderBlock(
            makeSession({
               startTime: new Date(2030, 0, 5, 10, 0).toISOString(),
               endTime: NOW.toISOString(),
            }),
         );
         expect(getBlock()).toHaveAttribute("data-status", "past");
      });
   });

   describe("session status (CANCELLED / COMPLETED / FULL)", () => {
      it("cancelled future public session is disabled, struck through and does not navigate", async () => {
         renderBlock(makeSession({ status: "CANCELLED" }));
         expect(getBlock()).toHaveAttribute("data-status", "cancelled");
         expect(getBlock()).toBeDisabled();
         expect(screen.getByTitle("Evening Ride")).toHaveClass("line-through");
         await userEvent.click(getBlock());
         expect(screen.queryByText("booking-page")).not.toBeInTheDocument();
      });

      it("cancelled wins over private", () => {
         renderBlock(makeSession({ status: "CANCELLED", isPublic: false }));
         expect(getBlock()).toHaveAttribute("data-status", "cancelled");
      });

      it("non-cancelled title has no line-through", () => {
         renderBlock(makeSession());
         expect(screen.getByTitle("Evening Ride")).not.toHaveClass("line-through");
      });

      it("completed session with a future end time is past and disabled", () => {
         renderBlock(makeSession({ status: "COMPLETED" }));
         expect(getBlock()).toHaveAttribute("data-status", "past");
         expect(getBlock()).toBeDisabled();
      });

      it("status FULL with free capacity is full and disabled", () => {
         renderBlock(makeSession({ status: "FULL", bookedCount: 2 }));
         expect(getBlock()).toHaveAttribute("data-status", "full");
         expect(getBlock()).toBeDisabled();
      });

      it("ACTIVE with low bookings stays available and clickable", async () => {
         renderBlock(makeSession({ status: "ACTIVE", bookedCount: 1 }));
         expect(getBlock()).toHaveAttribute("data-status", "available");
         await userEvent.click(getBlock());
         expect(screen.getByText("booking-page")).toBeInTheDocument();
      });
   });

   it("shows booked/capacity and the status word for bookable states", () => {
      renderBlock(makeSession({ bookedCount: 6 }));
      expect(screen.getByText("6/10")).toBeInTheDocument();
      expect(screen.getByText("booking.calendar.statusPartial")).toBeInTheDocument();
   });

   it("renders the session title", () => {
      renderBlock(makeSession());
      expect(screen.getByText("Evening Ride")).toBeInTheDocument();
   });

   it("is disabled and does not navigate when full", async () => {
      renderBlock(makeSession({ bookedCount: 10 }));
      expect(getBlock()).toBeDisabled();
      expect(screen.getByText("10/10")).toBeInTheDocument();
      await userEvent.click(getBlock());
      expect(screen.queryByText("booking-page")).not.toBeInTheDocument();
   });

   it("is disabled when overbooked", () => {
      renderBlock(makeSession({ bookedCount: 12 }));
      expect(getBlock()).toBeDisabled();
   });

   it("is disabled, shows the private label and does not navigate when private", async () => {
      renderBlock(makeSession({ isPublic: false }));
      expect(getBlock()).toBeDisabled();
      expect(screen.getByText("booking.calendar.statusPrivate")).toBeInTheDocument();
      expect(screen.queryByText("0/10")).not.toBeInTheDocument();
      await userEvent.click(getBlock());
      expect(screen.queryByText("booking-page")).not.toBeInTheDocument();
   });

   it("is disabled, shows the past label and does not navigate when already ended", async () => {
      renderBlock(makeSession(pastTimes));
      expect(getBlock()).toBeDisabled();
      expect(screen.getByText("booking.calendar.statusPast")).toBeInTheDocument();
      expect(screen.queryByText("0/10")).not.toBeInTheDocument();
      await userEvent.click(getBlock());
      expect(screen.queryByText("booking-page")).not.toBeInTheDocument();
   });

   it("shows the private label (not past) when a session is both", () => {
      renderBlock(makeSession({ isPublic: false, ...pastTimes }));
      expect(screen.getByText("booking.calendar.statusPrivate")).toBeInTheDocument();
      expect(screen.queryByText("booking.calendar.statusPast")).not.toBeInTheDocument();
   });

   it("shows the price and type label when rowSpan >= 2", () => {
      renderBlock(makeSession(), 2);
      expect(screen.getByText("EUR 25")).toBeInTheDocument();
      expect(screen.getByText("booking.calendar.sessionTypes.session")).toBeInTheDocument();
   });

   it("hides the price and type label when rowSpan is 1", () => {
      renderBlock(makeSession(), 1);
      expect(screen.queryByText("EUR 25")).not.toBeInTheDocument();
      expect(screen.queryByText("booking.calendar.sessionTypes.session")).not.toBeInTheDocument();
      expect(screen.getByText("Evening Ride")).toBeInTheDocument();
   });

   it("shows the price by default (rowSpan defaults to 2)", () => {
      renderBlock(makeSession());
      expect(screen.getByText("EUR 25")).toBeInTheDocument();
   });
});
