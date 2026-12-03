import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../../../test/render";
import { RentalTimePicker } from "./rental-time-picker";
import type { HourAvailability } from "../../booking-dto";

const slot = (hour: string, bookable: boolean) => ({ hour, sharedRiders: 0, exclusiveLiftsUsed: 0, bookable }) as HourAvailability;

function setup(props: Partial<React.ComponentProps<typeof RentalTimePicker>> = {}) {
   const onSelectHour = vi.fn();
   const onDurationChange = vi.fn();
   renderWithProviders(
      <RentalTimePicker
         loading={false}
         availability={[slot("09:00:00", true), slot("10:00:00", false), slot("11:00:00", true)]}
         startHour={11}
         duration={2}
         maxDuration={3}
         onSelectHour={onSelectHour}
         onDurationChange={onDurationChange}
         {...props}
      />,
   );
   return { onSelectHour, onDurationChange };
}

describe("RentalTimePicker", () => {
   it("marks free, full and selected slots", () => {
      setup();
      const free = screen.getByRole("button", { name: "09:00" });
      const full = screen.getByRole("button", { name: "10:00" });
      const selected = screen.getByRole("button", { name: "11:00" });
      expect(free).toBeEnabled();
      expect(free).toHaveAttribute("aria-pressed", "false");
      expect(full).toBeDisabled();
      expect(full).toHaveAttribute("aria-pressed", "false");
      expect(selected).toHaveAttribute("aria-pressed", "true");
   });

   it("calls the handler for a free slot but not for a full one", async () => {
      const { onSelectHour } = setup();
      await userEvent.click(screen.getByRole("button", { name: "10:00" }));
      expect(onSelectHour).not.toHaveBeenCalled();
      await userEvent.click(screen.getByRole("button", { name: "09:00" }));
      expect(onSelectHour).toHaveBeenCalledWith(9, true);
   });

   it("shows the loading text instead of slots", () => {
      setup({ loading: true });
      expect(screen.getByText("booking.liftRental.availabilityLoading")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "09:00" })).not.toBeInTheDocument();
   });

   it("steppers change duration by click and keyboard within bounds", async () => {
      const { onDurationChange } = setup();
      const minus = screen.getByRole("button", { name: "booking.liftRental.durationDecrease" });
      const plus = screen.getByRole("button", { name: "booking.liftRental.durationIncrease" });
      await userEvent.click(plus);
      expect(onDurationChange).toHaveBeenLastCalledWith(3);
      minus.focus();
      await userEvent.keyboard("{Enter}");
      expect(onDurationChange).toHaveBeenLastCalledWith(1);
   });

   it("disables the steppers at the limits", () => {
      setup({ duration: 1 });
      expect(screen.getByRole("button", { name: "booking.liftRental.durationDecrease" })).toBeDisabled();
   });

   it("disables the plus stepper at maxDuration", () => {
      setup({ duration: 3 });
      expect(screen.getByRole("button", { name: "booking.liftRental.durationIncrease" })).toBeDisabled();
   });
});
