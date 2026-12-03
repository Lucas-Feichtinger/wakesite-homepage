import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import api, { LOGIN_PATH, apiRequest } from "./app-api";
import { getErrorMessage } from "./error-message";

vi.mock("./i18n", () => ({ default: { t: (k: string) => `t:${k}` } }));

function axiosError(data: unknown, url = "/x", status = 400) {
   return new AxiosError("Request failed", "ERR", { url } as never, null, {
      status,
      data,
   } as AxiosResponse);
}

describe("apiRequest", () => {
   it("returns the response data", async () => {
      await expect(
         apiRequest(
            Promise.resolve({ data: 42 } as AxiosResponse<number>),
            "k",
         ),
      ).resolves.toBe(42);
   });

   it("throws the server message with the original error as cause", async () => {
      const cause = axiosError({ message: "boom" });
      const err = (await apiRequest(Promise.reject(cause), "k").catch(
         (e: Error) => e,
      )) as Error;
      expect(err.message).toBe("boom");
      expect(err.cause).toBe(cause);
   });

   it("falls back to the translated key", async () => {
      await expect(
         apiRequest(Promise.reject(axiosError({})), "k"),
      ).rejects.toThrow("t:k");
   });
});

describe("getErrorMessage", () => {
   it("prefers message, then error, then fallback", () => {
      expect(
         getErrorMessage(axiosError({ message: "m", error: "e" }), "f"),
      ).toBe("m");
      expect(getErrorMessage(axiosError({ error: "e" }), "f")).toBe("e");
      expect(getErrorMessage(axiosError(undefined), "f")).toBe("f");
   });

   it("keeps non-axios behaviour", () => {
      expect(getErrorMessage(new Error("plain"), "f")).toBe("plain");
      expect(getErrorMessage("x", "f")).toBe("f");
   });
});

describe("401 interceptor", () => {
   beforeEach(() => {
      localStorage.setItem("auth", "{}");
   });

   async function fail(url: string) {
      await api
         .get(url, {
            adapter: (config) =>
               Promise.reject(axiosError({}, config.url, 401)),
         })
         .catch(() => undefined);
   }

   it("keeps auth when the login request fails", async () => {
      await fail(LOGIN_PATH);
      expect(localStorage.getItem("auth")).toBe("{}");
   });

   it("clears auth on other 401s", async () => {
      await fail("/account");
      expect(localStorage.getItem("auth")).toBeNull();
   });
});
