import { gql } from "@apollo/client";

export const GET_TRIPTYPES = gql`
    query GetTripTypes($airlinecode: String!){
        getTripTypes (airlinecode: $airlinecode) {
            data{
            ... on TripTypes{
                    code
                    name
                    is_active
                    airline {
                        airlinecode
                        name
                    }
                }
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const CREATE_TRIPTYPES = gql`
    mutation CreateTripTypes($input: TripTypesInput) {
        createTripTypes(input: $input) {
            data{
            ... on TripTypes{
                    code
                    name
                    airline {
                        airlinecode
                        name
                    }
                }
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const UPDATE_TRIPTYPES = gql`
    mutation UpdateTripTypes($existingData: TripTypesInput, $input : TripTypesInput){
        updateTripTypes(existingData: $existingData,input: $input){
            data{
            ... on TripTypes{
                    code
                    name
                    airline {
                        airlinecode
                        name
                    }
                }
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const DELETE_TRIPTYPES = gql`
    mutation DeleteTripTypes($input: TripTypesDeleteInput) {
        deleteTripTypes(input: $input) {
            data {
                status
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const BULK_UPDATE_TRIPTYPES_STATUS = gql`
    mutation BulkUpdateTripTypesStatus($input: TripTypesBulkStatusInput) {
        bulkUpdateTripTypesStatus(input: $input) {
            data {
                status
            }
            warnings {
                code
                message
            }
        }
    }
`;
