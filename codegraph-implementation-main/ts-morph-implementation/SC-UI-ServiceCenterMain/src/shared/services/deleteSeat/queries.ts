import { gql } from '@apollo/client'

export const DELETE_SEAT_MAP = gql`
    mutation Mutation($input: DeleteSeatMapInput!) {
        deleteSeatMap(input: $input) {
            success
            message
            code
        }
    }
`