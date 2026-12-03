import api, { apiRequest } from "../../utils/app-api";
import type {
   AccountResponse,
   AccountUpdateRequest,
   PasswordUpdateRequest,
} from "./account-dto";

export const accountApi = {
   async get(): Promise<AccountResponse> {
      return apiRequest(
         api.get<AccountResponse>("/account"),
         "errors.requestFailed",
      );
   },

   async updateProfile(
      request: AccountUpdateRequest,
   ): Promise<AccountResponse> {
      return apiRequest(
         api.put<AccountResponse>("/account", request),
         "errors.requestFailed",
      );
   },

   async updatePassword(request: PasswordUpdateRequest): Promise<void> {
      await apiRequest(
         api.put("/account/password", request),
         "errors.requestFailed",
      );
   },

   async updateLanguage(language: string): Promise<AccountResponse> {
      return apiRequest(
         api.put<AccountResponse>("/account/language", { language }),
         "errors.requestFailed",
      );
   },
};
