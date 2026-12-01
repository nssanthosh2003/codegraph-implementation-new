import { gql } from '@apollo/client'

export const ADD_SEATS_AND_SERVICES = gql`
    mutation AddSeatServices($input: SeatServicesInput!) {
        addSeatServices(input: $input) {
            data {
                services {
                    id
                    descriptions {
                        type
                        content
                    }
                    flightIds
                    travelerId
                    quantity
                }
                seats {
                    id
                    flightId
                    seat {
                        seatNumber
                        travelerId
                        seatCharacteristics {
                            code
                        }
                        isExempted
                        isChargeable
                    }
                }
            }
            dataLists
            errors {
                code
                severity
                message
            }
        }
    }
`
