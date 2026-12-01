export type PostOrderAddServiceInput = {
  orderId: string;
  clientFactToken?: string;
  traveller: PostOrderTravellerInput[];
  lastName?: string;
};

export type PostOrderTravellerInput = {
  id: string;
  services: PostOrderTravellerServiceInput[]; // array — all services sent in one call
};

export type PostOrderTravellerServiceInput = {
  id: string;
  quantity: number;
};

