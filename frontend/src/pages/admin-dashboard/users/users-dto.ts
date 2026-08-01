export type UserRole = "CUSTOMER" | "EMPLOYEE" | "ADMIN";

export type UserAdminResponse = {
   id: string;
   email: string;
   firstName: string;
   lastName: string;
   phone: string;
   role: UserRole;
   enabled: boolean;
   createdAt: string;
};

export type UserAdminUpdateRequest = {
   role: UserRole;
   enabled: boolean;
};
