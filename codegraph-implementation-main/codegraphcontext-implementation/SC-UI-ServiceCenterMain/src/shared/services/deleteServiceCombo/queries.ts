import { gql } from "@apollo/client";

export const DELETE_SERVICE_COMBO = gql`
    mutation Mutation($input: DeleteServicesComboInput!) {
        deleteServiceCombo(input: $input) {
            success
            message
            code
        }
    }
`