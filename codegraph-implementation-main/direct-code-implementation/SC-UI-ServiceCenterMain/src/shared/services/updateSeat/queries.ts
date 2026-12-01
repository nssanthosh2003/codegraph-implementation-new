import { gql } from '@apollo/client'

export const UPDATE_SEAT_DETAILS = gql`
    mutation Mutation($input: UpdateSeatInput!) {
        updateSeat(input: $input) {
            success
            message
            data {
                seatId
                seat {
                    travelerId
                    seatNumber
                    seatCharacteristics {
                        code
                    }
                    isExempted
                    isChargeable
                }
                flightId
            }
        }
    }
`