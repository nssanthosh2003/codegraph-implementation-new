import { gql } from '@apollo/client'

export const DELETE_SERVICE = gql`
    mutation DeleteService($input: DeleteSeatServicesInput!) {
        deleteSeatServices(input: $input) {
            code
            message
            success 
        }
    }
`