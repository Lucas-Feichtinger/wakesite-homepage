import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Chip } from "./chip";

describe("Chip", () => {
   it("is a button that is not pressed by default", () => {
      render(<Chip>Beginner</Chip>);
      expect(screen.getByRole("button", { name: "Beginner" })).toHaveAttribute("aria-pressed", "false");
   });

   it("reflects selected in aria-pressed", () => {
      render(<Chip selected>Beginner</Chip>);
      expect(screen.getByRole("button", { name: "Beginner" })).toHaveAttribute("aria-pressed", "true");
   });

   it("calls onSelectedChange with the next state", async () => {
      const onSelectedChange = vi.fn();
      const { rerender } = render(<Chip onSelectedChange={onSelectedChange}>Beginner</Chip>);
      await userEvent.click(screen.getByRole("button", { name: "Beginner" }));
      expect(onSelectedChange).toHaveBeenLastCalledWith(true);

      rerender(
         <Chip selected onSelectedChange={onSelectedChange}>
            Beginner
         </Chip>,
      );
      await userEvent.click(screen.getByRole("button", { name: "Beginner" }));
      expect(onSelectedChange).toHaveBeenLastCalledWith(false);
      expect(onSelectedChange).toHaveBeenCalledTimes(2);
   });

   it("calls onClick and can be toggled with keyboard", async () => {
      const onClick = vi.fn();
      const onSelectedChange = vi.fn();
      render(
         <Chip onClick={onClick} onSelectedChange={onSelectedChange}>
            Beginner
         </Chip>,
      );
      screen.getByRole("button", { name: "Beginner" }).focus();
      await userEvent.keyboard("{Enter}");
      await userEvent.keyboard(" ");
      expect(onClick).toHaveBeenCalledTimes(2);
      expect(onSelectedChange).toHaveBeenCalledTimes(2);
   });

   it("skips onSelectedChange when onClick prevents default", async () => {
      const onSelectedChange = vi.fn();
      render(
         <Chip onClick={(e) => e.preventDefault()} onSelectedChange={onSelectedChange}>
            Beginner
         </Chip>,
      );
      await userEvent.click(screen.getByRole("button", { name: "Beginner" }));
      expect(onSelectedChange).not.toHaveBeenCalled();
   });

   it("does nothing when disabled", async () => {
      const onClick = vi.fn();
      const onSelectedChange = vi.fn();
      render(
         <Chip disabled onClick={onClick} onSelectedChange={onSelectedChange}>
            Beginner
         </Chip>,
      );
      await userEvent.click(screen.getByRole("button", { name: "Beginner" }));
      expect(onClick).not.toHaveBeenCalled();
      expect(onSelectedChange).not.toHaveBeenCalled();
   });

   it("defaults to type=button so it does not submit forms", async () => {
      const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
      render(
         <form onSubmit={onSubmit}>
            <Chip>Beginner</Chip>
         </form>,
      );
      const chip = screen.getByRole("button", { name: "Beginner" });
      expect(chip).toHaveAttribute("type", "button");
      await userEvent.click(chip);
      expect(onSubmit).not.toHaveBeenCalled();
   });
});
