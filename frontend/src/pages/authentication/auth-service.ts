import api from "../../utils/app-api";
import { getErrorMessage } from "../../utils/error-message";
import i18n from "../../utils/i18n";
import type { LoginRequest } from "./login-request";
import type { LoginResponse } from "./login-response";
import type { RegisterRequest } from "./register-request";
import type { RegisterResponse } from "./register-response";

export const login = async (request: LoginRequest): Promise<LoginResponse> => {
   try {
      // Micronaut's built-in /login endpoint always expects the identity
      // field under the key "username" — here that value is the email.
      const response = await api.post<LoginResponse>("/login", {
         username: request.email,
         password: request.password,
      });
      return response.data;
   } catch (error) {
      throw new Error(getErrorMessage(error, i18n.t("errors.invalidCredentials")), {
         cause: error,
      });
   }
};

export const register = async (
   request: RegisterRequest,
): Promise<RegisterResponse> => {
   try {
      const response = await api.post<RegisterResponse>("/register", request);
      return response.data;
   } catch (error) {
      throw new Error(getErrorMessage(error, i18n.t("errors.registrationFailed")), {
         cause: error,
      });
   }
};
