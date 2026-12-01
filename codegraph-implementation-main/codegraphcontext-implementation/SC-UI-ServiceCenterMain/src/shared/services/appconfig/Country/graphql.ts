import { gql } from "@apollo/client";

export const GET_COUNTRIES = gql`
    query GetCountry($airlinecode: String!) {
        getCountries(airlinecode: $airlinecode) {
            data {
                ... on Country {
                    countrycode
                    countryname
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

export const CREATE_COUNTRY = gql`
    mutation CreateCountry($input: CountryInput) {
        createCountry(input: $input) {
            data {
                ... on Country {
                    countrycode
                    countryname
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

export const UPDATE_COUNTRY =gql`
    mutation UpdateCountry($existingData: CountryInput, $input: CountryInput) {
        updateCountry(existingData: $existingData, input: $input) {
            data {
                ... on Country {
                    countrycode
                    countryname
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

export const DELETE_COUNTRY = gql`
    mutation DeleteCountry($input: CountryInput) {
        deleteCountry(input: $input) {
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
