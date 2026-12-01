import { gql } from "@apollo/client";

export const GET_CURRENCIES = gql`
    query GetCurrencies($airlinecode: String!) {
        getCurrencies(airlinecode: $airlinecode) {
            data {
                ... on Currency {
                    currencycode
                    currencyname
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

export const CREATE_CURRENCY = gql`
    mutation CreateCurrency($input: CurrencyInput) {
        createCurrency(input: $input) {
            data {
                ... on Currency {
                    currencycode
                    currencyname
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

export const UPDATE_CURRENCY = gql`
    mutation UpdateCurrency($input: CurrencyInput!, $existingData: CurrencyInput) {
        updateCurrency(input: $input, existingData: $existingData) {
            data {
                ... on Currency {
                    currencycode
                    currencyname
                    airline {
                        name
                        airlinecode
                    }
                    country {
                        airline {
                            name
                            airlinecode
                        }
                        countrycode
                        countryname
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

export const DELETE_CURRENCY = gql`
    mutation DeleteCurrency($input: CurrencyInput) {
        deleteCurrency(input: $input) {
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
