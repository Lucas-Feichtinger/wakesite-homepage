import { describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { pricesApi } from "../homepage/prices/prices-api";
import type { PriceResponse } from "../homepage/prices/prices-dto";
import { usePriceCatalog } from "./use-price-catalog";

vi.mock("../homepage/prices/prices-api", () => ({
   pricesApi: { get: vi.fn() },
}));

const get = vi.mocked(pricesApi.get);

describe("usePriceCatalog", () => {
   it("returns the catalog once loaded", async () => {
      const items = [{ id: "1", code: "RENTAL" }] as PriceResponse[];
      get.mockResolvedValueOnce(items);
      const { result } = renderHook(() => usePriceCatalog());
      expect(result.current.loading).toBe(true);
      await waitFor(() => expect(result.current.loading).toBe(false));
      expect(result.current.prices).toEqual(items);
      expect(result.current.error).toBeNull();
   });

   it("exposes the error message when loading fails", async () => {
      get.mockRejectedValueOnce(new Error("boom"));
      const { result } = renderHook(() => usePriceCatalog());
      await waitFor(() => expect(result.current.loading).toBe(false));
      expect(result.current.error).toBe("boom");
      expect(result.current.prices).toEqual([]);
   });
});
