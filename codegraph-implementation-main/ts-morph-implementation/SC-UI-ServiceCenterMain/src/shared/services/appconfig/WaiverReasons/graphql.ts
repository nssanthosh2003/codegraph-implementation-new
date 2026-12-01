import { gql } from "@apollo/client";

export const GET_WAIVER_REASONS = gql`
    query GetWaiverReasons($airlinecode: String!) {
        getWaiverReasons(airlinecode: $airlinecode) {
            data {
                ... on WaiverReasons {
                    code
                    reason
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

export const CREATE_WAIVER_REASONS = gql`
    mutation CreateWaiverReason($input: WaiverReasonsInput) {
        createWaiverReason(input: $input) {
            data {
                ... on WaiverReasons {
                    code
                    reason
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

export const DELETE_WAIVER_REASONS = gql`
    mutation DeleteWaiverReason($input: WaiverReasonsInput) {
        deleteWaiverReason(input: $input) {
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

export const UPDATE_WAIVER_REASONS = gql`
    mutation UpdateWavierReason($existingData: WaiverReasonsInput, $input: WaiverReasonsInput) {
        updateWavierReason(ExistingData: $existingData, input: $input) {
            data {
                ... on WaiverReasons {
                    code
                    reason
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
