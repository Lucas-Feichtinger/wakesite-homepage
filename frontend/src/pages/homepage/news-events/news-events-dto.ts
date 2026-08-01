export type NewsEventResponse = {
   id: string;
   title: string;
   eventDate: string;
   description: string;
   imageUrl: string;
   sortOrder: number;
};

export type NewsEventUpdateRequest = {
   title: string;
   eventDate: string;
   description: string;
   imageUrl: string;
   sortOrder: number;
};

export type NewsEventCreateRequest = NewsEventUpdateRequest;
