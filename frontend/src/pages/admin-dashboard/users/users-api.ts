import api, { apiRequest } from "../../../utils/app-api";
import type { UserAdminResponse, UserAdminUpdateRequest } from "./users-dto";

export const usersApi = {
   async get(): Promise<UserAdminResponse[]> {
      return apiRequest(
         api.get<UserAdminResponse[]>("/users"),
         "errors.requestFailed",
      );
   },

   async update(
      id: string,
      request: UserAdminUpdateRequest,
   ): Promise<UserAdminResponse> {
      return apiRequest(
         api.put<UserAdminResponse>(`/users/${id}`, request),
         "errors.requestFailed",
      );
   },
};
