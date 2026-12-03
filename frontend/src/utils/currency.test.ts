import { describe, expect, it } from "vitest";
import { formatEuroAmount } from "./currency";

const nb = (s: string) => s.replace(/\u00a0/g, " ");

describe("formatEuroAmount", () => {
   it("formats whole amounts", () => {
      expect(nb(formatEuroAmount(48, "de"))).toBe("€ 48");
      expect(formatEuroAmount(48, "en")).toBe("€48");
   });
   it("formats cents", () => {
      expect(nb(formatEuroAmount(12.5, "de"))).toBe("€ 12,50");
      expect(formatEuroAmount(12.5, "en")).toBe("€12.50");
   });
   it("rounds float noise", () => {
      expect(formatEuroAmount(0.1 + 0.2, "en")).toBe("€0.30");
   });
   it("formats zero", () => {
      expect(formatEuroAmount(0, "en")).toBe("€0");
   });
});
