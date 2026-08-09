import api from "../../utils/app-api";
import { getErrorMessage } from "../../utils/error-message";
import i18n from "../../utils/i18n";
import type {
   AssignEmployeesRequest,
   BookingHistoryEntry,
   DayAvailability,
   HourAvailability,
   LiftRentalRequest,
   SessionBookingDetail,
   SessionBookingRequest,
   SessionCreateRequest,
   SessionUpdateRequest,
} from "./booking-dto";
import type { SessionCalendarEntry } from "./models/session-calendar-entry";

export const bookingSessionApi = {
   async findById(id: string): Promise<SessionCalendarEntry> {
      try {
         const response = await api.get<SessionCalendarEntry>(`sessions/${id}`);
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async getRange(from: string, to: string): Promise<SessionCalendarEntry[]> {
      try {
         const response = await api.get<SessionCalendarEntry[]>(
            `sessions/range?from=${from}&to=${to}`,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async getRangeAdmin(from: string, to: string): Promise<SessionCalendarEntry[]> {
      try {
         const response = await api.get<SessionCalendarEntry[]>(
            `sessions/range/admin?from=${from}&to=${to}`,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async create(request: SessionCreateRequest): Promise<SessionCalendarEntry> {
      try {
         const response = await api.post<SessionCalendarEntry>(
            "sessions",
            request,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async update(
      id: string,
      request: SessionUpdateRequest,
   ): Promise<SessionCalendarEntry> {
      try {
         const response = await api.put<SessionCalendarEntry>(
            `sessions/${id}`,
            request,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async remove(id: string): Promise<void> {
      try {
         await api.delete(`sessions/${id}`);
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async assignEmployees(
      id: string,
      request: AssignEmployeesRequest,
   ): Promise<SessionCalendarEntry> {
      try {
         const response = await api.post<SessionCalendarEntry>(
            `sessions/${id}/employees`,
            request,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async book(
      id: string,
      request: SessionBookingRequest,
   ): Promise<SessionCalendarEntry> {
      try {
         const response = await api.post<SessionCalendarEntry>(
            `sessions/${id}/book`,
            request,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.bookingFailed")), {
            cause: error,
         });
      }
   },

   async bookLiftRental(
      request: LiftRentalRequest,
   ): Promise<SessionCalendarEntry> {
      try {
         const response = await api.post<SessionCalendarEntry>(
            "sessions/rentals",
            request,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.bookingFailed")), {
            cause: error,
         });
      }
   },

   async getRentalAvailability(date: string): Promise<HourAvailability[]> {
      try {
         const response = await api.get<HourAvailability[]>(
            `sessions/rentals/availability?date=${date}`,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async getRentalAvailabilityRange(
      from: string,
      to: string,
   ): Promise<DayAvailability[]> {
      try {
         const response = await api.get<DayAvailability[]>(
            `sessions/rentals/availability/range?from=${from}&to=${to}`,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async getSessionBookings(id: string): Promise<SessionBookingDetail[]> {
      try {
         const response = await api.get<SessionBookingDetail[]>(
            `sessions/${id}/bookings`,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async getMyBookings(): Promise<BookingHistoryEntry[]> {
      try {
         const response = await api.get<BookingHistoryEntry[]>(
            "sessions/bookings",
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },
};
