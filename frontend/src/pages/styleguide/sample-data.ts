// Fake content for the dev-only styleguide. Nothing here comes from the API.

/** German-style euro amount, e.g. "€ 29,00" or "€ 29". */
export function formatPrice(value: number, withCents = true): string {
   return withCents ? `€ ${value.toFixed(2).replace(".", ",")}` : `€ ${value}`;
}

export const park = {
   name: "Wakepark Seewinkel",
   place: "Am Kiessee, Brandenburg an der Havel",
};

export interface SampleSession {
   time: string;
   name: string;
   spotsLeft: number;
   capacity: number;
   price: number;
}

export const nextFreeSessions: SampleSession[] = [
   { time: "14:00", name: "Open ride", spotsLeft: 5, capacity: 8, price: 29 },
   { time: "15:30", name: "Beginner course", spotsLeft: 2, capacity: 6, price: 49 },
   { time: "17:00", name: "Kids session", spotsLeft: 4, capacity: 6, price: 24 },
];

export interface SampleDay {
   weekday: string;
   day: number;
}

export const calendarMonth = "November 2026";

export const calendarDays: SampleDay[] = [
   { weekday: "Mon", day: 9 },
   { weekday: "Tue", day: 10 },
   { weekday: "Wed", day: 11 },
   { weekday: "Thu", day: 12 },
   { weekday: "Fri", day: 13 },
   { weekday: "Sat", day: 14 },
   { weekday: "Sun", day: 15 },
];

export const selectedDayIndex = 2;

export const daySessions: SampleSession[] = [
   { time: "10:00", name: "Early bird ride", spotsLeft: 6, capacity: 8, price: 25 },
   { time: "12:00", name: "Beginner course", spotsLeft: 1, capacity: 6, price: 49 },
   { time: "14:30", name: "Open ride", spotsLeft: 0, capacity: 8, price: 29 },
   { time: "17:00", name: "Sunset session", spotsLeft: 3, capacity: 8, price: 34 },
];

export interface SamplePrice {
   name: string;
   price: number;
   unit: string;
   bullets: string[];
   featured: boolean;
}

export const priceCards: SamplePrice[] = [
   {
      name: "2-hour ticket",
      price: 29,
      unit: "per rider",
      bullets: ["Any cable session", "Board rental extra", "Valid all season"],
      featured: false,
   },
   {
      name: "Day pass",
      price: 49,
      unit: "per rider",
      bullets: ["Ride from open to close", "Wetsuit and helmet included", "Free coffee at the kiosk"],
      featured: true,
   },
];

export const chips = ["Beginner", "Cable 2.0", "Kids", "Sunset", "Rental"];

export const typeSamples = {
   prices: ["€ 24,00", "€ 29,00", "€ 149,00", "€ 1.180,00"],
   times: ["09:00", "11:30", "14:10", "18:45"],
};

// ---------------------------------------------------------------------------
// Back office
// ---------------------------------------------------------------------------

export const adminMenu = ["Dashboard", "Calendar", "Bookings", "Settings"];
export const activeAdminMenuIndex = 0;

export interface SampleStat {
   label: string;
   value: string;
   hint: string;
}

export const stats: SampleStat[] = [
   { label: "Sessions today", value: "8", hint: "2 still to start" },
   { label: "Riders booked", value: "46 / 64", hint: "72 % capacity" },
   { label: "Checked in", value: "19", hint: "of 46 riders" },
   { label: "Unpaid", value: "3", hint: "€ 127,00 open" },
];

export type BookingStatus = "confirmed" | "pending" | "cancelled";

export interface SampleBooking {
   ref: string;
   rider: string;
   session: string;
   riders: number;
   amount: string;
   status: BookingStatus;
   paid: boolean;
}

export const bookings: SampleBooking[] = [
   { ref: "WS-2041", rider: "Jonas Brandt", session: "10:00 Early bird", riders: 2, amount: "€ 50,00", status: "confirmed", paid: true },
   { ref: "WS-2042", rider: "Mia Schulte", session: "12:00 Beginner", riders: 1, amount: "€ 49,00", status: "confirmed", paid: false },
   { ref: "WS-2043", rider: "Leon Krüger", session: "14:30 Open ride", riders: 4, amount: "€ 116,00", status: "pending", paid: false },
   { ref: "WS-2044", rider: "Hannah Vogel", session: "14:30 Open ride", riders: 1, amount: "€ 29,00", status: "cancelled", paid: false },
   { ref: "WS-2045", rider: "Paul Neumann", session: "17:00 Sunset", riders: 3, amount: "€ 102,00", status: "confirmed", paid: true },
];

export const staffRider = {
   session: "12:00 Beginner course",
   cable: "Cable 1",
   name: "Mia Schulte",
   initials: "MS",
   gear: "Board M · Wetsuit S · Helmet",
   paid: false,
};
