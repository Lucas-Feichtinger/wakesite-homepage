import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it, vi } from "vitest";
import api from "../../utils/app-api";
import { login } from "./auth-service";

vi.mock("../../utils/i18n", () => ({
   default: { t: (k: string) => `t:${k}` },
}));

const failWith = (status?: number, data: object = {}) =>
   vi
      .spyOn(api, "post")
      .mockRejectedValueOnce(
         new AxiosError(
            "x",
            "ERR",
            undefined,
            null,
            status ? ({ status, data } as AxiosResponse) : undefined,
         ),
      );
const creds = { email: "a@b.c", password: "pw" };

describe("login errors", () => {
   it("maps 401 to invalid credentials", async () => {
      failWith(401);
      await expect(login(creds)).rejects.toThrow("t:errors.invalidCredentials");
   });

   it("maps 401 with a server message to invalid credentials", async () => {
      failWith(401, { message: "Credentials Do Not Match" });
      await expect(login(creds)).rejects.toThrow("t:errors.invalidCredentials");
   });

   it("keeps the generic message for 5xx and network errors", async () => {
      failWith(503);
      await expect(login(creds)).rejects.toThrow("t:errors.requestFailed");
      failWith();
      await expect(login(creds)).rejects.toThrow("t:errors.requestFailed");
   });
});
