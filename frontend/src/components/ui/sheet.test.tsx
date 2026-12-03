import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Sheet } from "./sheet";

// jsdom has no layout, so getClientRects() is always empty and the Sheet's focus trap would
// treat every element as invisible. Pretend everything is rendered.
let rectsSpy: ReturnType<typeof vi.spyOn>;
const originalMatchMedia = window.matchMedia;
beforeEach(() => {
   rectsSpy = vi
      .spyOn(Element.prototype, "getClientRects")
      .mockImplementation(() => [{}] as unknown as DOMRectList);
   // Reduced motion makes framer-motion skip real exit animations (avoids rAF-timing flakiness).
   // Other queries (e.g. the desktop breakpoint) keep matching nothing.
   window.matchMedia = (query: string) =>
      ({ ...originalMatchMedia.call(window, query), matches: query.includes("prefers-reduced-motion") }) as MediaQueryList;
});
afterEach(() => {
   rectsSpy.mockRestore();
   window.matchMedia = originalMatchMedia;
});

function Harness({ onClose }: { onClose?: () => void }) {
   const [open, setOpen] = useState(false);
   return (
      <>
         <button onClick={() => setOpen(true)}>Open sheet</button>
         <button>Outside</button>
         <Sheet
            open={open}
            onClose={() => {
               onClose?.();
               setOpen(false);
            }}
            title="Filters"
            closeLabel="Close sheet"
         >
            <input aria-label="First field" />
            <button>Apply</button>
         </Sheet>
      </>
   );
}

async function openSheet() {
   const trigger = screen.getByRole("button", { name: "Open sheet" });
   await userEvent.click(trigger);
   return trigger;
}

describe("Sheet", () => {
   it("renders nothing when closed", () => {
      render(
         <Sheet open={false} onClose={() => {}} title="Filters" closeLabel="Close sheet">
            body
         </Sheet>,
      );
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
   });

   it("opens as a modal dialog named by its title", async () => {
      render(<Harness />);
      await openSheet();
      const dialog = await screen.findByRole("dialog", { name: "Filters" });
      expect(dialog).toHaveAttribute("aria-modal", "true");
      expect(screen.getByRole("heading", { name: "Filters" })).toBeInTheDocument();
      expect(screen.getByLabelText("First field")).toBeInTheDocument();
   });

   it("closes with the close button", async () => {
      const onClose = vi.fn();
      render(<Harness onClose={onClose} />);
      await openSheet();
      await screen.findByRole("dialog");
      await userEvent.click(screen.getByRole("button", { name: "Close sheet" }));
      expect(onClose).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
   });

   it("closes on Escape", async () => {
      const onClose = vi.fn();
      render(<Harness onClose={onClose} />);
      await openSheet();
      await screen.findByRole("dialog");
      await userEvent.keyboard("{Escape}");
      expect(onClose).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
   });

   it("calls onClose when the backdrop is clicked", async () => {
      const onClose = vi.fn();
      render(
         <Sheet open onClose={onClose} title="Filters" closeLabel="Close sheet">
            body
         </Sheet>,
      );
      await userEvent.click(screen.getByTestId("sheet-backdrop"));
      expect(onClose).toHaveBeenCalledTimes(1);
   });

   it("moves focus into the dialog on open", async () => {
      render(<Harness />);
      await openSheet();
      const dialog = await screen.findByRole("dialog");
      expect(dialog).toHaveFocus();
   });

   it("traps focus: Tab from the last element wraps to the first", async () => {
      render(<Harness />);
      await openSheet();
      await screen.findByRole("dialog");
      // Order: close button, input, Apply
      await userEvent.tab();
      expect(screen.getByRole("button", { name: "Close sheet" })).toHaveFocus();
      screen.getByRole("button", { name: "Apply" }).focus();
      await userEvent.tab();
      expect(screen.getByRole("button", { name: "Close sheet" })).toHaveFocus();
   });

   it("traps focus: Shift+Tab from the first element wraps to the last", async () => {
      render(<Harness />);
      await openSheet();
      await screen.findByRole("dialog");
      screen.getByRole("button", { name: "Close sheet" }).focus();
      await userEvent.tab({ shift: true });
      expect(screen.getByRole("button", { name: "Apply" })).toHaveFocus();
   });

   it("traps focus: Shift+Tab from the dialog container itself wraps to the last element", async () => {
      render(<Harness />);
      await openSheet();
      const dialog = await screen.findByRole("dialog");
      expect(dialog).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(screen.getByRole("button", { name: "Apply" })).toHaveFocus();
   });

   it("restores focus to the trigger on close", async () => {
      render(<Harness />);
      const trigger = await openSheet();
      await screen.findByRole("dialog");
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      expect(trigger).toHaveFocus();
   });

   it("locks body scroll while open and releases it on close", async () => {
      render(<Harness />);
      await openSheet();
      await screen.findByRole("dialog");
      expect(document.body.style.overflow).toBe("hidden");
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      expect(document.body.style.overflow).toBe("");
   });
});
