export type BookingType = "CALENDAR" | "RENTAL" | "DIRECT";

export type PriceResponse = {
   id: string;
   name: string;
   priceChild: string;
   priceAdult: string;
   hours: string;
   sortOrder: number;
   description: string;
   bookingType: BookingType;
};

export type PriceUpdateRequest = {
   name: string;
   priceChild: string;
   priceAdult: string;
   hours: string;
   sortOrder: number;
   description: string;
   bookingType: BookingType;
};
