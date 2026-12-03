import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Tabs, type TabItem } from "./tabs";

const tabs: TabItem[] = [
   { id: "a", label: "Alpha", content: <p>Alpha content</p> },
   { id: "b", label: "Beta", content: <p>Beta content</p> },
   { id: "c", label: "Gamma", content: <p>Gamma content</p> },
];

describe("Tabs", () => {
   it("exposes tablist, tabs and the active tabpanel", () => {
      render(<Tabs tabs={tabs} aria-label="Sections" />);
      expect(screen.getByRole("tablist", { name: "Sections" })).toBeInTheDocument();
      expect(screen.getAllByRole("tab")).toHaveLength(3);
      const panel = screen.getByRole("tabpanel", { name: "Alpha" });
      expect(panel).toHaveTextContent("Alpha content");
      expect(screen.getByRole("tab", { name: "Alpha" })).toHaveAttribute("aria-controls", panel.id);
      // Inactive panels are hidden and render no content.
      expect(screen.queryByText("Beta content")).not.toBeInTheDocument();
   });

   it("selects the first tab by default with roving tabindex", () => {
      render(<Tabs tabs={tabs} />);
      expect(screen.getByRole("tab", { name: "Alpha" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute("aria-selected", "false");
      expect(screen.getByRole("tab", { name: "Alpha" })).toHaveAttribute("tabindex", "0");
      expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute("tabindex", "-1");
   });

   it("honours defaultValue", () => {
      render(<Tabs tabs={tabs} defaultValue="b" />);
      expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("tabpanel", { name: "Beta" })).toHaveTextContent("Beta content");
   });

   it("activates a tab on click and notifies onValueChange", async () => {
      const onValueChange = vi.fn();
      render(<Tabs tabs={tabs} onValueChange={onValueChange} />);
      await userEvent.click(screen.getByRole("tab", { name: "Gamma" }));
      expect(onValueChange).toHaveBeenCalledWith("c");
      expect(screen.getByRole("tab", { name: "Gamma" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByText("Gamma content")).toBeVisible();
   });

   it("ArrowRight / ArrowLeft move focus and activate, wrapping around", async () => {
      render(<Tabs tabs={tabs} />);
      screen.getByRole("tab", { name: "Alpha" }).focus();

      await userEvent.keyboard("{ArrowRight}");
      expect(screen.getByRole("tab", { name: "Beta" })).toHaveFocus();
      expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute("aria-selected", "true");

      await userEvent.keyboard("{ArrowRight}{ArrowRight}");
      expect(screen.getByRole("tab", { name: "Alpha" })).toHaveFocus(); // wrapped

      await userEvent.keyboard("{ArrowLeft}");
      expect(screen.getByRole("tab", { name: "Gamma" })).toHaveFocus(); // wrapped back
      expect(screen.getByRole("tab", { name: "Gamma" })).toHaveAttribute("aria-selected", "true");
   });

   it("Home and End jump to first and last tab", async () => {
      render(<Tabs tabs={tabs} defaultValue="b" />);
      screen.getByRole("tab", { name: "Beta" }).focus();
      await userEvent.keyboard("{End}");
      expect(screen.getByRole("tab", { name: "Gamma" })).toHaveFocus();
      expect(screen.getByRole("tab", { name: "Gamma" })).toHaveAttribute("aria-selected", "true");
      await userEvent.keyboard("{Home}");
      expect(screen.getByRole("tab", { name: "Alpha" })).toHaveFocus();
      expect(screen.getByRole("tab", { name: "Alpha" })).toHaveAttribute("aria-selected", "true");
   });

   it("skips disabled tabs in keyboard navigation and ignores clicks on them", async () => {
      const items: TabItem[] = [
         tabs[0],
         { ...tabs[1], disabled: true },
         tabs[2],
      ];
      const onValueChange = vi.fn();
      render(<Tabs tabs={items} onValueChange={onValueChange} />);
      screen.getByRole("tab", { name: "Alpha" }).focus();
      await userEvent.keyboard("{ArrowRight}");
      expect(screen.getByRole("tab", { name: "Gamma" })).toHaveFocus();

      await userEvent.click(screen.getByRole("tab", { name: "Beta" }));
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledWith("c");
   });

   it("falls back to the first enabled tab when the initial tab is disabled", () => {
      const items: TabItem[] = [{ ...tabs[0], disabled: true }, tabs[1]];
      render(<Tabs tabs={items} defaultValue="a" />);
      expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute("aria-selected", "true");
   });

   it("works controlled: only changes when the parent updates value", async () => {
      const onValueChange = vi.fn();
      const { rerender } = render(<Tabs tabs={tabs} value="a" onValueChange={onValueChange} />);
      await userEvent.click(screen.getByRole("tab", { name: "Beta" }));
      expect(onValueChange).toHaveBeenCalledWith("b");
      expect(screen.getByRole("tab", { name: "Alpha" })).toHaveAttribute("aria-selected", "true");

      rerender(<Tabs tabs={tabs} value="b" onValueChange={onValueChange} />);
      expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute("aria-selected", "true");
   });

   it("keyboard navigation works in a controlled wrapper", async () => {
      function Wrapper() {
         const [v, setV] = useState("a");
         return <Tabs tabs={tabs} value={v} onValueChange={setV} />;
      }
      render(<Wrapper />);
      screen.getByRole("tab", { name: "Alpha" }).focus();
      await userEvent.keyboard("{ArrowRight}");
      expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("tab", { name: "Beta" })).toHaveFocus();
   });
});
