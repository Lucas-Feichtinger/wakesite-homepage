import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../../../test/render";
import { CalendarToolbar } from "./calendar-toolbar";

type Props = Parameters<typeof CalendarToolbar>[0];

function renderToolbar(overrides: Partial<Props> = {}) {
   const props: Props = {
      bookingMode: "calendar",
      onBookingModeChange: vi.fn(),
      selectedFilter: "ALL",
      onFilterChange: vi.fn(),
      rangeLabel: "10.11. - 16.11.",
      onPrev: vi.fn(),
      onNext: vi.fn(),
      ...overrides,
   };
   renderWithProviders(<CalendarToolbar {...props} />);
   return props;
}

const calendarTab = () => screen.getByRole("button", { name: "booking.calendar.calendarTab" });
const rentalTab = () => screen.getByRole("button", { name: "booking.calendar.rentalTab" });
const prevButton = () => screen.getByRole("button", { name: "booking.calendar.prevWeek" });
const nextButton = () => screen.getByRole("button", { name: "booking.calendar.nextWeek" });

describe("CalendarToolbar", () => {
   it("marks the calendar tab pressed in calendar mode", () => {
      renderToolbar({ bookingMode: "calendar" });
      expect(calendarTab()).toHaveAttribute("aria-pressed", "true");
      expect(rentalTab()).toHaveAttribute("aria-pressed", "false");
   });

   it("marks the rental tab pressed in rental mode", () => {
      renderToolbar({ bookingMode: "rental" });
      expect(calendarTab()).toHaveAttribute("aria-pressed", "false");
      expect(rentalTab()).toHaveAttribute("aria-pressed", "true");
   });

   it("calls onBookingModeChange with the chosen mode", async () => {
      const props = renderToolbar({ bookingMode: "calendar" });
      await userEvent.click(rentalTab());
      expect(props.onBookingModeChange).toHaveBeenLastCalledWith("rental");
      await userEvent.click(calendarTab());
      expect(props.onBookingModeChange).toHaveBeenLastCalledWith("calendar");
   });

   it("renders the range label", () => {
      renderToolbar();
      expect(screen.getByText("10.11. - 16.11.")).toBeInTheDocument();
   });

   it("calls onPrev and onNext", async () => {
      const props = renderToolbar();
      await userEvent.click(prevButton());
      await userEvent.click(nextButton());
      expect(props.onPrev).toHaveBeenCalledTimes(1);
      expect(props.onNext).toHaveBeenCalledTimes(1);
   });

   it("respects prevDisabled and nextDisabled", async () => {
      const props = renderToolbar({ prevDisabled: true, nextDisabled: true });
      expect(prevButton()).toBeDisabled();
      expect(nextButton()).toBeDisabled();
      await userEvent.click(prevButton());
      await userEvent.click(nextButton());
      expect(props.onPrev).not.toHaveBeenCalled();
      expect(props.onNext).not.toHaveBeenCalled();
   });

   it("keeps the arrows enabled by default", () => {
      renderToolbar();
      expect(prevButton()).toBeEnabled();
      expect(nextButton()).toBeEnabled();
   });

   it("lists all filter options and reflects the selected one", () => {
      renderToolbar({ selectedFilter: "CAMP" });
      const select = screen.getByRole("combobox", { name: "booking.calendar.filterLabel" });
      expect(select).toHaveValue("CAMP");
      expect(screen.getAllByRole("option").map((o) => o.getAttribute("value"))).toEqual([
         "ALL",
         "SESSION",
         "RENTAL",
         "CAMP",
      ]);
   });

   it("calls onFilterChange with the chosen value", async () => {
      const props = renderToolbar();
      await userEvent.selectOptions(
         screen.getByRole("combobox", { name: "booking.calendar.filterLabel" }),
         "RENTAL",
      );
      expect(props.onFilterChange).toHaveBeenCalledWith("RENTAL");
   });

   it("hides filter, arrows and range label in rental mode", () => {
      renderToolbar({ bookingMode: "rental" });
      expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "booking.calendar.prevWeek" })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "booking.calendar.nextWeek" })).not.toBeInTheDocument();
      expect(screen.queryByText("10.11. - 16.11.")).not.toBeInTheDocument();
   });
});
