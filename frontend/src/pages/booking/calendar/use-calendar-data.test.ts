import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import i18next from "i18next";
import type { SessionCalendarEntry } from "../models/session-calendar-entry";
import { bookingSessionApi } from "../booking-api";
import { useBookingCalendar } from "./use-calendar-data";

vi.mock("../booking-api", () => ({
   bookingSessionApi: { getRange: vi.fn() },
}));

const getRange = vi.mocked(bookingSessionApi.getRange);

const i18n = i18next.createInstance();
void i18n.init({ lng: "en", resources: {} });
const wrapper = ({ children }: { children: ReactNode }) =>
   createElement(I18nextProvider, { i18n }, children);

// Stable Date instances: the hook's effect depends on their identity.
const rangeStart = new Date(2030, 0, 7);
const rangeEnd = new Date(2030, 0, 13);

function session(overrides: Partial<SessionCalendarEntry> = {}): SessionCalendarEntry {
   return {
      id: "s-1",
      title: "Ride",
      sessionType: "SESSION",
      priceAdult: "25",
      priceChild: "15",
      startTime: new Date(2030, 0, 8, 10, 0).toISOString(),
      endTime: new Date(2030, 0, 8, 12, 0).toISOString(),
      capacity: 10,
      bookedCount: 0,
      status: "ACTIVE",
      isPublic: true,
      createdAt: "",
      updatedAt: "",
      assignedEmployees: [],
      ...overrides,
   };
}

describe("useBookingCalendar", () => {
   beforeEach(() => {
      getRange.mockReset();
   });

   it("loads sessions for the ISO date range and exposes them positioned", async () => {
      getRange.mockResolvedValue([session()]);
      const { result } = renderHook(() => useBookingCalendar(rangeStart, rangeEnd), { wrapper });

      expect(result.current.loading).toBe(true);
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(getRange).toHaveBeenCalledWith("2030-01-07", "2030-01-13");
      expect(result.current.error).toBe(false);
      expect(result.current.positionedSessions).toHaveLength(1);
      expect(result.current.positionedSessions[0]).toMatchObject({
         id: "s-1",
         dayIndex: 1,
         startRow: 3,
         rowSpan: 2,
      });
      expect(result.current.weekDays).toHaveLength(7);
   });

   it("sets error and empties sessions when the request fails", async () => {
      getRange.mockRejectedValue(new Error("boom"));
      const { result } = renderHook(() => useBookingCalendar(rangeStart, rangeEnd), { wrapper });

      await waitFor(() => expect(result.current.loading).toBe(false));
      expect(result.current.error).toBe(true);
      expect(result.current.positionedSessions).toEqual([]);
   });

   it("reload refetches and clears the error on success", async () => {
      getRange.mockRejectedValueOnce(new Error("boom")).mockResolvedValueOnce([session()]);
      const { result } = renderHook(() => useBookingCalendar(rangeStart, rangeEnd), { wrapper });
      await waitFor(() => expect(result.current.error).toBe(true));

      act(() => result.current.reload());
      expect(result.current.loading).toBe(true);

      await waitFor(() => expect(result.current.error).toBe(false));
      await waitFor(() => expect(result.current.loading).toBe(false));
      expect(getRange).toHaveBeenCalledTimes(2);
      expect(result.current.positionedSessions).toHaveLength(1);
   });

   it("filters sessions by type", async () => {
      getRange.mockResolvedValue([session({ id: "a" }), session({ id: "b", sessionType: "CAMP" })]);
      const { result } = renderHook(() => useBookingCalendar(rangeStart, rangeEnd), { wrapper });
      await waitFor(() => expect(result.current.positionedSessions).toHaveLength(2));

      act(() => result.current.setSelectedFilter("CAMP"));
      expect(result.current.positionedSessions.map((s) => s.id)).toEqual(["b"]);
   });

   it("puts overlapping sessions into side-by-side lanes", async () => {
      getRange.mockResolvedValue([session({ id: "a" }), session({ id: "b" })]);
      const { result } = renderHook(() => useBookingCalendar(rangeStart, rangeEnd), { wrapper });
      await waitFor(() => expect(result.current.positionedSessions).toHaveLength(2));

      expect(result.current.positionedSessions.map((s) => s.laneCount)).toEqual([2, 2]);
      expect(result.current.positionedSessions.map((s) => s.laneIndex).sort()).toEqual([0, 1]);
   });

   it("drops sessions outside the displayed week", async () => {
      getRange.mockResolvedValue([
         session({
            startTime: new Date(2030, 1, 1, 10).toISOString(),
            endTime: new Date(2030, 1, 1, 12).toISOString(),
         }),
      ]);
      const { result } = renderHook(() => useBookingCalendar(rangeStart, rangeEnd), { wrapper });
      await waitFor(() => expect(result.current.loading).toBe(false));
      expect(result.current.positionedSessions).toEqual([]);
   });

   it("ignores a stale response that resolves after a newer request", async () => {
      let resolveFirst!: (v: SessionCalendarEntry[]) => void;
      let resolveSecond!: (v: SessionCalendarEntry[]) => void;
      getRange
         .mockReturnValueOnce(new Promise((r) => (resolveFirst = r)))
         .mockReturnValueOnce(new Promise((r) => (resolveSecond = r)));

      const nextStart = new Date(2030, 0, 14);
      const nextEnd = new Date(2030, 0, 20);
      const { result, rerender } = renderHook(
         ({ start, end }) => useBookingCalendar(start, end),
         { wrapper, initialProps: { start: rangeStart, end: rangeEnd } },
      );
      rerender({ start: nextStart, end: nextEnd });
      expect(getRange).toHaveBeenCalledTimes(2);
      expect(getRange).toHaveBeenLastCalledWith("2030-01-14", "2030-01-20");

      // Second (current) request resolves first, then the stale first one.
      await act(async () => {
         resolveSecond([
            session({
               id: "second",
               startTime: new Date(2030, 0, 15, 10).toISOString(),
               endTime: new Date(2030, 0, 15, 12).toISOString(),
            }),
         ]);
      });
      await waitFor(() => expect(result.current.loading).toBe(false));
      await act(async () => {
         resolveFirst([session({ id: "first" })]);
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(false);
      expect(result.current.positionedSessions.map((s) => s.id)).toEqual(["second"]);
   });
});
