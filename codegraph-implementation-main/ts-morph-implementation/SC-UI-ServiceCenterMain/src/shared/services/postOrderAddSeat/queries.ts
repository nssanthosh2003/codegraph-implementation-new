import { gql } from '@apollo/client';

export const ADD_POST_ORDER_SEAT = gql`
  mutation AddPostOrderSeats($input: PostOrderAddSeatInput!) {
  addPostOrderSeats(input: $input) {
    data {
      id
      seat {
        seatNumber
        travelerId
        seatCharacteristics {
          code
        }
        isExempted
        isChargeable
      }
      flightId
    }
    dataLists
  }
}
`;
