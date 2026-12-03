import { gql } from '@apollo/client';

export const UPDATE_BOOKING_RECORD_LOCATOR = gql`
  mutation UpdateBookingRecordLocator($input: BookingUpdateInput!) {
    updateBookingRecordLocator(input: $input) {
      success
      message
      recordLocator
    }
  }
`;
