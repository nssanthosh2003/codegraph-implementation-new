export type BookingUpdateInput = {
  token: string;
  recordLocator: string;
};

export type UpdateBookingRecordLocatorResponse = {
  success: boolean;
  message: string;
  token: string;
  recordLocator: string;
};

export type UpdateBookingRecordLocatorMutationResponse = {
  updateBookingRecordLocator: UpdateBookingRecordLocatorResponse;
};
