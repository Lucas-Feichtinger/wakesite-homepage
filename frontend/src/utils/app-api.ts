import axios, { type AxiosResponse } from "axios";
import { getErrorMessage } from "./error-message";
import i18n from "./i18n";

export const apiBaseUrl = import.meta.env.PROD
   ? "/api"
   : "http://localhost:8080";

/** Login endpoint path; the 401 interceptor must not treat a failed login as an expired session. */
export const LOGIN_PATH = "/login";

const api = axios.create({
   baseURL: apiBaseUrl,
   headers: {
      "Content-Type": "application/json",
   },
});

// Request interceptor - attach JWT
api.interceptors.request.use(
   (config) => {
      const raw = localStorage.getItem("auth");
      if (raw) {
         try {
            const auth = JSON.parse(raw);
            if (auth?.accessToken) {
               config.headers.Authorization = `Bearer ${auth.accessToken}`;
            }
         } catch {
            console.error("Failed to parse auth from localStorage");
         }
      }
      return config;
   },
   (error) => Promise.reject(error),
);

// Optional: Response interceptor for token expiration handling
api.interceptors.response.use(
   (response) => response,
   async (error) => {
      // A failed login is a wrong password, not an expired session.
      if (error.response?.status === 401 && error.config?.url !== LOGIN_PATH) {
         // Token expired or invalid → logout
         localStorage.removeItem("auth");
         window.location.href = "/login"; // or use your router
      }
      return Promise.reject(error);
   },
);

export default api;

/**
 * Awaits an axios call and returns the unwrapped response body.
 * On failure throws `Error(message, { cause })`, where the message comes from the server error
 * (via `getErrorMessage`) or else from the translated `fallbackKey` (an i18n key, not a text).
 */
export async function apiRequest<T>(
   call: Promise<AxiosResponse<T>>,
   fallbackKey: string,
): Promise<T> {
   try {
      return (await call).data;
   } catch (error) {
      throw new Error(getErrorMessage(error, i18n.t(fallbackKey)), {
         cause: error,
      });
   }
}
