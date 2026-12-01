import { gql } from "@apollo/client";

export const GET_APPEARANCE = gql`
    query GetActiveAppearance($airlinecode: String!) {
        getActiveAppearance(airlinecode: $airlinecode) {
            data {
                airline {
                    name
                    airlinecode
                }
                themeName
                configuration
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const GET_ALL_APPEARANCES = gql`
    query GetAllAppearances($airlinecode: String!) {
        getAllAppearances(airlinecode: $airlinecode) {
            data {
                ... on Appearance {
                    id
                    themeName
                    configuration
                    isActive
                    created_at
                    created_by
                    updated_at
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

export const CREATE_APPEARANCE = gql`
    mutation CreateAppearance($input: AppearanceInput!) {
        createAppearance(input: $input) {
            data {
                ... on Appearance {
                    id
                    themeName
                    configuration
                    isActive
                    created_at
                    updated_at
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

export const UPDATE_APPEARANCE = gql`
    mutation UpdateAppearance($updateAppearanceId: Int!, $input: AppearanceUpdateInput!) {
        updateAppearance(id: $updateAppearanceId, input: $input) {
            data {
                ... on Appearance {
                    id
                    themeName
                    configuration
                    isActive
                    created_at
                    created_by
                    updated_at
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

export const DELETE_APPEARANCE = gql`
    mutation DeleteAppearance($deleteAppearanceId: Int!) {
        deleteAppearance(id: $deleteAppearanceId) {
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

export const SET_ACTIVE_APPEARANCE = gql`
    mutation SetActiveAppearance($setActiveAppearanceId: Int!) {
        setActiveAppearance(id: $setActiveAppearanceId) {
            data {
                ... on Appearance {
                    id
                    themeName
                    configuration
                    isActive
                    created_at
                    created_by
                    updated_at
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