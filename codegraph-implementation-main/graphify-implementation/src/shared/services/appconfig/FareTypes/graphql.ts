import { gql } from "@apollo/client";

export const GET_FARETYPES = gql`
    query GetFareType($airlinecode: String!) {
        getFareType(airlinecode: $airlinecode) {
            data {
                ... on FareType {
                    cffcode
                    farename
                    isactive
                    ranking
                    airline {
                        name
                        airlinecode
                    }
                    country {
                        countrycode
                        countryname
                        airline {
                            name
                            airlinecode
                        }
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

export const CREATE_FARETYPE = gql`
    mutation CreateFareType($input: fareTypeInput) {
        createFareType(input: $input) {
            data {
                ... on FareType {
                    cffcode
                    farename
                    isactive
                    airline {
                        name
                        airlinecode
                    }
                    country {
                        countrycode
                        countryname
                        airline {
                            name
                            airlinecode
                        }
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

export const UPDATE_FARETYPE = gql`
    mutation UpdateFareType($existingData: fareTypeInput, $input: fareTypeInput) {
        updateFareType(existingData: $existingData, input: $input) {
            data {
                ... on FareType {
                    cffcode
                    farename
                    isactive
                    airline {
                        name
                        airlinecode
                    }
                    country {
                        countrycode
                        countryname
                        airline {
                            name
                            airlinecode
                        }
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

export const DELETE_FARETYPE = gql`
    mutation DeleteFareType($input: fareTypeDeleteInput) {
        deleteFareType(input: $input) {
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

export const BULK_UPDATE_FARETYPE_STATUS = gql`
    mutation BulkUpdateFareTypeStatus($input: fareTypeBulkStatusInput) {
        bulkUpdateFareTypeStatus(input: $input) {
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


