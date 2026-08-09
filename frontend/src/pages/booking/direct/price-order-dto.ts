import type { TicketGearRequest } from "../booking-dto";

export type TicketType = "ADULT" | "CHILD";

export type PriceOrderRequest = {
   priceId: string;
   contactName: string;
   contactPhone: string;
   quantity?: number;
   ticketType?: TicketType;
   recipientFirstName?: string;
   recipientLastName?: string;
   recipientEmail?: string;
   giftMessage?: string;
   couponValue?: number;
   tickets?: TicketGearRequest[];
};

export type PriceOrderResponse = {
   id: string;
   priceId: string;
   priceName: string;
   contactName: string;
   contactPhone: string;
   quantity: number;
   ticketType?: TicketType;
   recipientFirstName?: string;
   recipientLastName?: string;
   recipientEmail?: string;
   giftMessage?: string;
   couponValue?: number;
   createdAt: string;
   couponCodes?: string[];
};
