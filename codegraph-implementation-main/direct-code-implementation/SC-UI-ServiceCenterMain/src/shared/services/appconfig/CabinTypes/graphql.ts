import { gql } from "@apollo/client";

export const GET_CABINTYPES = gql`
    query GetCabintypes($airlinecode: String!) {
        getCabinTypes(airlinecode: $airlinecode) {
            data {
                ... on CabinTypes {
                    code
                    name
                    airline {
                        name
                        airlinecode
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

export const CREATE_CABINTYPES = gql`
    mutation CreateCabinTypes($input: CabinTypesInput) {
        createCabinTypes(input: $input) {
            data {
                ... on CabinTypes {
                    code
                    name
                    airline {
                        name
                        airlinecode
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

export const UPDATE_CABINTYPES = gql `
    mutation UpdateCabinTypes($existingData: CabinTypesInput, $input: CabinTypesInput) {
        updateCabinTypes(existingData: $existingData, input: $input) {
            data {
                ... on CabinTypes {
                    code
                    name
                    airline {
                        name
                        airlinecode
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

export const DELETE_CABINTYPES = gql`
    mutation DeleteCabinTypes($input: CabinTypesInput) {
        deleteCabinTypes(input: $input) {
            data {
                status
            }
            warnings {
                code
                message
            }
        }
    }
`
