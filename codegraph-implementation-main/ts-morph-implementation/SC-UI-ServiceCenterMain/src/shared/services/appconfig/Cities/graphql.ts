import { gql } from "@apollo/client";

export const GET_CITIES = gql`
    query GetCities($airlinecode: String) {
        getCities(airlinecode: $airlinecode) {
            data {
                ... on City {
                    citycode
                    cityname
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

export const CREATE_CITY = gql`
    mutation CreateCity($input: CityInput) {
        createCity(input: $input) {
            data {
                ... on City {
                    citycode
                    cityname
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

export const UPDATE_CITY = gql`
    mutation UpdateCity($existingData: CityInput, $input: CityInput) {
        updateCity(existingData: $existingData, input: $input) {
            data {
                ... on City {
                    citycode
                    cityname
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

export const DELETE_CITY = gql`
    mutation DeleteCity($input: CityInput) {
        deleteCity(input: $input) {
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
