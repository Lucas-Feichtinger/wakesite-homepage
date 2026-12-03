import { describe, expect, it } from "vitest";
import { dateLocale } from "./util-functions";

describe("dateLocale", () => {
   it("maps German variants to de-AT and everything else to en-US", () => {
      expect(dateLocale("de")).toBe("de-AT");
      expect(dateLocale("de-DE")).toBe("de-AT");
      expect(dateLocale("en")).toBe("en-US");
   });
});
