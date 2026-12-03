import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./button";

describe("Button", () => {
   it("renders its label and handles clicks", async () => {
      const onClick = vi.fn();
      render(<Button onClick={onClick}>Book now</Button>);
      const button = screen.getByRole("button", { name: "Book now" });
      expect(button).toBeInTheDocument();
      await userEvent.click(button);
      expect(onClick).toHaveBeenCalledTimes(1);
   });

   it("does not fire when disabled", async () => {
      const onClick = vi.fn();
      render(
         <Button disabled onClick={onClick}>
            Book now
         </Button>,
      );
      await userEvent.click(screen.getByRole("button", { name: "Book now" }));
      expect(onClick).not.toHaveBeenCalled();
   });
});
