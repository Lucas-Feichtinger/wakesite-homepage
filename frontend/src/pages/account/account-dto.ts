export type AccountResponse = {
   email: string;
   firstName?: string;
   lastName?: string;
   phone?: string;
   role: string;
   preferredLanguage?: string;
};

export type AccountUpdateRequest = {
   email: string;
   firstName?: string;
   lastName?: string;
   phone?: string;
};

export type PasswordUpdateRequest = {
   currentPassword: string;
   newPassword: string;
};
