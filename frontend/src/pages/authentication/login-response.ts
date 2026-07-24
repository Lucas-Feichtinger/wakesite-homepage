export type LoginResponse = {
   // Micronaut's built-in /login response always calls this field
   // "username" — its value is the user's email since login is by email.
   username: string;
   roles: string[];
   access_token: string;
   refresh_token?: string;
   token_type: string;
   expires_in?: number;
};
