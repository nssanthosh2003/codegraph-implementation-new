import { gql } from "@apollo/client";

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

export const BULK_UPDATE_AIRPORT_STATUS = gql`
    mutation BulkUpdateAirportStatus($input: AirportBulkStatusInput) {
        bulkUpdateAirportStatus(input: $input) {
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
