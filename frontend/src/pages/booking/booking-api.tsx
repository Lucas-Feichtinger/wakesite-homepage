import api, { apiRequest } from "../../utils/app-api";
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
      return apiRequest(
         api.get<SessionCalendarEntry>(`sessions/${id}`),
         "errors.requestFailed",
      );
   },

   async getRange(from: string, to: string): Promise<SessionCalendarEntry[]> {
      return apiRequest(
         api.get<SessionCalendarEntry[]>(
            `sessions/range?from=${from}&to=${to}`,
         ),
         "errors.requestFailed",
      );
   },

   async getRangeAdmin(
      from: string,
      to: string,
   ): Promise<SessionCalendarEntry[]> {
      return apiRequest(
         api.get<SessionCalendarEntry[]>(
            `sessions/range/admin?from=${from}&to=${to}`,
         ),
         "errors.requestFailed",
      );
   },

   async create(request: SessionCreateRequest): Promise<SessionCalendarEntry> {
      return apiRequest(
         api.post<SessionCalendarEntry>("sessions", request),
         "errors.requestFailed",
      );
   },

   async update(
      id: string,
      request: SessionUpdateRequest,
   ): Promise<SessionCalendarEntry> {
      return apiRequest(
         api.put<SessionCalendarEntry>(`sessions/${id}`, request),
         "errors.requestFailed",
      );
   },

   async remove(id: string): Promise<void> {
      await apiRequest(api.delete(`sessions/${id}`), "errors.requestFailed");
   },

   async assignEmployees(
      id: string,
      request: AssignEmployeesRequest,
   ): Promise<SessionCalendarEntry> {
      return apiRequest(
         api.post<SessionCalendarEntry>(`sessions/${id}/employees`, request),
         "errors.requestFailed",
      );
   },

   async book(
      id: string,
      request: SessionBookingRequest,
   ): Promise<SessionCalendarEntry> {
      return apiRequest(
         api.post<SessionCalendarEntry>(`sessions/${id}/book`, request),
         "errors.bookingFailed",
      );
   },

   async bookLiftRental(
      request: LiftRentalRequest,
   ): Promise<SessionCalendarEntry> {
      return apiRequest(
         api.post<SessionCalendarEntry>("sessions/rentals", request),
         "errors.bookingFailed",
      );
   },

   async getRentalAvailability(date: string): Promise<HourAvailability[]> {
      return apiRequest(
         api.get<HourAvailability[]>(
            `sessions/rentals/availability?date=${date}`,
         ),
         "errors.requestFailed",
      );
   },

   async getRentalAvailabilityRange(
      from: string,
      to: string,
   ): Promise<DayAvailability[]> {
      return apiRequest(
         api.get<DayAvailability[]>(
            `sessions/rentals/availability/range?from=${from}&to=${to}`,
         ),
         "errors.requestFailed",
      );
   },

   async getSessionBookings(id: string): Promise<SessionBookingDetail[]> {
      return apiRequest(
         api.get<SessionBookingDetail[]>(`sessions/${id}/bookings`),
         "errors.requestFailed",
      );
   },

   async getMyBookings(): Promise<BookingHistoryEntry[]> {
      return apiRequest(
         api.get<BookingHistoryEntry[]>("sessions/bookings"),
         "errors.requestFailed",
      );
   },

   /** Customer cancels their own booking. Rejects with 404 (not theirs/unknown) or 409 (already cancelled, deadline passed). */
   async cancelMyBooking(bookingId: string): Promise<void> {
      await apiRequest(
         api.post(`sessions/bookings/${bookingId}/cancel`),
         "errors.requestFailed",
      );
   },

   /** Admin cancels any booking of the session, no deadline. Rejects with 404 or 409 (already cancelled). */
   async cancelSessionBooking(
      sessionId: string,
      bookingId: string,
   ): Promise<void> {
      await apiRequest(
         api.post(`sessions/${sessionId}/bookings/${bookingId}/cancel`),
         "errors.requestFailed",
      );
   },
};
