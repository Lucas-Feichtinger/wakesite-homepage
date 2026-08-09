import api from "../../utils/app-api";
import { getErrorMessage } from "../../utils/error-message";
import i18n from "../../utils/i18n";
import type { ForgotPasswordRequest } from "./forgot-password-request";
import type { LoginRequest } from "./login-request";
import type { LoginResponse } from "./login-response";
import type { RegisterRequest } from "./register-request";
import type { RegisterResponse } from "./register-response";
import type { ResetPasswordRequest } from "./reset-password-request";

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

export const requestPasswordReset = async (
   request: ForgotPasswordRequest,
): Promise<void> => {
   try {
      await api.post("/password-reset/request", request);
   } catch (error) {
      throw new Error(getErrorMessage(error, i18n.t("auth.forgotPassword.failed")), {
         cause: error,
      });
   }
};

export const resetPassword = async (
   request: ResetPasswordRequest,
): Promise<void> => {
   try {
      await api.post("/password-reset/confirm", request);
   } catch (error) {
      throw new Error(getErrorMessage(error, i18n.t("auth.resetPassword.failed")), {
         cause: error,
      });
   }
};
