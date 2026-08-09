export type BookingType = "CALENDAR" | "RENTAL" | "DIRECT";

export type PriceResponse = {
   id: string;
   name: string;
   code: string;
   priceChild: string;
   priceAdult: string;
   hours: string;
   sortOrder: number;
   description: string;
   bookingType: BookingType;
};

export type PriceUpdateRequest = {
   name: string;
   priceChild: number;
   priceAdult: number;
   hours: string;
   sortOrder: number;
   description: string;
   bookingType: BookingType;
};

export type PriceCreateRequest = PriceUpdateRequest & {
   code: string;
};
