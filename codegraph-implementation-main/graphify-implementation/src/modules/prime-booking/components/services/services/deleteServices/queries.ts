import { gql } from '@apollo/client'

export const DELETE_SERVICES = gql`
    mutation DeleteSeatServices($input: DeleteSeatServicesInput!) {
        deleteSeatServices(input: $input) {
            success
            message
            code
        }
    }
`