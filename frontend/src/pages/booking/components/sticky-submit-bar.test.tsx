import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../../test/render";
import { StickySubmitBar } from "./sticky-submit-bar";

vi.mock("../../../utils/currency", () => ({ formatEuroAmount: (v: number) => `EUR ${v}` }));

describe("StickySubmitBar", () => {
   it("shows the formatted total and a submit button bound to the form", () => {
      renderWithProviders(<StickySubmitBar total={42.5} submitting={false} submitLabel="Book now" formId="booking-form" />);

      expect(screen.getByText("EUR 42.5")).toBeInTheDocument();
      const button = screen.getByRole("button", { name: "Book now" });
      expect(button).toHaveAttribute("type", "submit");
      expect(button).toHaveAttribute("form", "booking-form");
      expect(button).toBeEnabled();
   });

   it("shows the submitting label and disables the button while submitting", () => {
      renderWithProviders(<StickySubmitBar total={10} submitting submitLabel="Book now" formId="f" />);

      const button = screen.getByRole("button", { name: "booking.priceBreakdown.submitting" });
      expect(button).toBeDisabled();
      expect(screen.queryByText("Book now")).not.toBeInTheDocument();
   });
});
