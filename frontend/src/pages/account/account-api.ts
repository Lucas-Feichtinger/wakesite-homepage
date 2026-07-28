import api from "../../utils/app-api";
import { getErrorMessage } from "../../utils/error-message";
import i18n from "../../utils/i18n";
import type {
   AccountResponse,
   AccountUpdateRequest,
   PasswordUpdateRequest,
} from "./account-dto";

export const accountApi = {
   async get(): Promise<AccountResponse> {
      try {
         const response = await api.get<AccountResponse>("/account");
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async updateProfile(request: AccountUpdateRequest): Promise<AccountResponse> {
      try {
         const response = await api.put<AccountResponse>("/account", request);
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async updatePassword(request: PasswordUpdateRequest): Promise<void> {
      try {
         await api.put("/account/password", request);
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async updateLanguage(language: string): Promise<AccountResponse> {
      try {
         const response = await api.put<AccountResponse>("/account/language", {
            language,
         });
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },
};
