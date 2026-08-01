import axios from "axios";

export const apiBaseUrl = import.meta.env.PROD ? "/api" : "http://localhost:8080";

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
         } catch (e) {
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
      if (error.response?.status === 401) {
         // Token expired or invalid → logout
         localStorage.removeItem("auth");
         window.location.href = "/login"; // or use your router
      }
      return Promise.reject(error);
   },
);

export default api;
