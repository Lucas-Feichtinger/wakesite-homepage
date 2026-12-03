import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../test/render";
import AccessDeniedPage from "./access-denied-page";

describe("AccessDeniedPage", () => {
   it("renders the title as a heading", () => {
      renderWithProviders(<AccessDeniedPage />);
      expect(screen.getByRole("heading", { level: 1, name: "accessDeniedPage.title" })).toBeInTheDocument();
   });

   it("links back home and to login", () => {
      renderWithProviders(<AccessDeniedPage />);
      expect(screen.getByRole("link", { name: "accessDeniedPage.backHome" })).toHaveAttribute("href", "/");
      expect(screen.getByRole("link", { name: "accessDeniedPage.login" })).toHaveAttribute("href", "/login");
   });
});
