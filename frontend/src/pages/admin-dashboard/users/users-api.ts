import api from "../../../utils/app-api";
import { getErrorMessage } from "../../../utils/error-message";
import i18n from "../../../utils/i18n";
import type { UserAdminResponse, UserAdminUpdateRequest } from "./users-dto";

export const usersApi = {
   async get(): Promise<UserAdminResponse[]> {
      try {
         const response = await api.get<UserAdminResponse[]>("/users");
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async update(id: string, request: UserAdminUpdateRequest): Promise<UserAdminResponse> {
      try {
         const response = await api.put<UserAdminResponse>(`/users/${id}`, request);
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },
};
