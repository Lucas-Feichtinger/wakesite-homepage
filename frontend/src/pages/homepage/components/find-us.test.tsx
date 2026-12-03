import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../../test/render";
import FindUs from "./find-us";

describe("FindUs click-to-load map", () => {
   it("shows hint, load button and external link without an iframe before clicking", () => {
      const { container } = renderWithProviders(<FindUs />);

      expect(container.querySelector("iframe")).toBeNull();
      expect(screen.getByText("homepage.findUs.mapHint")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "homepage.findUs.mapLoad" })).toBeInTheDocument();

      const link = screen.getByRole("link", { name: "homepage.findUs.mapOpen" });
      expect(link.getAttribute("href")).toContain("google.com/maps");
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
   });

   it("renders the Google embed iframe and removes the button after clicking load", async () => {
      renderWithProviders(<FindUs />);

      await userEvent.click(screen.getByRole("button", { name: "homepage.findUs.mapLoad" }));

      const iframe = screen.getByTitle("homepage.findUs.mapTitle");
      expect(iframe.tagName).toBe("IFRAME");
      expect(iframe.getAttribute("src")).toMatch(/^https:\/\/www\.google\.com\/maps\/embed/);
      expect(screen.queryByRole("button", { name: "homepage.findUs.mapLoad" })).not.toBeInTheDocument();
      expect(screen.queryByText("homepage.findUs.mapHint")).not.toBeInTheDocument();
   });
});
