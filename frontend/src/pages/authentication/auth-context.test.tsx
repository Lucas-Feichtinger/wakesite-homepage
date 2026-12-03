import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthProvider, useAuth } from "./auth-context";

function Probe() {
   return <p>{useAuth().user ? "in" : "out"}</p>;
}

describe("AuthProvider", () => {
   it("treats corrupt localStorage as logged out and removes it", () => {
      localStorage.setItem("auth", "{not json");
      render(
         <AuthProvider>
            <Probe />
         </AuthProvider>,
      );
      expect(screen.getByText("out")).toBeInTheDocument();
      expect(localStorage.getItem("auth")).toBeNull();
   });
});
