import axios from "axios";
import i18n from "../../utils/i18n";
import api, { LOGIN_PATH, apiRequest } from "../../utils/app-api";
import type { ForgotPasswordRequest } from "./forgot-password-request";
import type { LoginRequest } from "./login-request";
import type { LoginResponse } from "./login-response";
import type { RegisterRequest } from "./register-request";
import type { RegisterResponse } from "./register-response";
import type { ResetPasswordRequest } from "./reset-password-request";

export const login = async (request: LoginRequest): Promise<LoginResponse> => {
   // Micronaut's built-in /login endpoint always expects the identity
   // field under the key "username" — here that value is the email.
   try {
      return await apiRequest(
         api.post<LoginResponse>(LOGIN_PATH, {
            username: request.email,
            password: request.password,
         }),
         "errors.requestFailed",
      );
   } catch (error) {
      // Only a 401 means bad credentials; network errors / 5xx keep the generic message.
      const cause = (error as Error).cause;
      if (axios.isAxiosError(cause) && cause.response?.status === 401) {
         throw new Error(i18n.t("errors.invalidCredentials"), { cause: error });
      }
      throw error;
   }
};

export const register = async (
   request: RegisterRequest,
): Promise<RegisterResponse> => {
   return apiRequest(
      api.post<RegisterResponse>("/register", request),
      "errors.registrationFailed",
   );
};

export const requestPasswordReset = async (
   request: ForgotPasswordRequest,
): Promise<void> => {
   await apiRequest(
      api.post("/password-reset/request", request),
      "auth.forgotPassword.failed",
   );
};

export const resetPassword = async (
   request: ResetPasswordRequest,
): Promise<void> => {
   await apiRequest(
      api.post("/password-reset/confirm", request),
      "auth.resetPassword.failed",
   );
};
