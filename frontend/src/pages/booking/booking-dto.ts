export type SessionStatus = "DRAFT" | "PUBLISHED" | "CANCELLED" | "FULL";

export type SessionType = "SESSION" | "RENTAL" | "CAMP";

export type SessionCreateRequest = {
   title: string;
   sessionType: SessionType;
   description?: string;
   startTime: string;
   endTime?: string;
   capacity?: number;
   bookedCount?: number;
   status?: SessionStatus;
   isPublic: boolean;
};

export type SessionUpdateRequest = {
   title?: string;
   sessionType?: SessionType;
   description?: string;
   startTime?: string;
   endTime?: string;
   capacity?: number;
   bookedCount?: number;
   status?: SessionStatus;
   isPublic?: boolean;
};

export type AssignEmployeesRequest = {
   employeeIds: string[];
};

export type TicketGearRequest = {
   boardChoice: "none" | "beginner" | "pro";
   wetsuit: boolean;
   coaching: boolean;
   foil: boolean;
   ticketType?: "ADULT" | "CHILD";
};

export type SessionBookingRequest = {
   contactName: string;
   contactPhone: string;
   partySize?: number;
   exclusive?: boolean;
   tickets?: TicketGearRequest[];
   couponCode?: string;
};

export type LiftRentalRequest = {
   startTime: string;
   endTime: string;
   contactName: string;
   contactPhone: string;
   liftPreference?: "regular" | "pro";
   tickets: TicketGearRequest[];
   couponCode?: string;
};

export type HourAvailability = {
   hour: string;
   sharedRiders: number;
   exclusiveLiftsUsed: number;
   bookable: boolean;
};

export type DayAvailability = {
   date: string;
   status: "FREE" | "LIMITED" | "FULL";
};

export type BookingTicketDetail = {
   ticketNumber: number;
   boardChoice: string;
   wetsuit: boolean;
   coaching: boolean;
   foil: boolean;
   ticketType: string;
};

export type SessionBookingDetail = {
   bookingId: string;
   contactName: string;
   contactPhone: string;
   partySize: number;
   exclusive: boolean;
   liftPreference: string | null;
   status: string;
   createdAt: string;
   tickets: BookingTicketDetail[];
};

export type BookingHistoryEntry = {
   bookingId: string;
   sessionId: string | null;
   title: string;
   sessionType: string;
   startTime: string | null;
   endTime: string | null;
   location: string | null;
   partySize: number;
   exclusive: boolean;
   status: string;
   createdAt: string;
   /** Set by the backend only while the customer may still cancel online; the frontend never computes the 24/48 h deadline itself. */
   cancellableUntil: string | null;
};
