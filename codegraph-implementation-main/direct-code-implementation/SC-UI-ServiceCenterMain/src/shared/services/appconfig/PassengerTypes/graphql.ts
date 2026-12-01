import { gql } from "@apollo/client";

export const GET_PASSENGER_TYPES = gql`
    query GetPassengerTypes($airlinecode: String!) {
        getPassengerTypes(airlinecode: $airlinecode) {
            data {
                ... on PassengerTypes {
                    code
                    name
                    age_lower_bound
                    age_upper_bound
                    count
                    can_travel_alone
                    is_loyalty_required
                    is_seated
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

export const CREATE_PASSENGER_TYPE =gql`
    mutation CreatePassengerTypes($input: passengerTypesInput) {
        createPassengerTypes(input: $input) {
            data {
                ... on PassengerTypes {
                        code
                        name
                        age_lower_bound
                        age_upper_bound
                        count
                        can_travel_alone
                        is_loyalty_required
                        is_seated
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

export const UPDATE_PASSENGER_TYPE = gql`
    mutation UpdatePassengerTypes($existingData: passengerTypesInput, $input: passengerTypesInput) {
        updatePassengerTypes(existingData: $existingData, input: $input) {
            data {
                ... on PassengerTypes {
                    code
                    name
                    age_lower_bound
                    age_upper_bound
                    count
                    can_travel_alone
                    is_loyalty_required
                    is_seated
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

export const DELETE_PASSENGER_TYPE = gql`
    mutation DeletePassengerTypes($input: passengerTypesInput) {
        deletePassengerTypes(input: $input) {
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
