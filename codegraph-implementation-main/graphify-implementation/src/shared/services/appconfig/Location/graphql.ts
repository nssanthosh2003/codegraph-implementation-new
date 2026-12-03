import { gql } from "@apollo/client";

// === COUNTRY OPERATIONS ===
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

// === CITY OPERATIONS ===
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

// === AIRPORT OPERATIONS ===
export const GET_AIRPORTS = gql`
    query GetAirports($airlinecode: String!) {
        getAirports(airlinecode: $airlinecode) {
            data {
                ... on Airport {
                    airportcode
                    airportname
                    is_active
                    airline {
                        name
                        airlinecode
                    }
                    city {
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
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const CREATE_AIRPORT = gql`
    mutation CreateAirport($input: AirportInput) {
        createAirport(input: $input) {
            data {
                ... on Airport {
                    airportcode
                    airportname
                    airline {
                        name
                        airlinecode
                    }
                    city {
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
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const UPDATE_AIRPORT = gql`
    mutation UpdateAirport($existingData: AirportInput, $input: AirportInput) {
        updateAirport(existingData: $existingData, input: $input) {
            data {
                ... on Airport {
                    airportcode
                    airportname
                    airline {
                        name
                        airlinecode
                    }
                    city {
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
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const DELETE_AIRPORT = gql`
    mutation DeleteAirport($input: AirportDeleteInput!) {
        deleteAirport(input: $input) {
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