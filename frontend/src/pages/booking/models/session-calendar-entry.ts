import type { SessionType } from "./session-types";

export interface SessionCalendarEntry {
   id: string;

   title: string;
   sessionType: SessionType;
   description?: string;
   priceAdult: string;
   priceChild: string;

   startTime: string;
   endTime: string;

   capacity: number;
   bookedCount: number;

   status: SessionStatus;
   isPublic: boolean;

   createdAt: string;
   updatedAt: string;

   assignedEmployees: Employee[];
}

export interface Employee {
   id: string;
   firstName: string;
   lastName: string;
   email?: string;
}

export type SessionStatus = "ACTIVE" | "CANCELLED" | "FULL" | "COMPLETED";
