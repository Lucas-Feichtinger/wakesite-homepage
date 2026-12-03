import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, renderHook, screen } from "@testing-library/react";
import { ToastProvider, useToast, type ToastOptions } from "./toast";

let hook: { current: ReturnType<typeof useToast> };

function setup() {
   const { result } = renderHook(() => useToast(), {
      wrapper: ({ children }) => <ToastProvider closeLabel="Close">{children}</ToastProvider>,
   });
   hook = result;
}

function show(options: ToastOptions) {
   let id = 0;
   act(() => {
      id = hook.current.toast(options);
   });
   return id;
}

describe("Toast", () => {
   beforeEach(() => {
      vi.useFakeTimers();
   });
   afterEach(() => {
      vi.useRealTimers();
   });

   it("throws when useToast is used outside the provider", () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      try {
         expect(() => renderHook(() => useToast())).toThrow(/ToastProvider/);
      } finally {
         spy.mockRestore();
      }
   });

   it("shows a message inside the polite status region", () => {
      setup();
      show({ message: "Saved", variant: "success" });
      expect(screen.getByRole("status")).toHaveTextContent("Saved");
   });

   it("defaults to info and renders in the status region", () => {
      setup();
      show({ message: "FYI" });
      expect(screen.getByRole("status")).toHaveTextContent("FYI");
   });

   it("auto-dismisses after the default 5000 ms", () => {
      setup();
      show({ message: "Saved", variant: "success" });
      act(() => {
         vi.advanceTimersByTime(4999);
      });
      expect(screen.getByText("Saved")).toBeInTheDocument();
      act(() => {
         vi.advanceTimersByTime(1);
      });
      expect(screen.queryByText("Saved")).not.toBeInTheDocument();
   });

   it("respects a custom duration", () => {
      setup();
      show({ message: "Quick", duration: 1000 });
      act(() => {
         vi.advanceTimersByTime(1000);
      });
      expect(screen.queryByText("Quick")).not.toBeInTheDocument();
   });

   it("duration 0 keeps the toast until closed", () => {
      setup();
      show({ message: "Sticky", duration: 0 });
      act(() => {
         vi.advanceTimersByTime(60_000);
      });
      expect(screen.getByText("Sticky")).toBeInTheDocument();
   });

   it("errors are sticky and announced in the assertive alert region", () => {
      setup();
      show({ message: "Boom", variant: "error" });
      expect(screen.getByRole("alert")).toHaveTextContent("Boom");
      expect(screen.getByRole("status")).not.toHaveTextContent("Boom");
      act(() => {
         vi.advanceTimersByTime(60_000);
      });
      expect(screen.getByText("Boom")).toBeInTheDocument();
   });

   it("closes via the close button", () => {
      setup();
      show({ message: "Saved" });
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      expect(screen.queryByText("Saved")).not.toBeInTheDocument();
   });

   it("dismiss(id) removes only that toast", () => {
      setup();
      const first = show({ message: "One", duration: 0 });
      show({ message: "Two", duration: 0 });
      act(() => hook.current.dismiss(first));
      expect(screen.queryByText("One")).not.toBeInTheDocument();
      expect(screen.getByText("Two")).toBeInTheDocument();
   });

   it("pauses auto-dismiss while hovered and resumes with the remaining time", () => {
      setup();
      show({ message: "Hover me", duration: 5000 });
      // The toast item is a direct child of the polite status region.
      const item = screen.getByText("Hover me").closest("[role=status] > *")!;
      act(() => {
         vi.advanceTimersByTime(3000);
      });
      fireEvent.mouseEnter(item);
      act(() => {
         vi.advanceTimersByTime(10_000);
      });
      expect(screen.getByText("Hover me")).toBeInTheDocument();
      fireEvent.mouseLeave(item);
      act(() => {
         vi.advanceTimersByTime(1999);
      });
      expect(screen.getByText("Hover me")).toBeInTheDocument();
      act(() => {
         vi.advanceTimersByTime(1);
      });
      expect(screen.queryByText("Hover me")).not.toBeInTheDocument();
   });

   it("keeps at most 3 toasts, dropping the oldest", () => {
      setup();
      for (const n of ["1", "2", "3", "4"]) show({ message: `Toast ${n}`, duration: 0 });
      expect(screen.queryByText("Toast 1")).not.toBeInTheDocument();
      expect(screen.getByText("Toast 2")).toBeInTheDocument();
      expect(screen.getByText("Toast 4")).toBeInTheDocument();
   });

   it("drops the oldest non-error toast before an error when over the limit", () => {
      setup();
      show({ message: "Err", variant: "error" });
      show({ message: "Info 1", duration: 0 });
      show({ message: "Info 2", duration: 0 });
      show({ message: "Info 3", duration: 0 });
      expect(screen.getByText("Err")).toBeInTheDocument();
      expect(screen.queryByText("Info 1")).not.toBeInTheDocument();
   });
});
