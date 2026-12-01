import { gql } from "@apollo/client";

export const GET_CARRIERS = gql`
    query GetAirlines {
        getAirlines {
            warnings {
                code
                message
            }
            data {
                ... on Airline {
                    name
                    airlinecode
                }
            }
        }
    }
`;

export const CREATE_CARRIER = gql`
    mutation CreateAirline($input: AirlineInput!) {
        createAirline(input: $input) {
            warnings {
                code
                message
            }
            data {
                ... on Airline {
                    name
                    airlinecode
                }
            }
        }
    }
`;

export const UPDATE_CARRIER = gql`
    mutation UpdateAirline($airlinecode: String!, $input: AirlineInput!) {
        updateAirline(airlinecode: $airlinecode, input: $input) {
            warnings {
                code
                message
            }
            data {
                ... on Airline {
                    name
                    airlinecode
                }
            }
        }
    }
`;

export const DELETE_CARRIER = gql`
    mutation DeleteAirline($airlinecode: String!) {
        deleteAirline(airlinecode: $airlinecode) {
            warnings {
                code
                message
            }
            data {
                status
            }
        }
    }
`;