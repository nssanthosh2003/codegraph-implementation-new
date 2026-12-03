import { gql } from "@apollo/client";

export const GET_PTCDISCOUNTCODE = gql`
    query GetPTCDiscountCodes($airlinecode:String!){
        getPTCDiscountCodes(airlinecode:$airlinecode){
            data{
                ... on PTCDiscountCodes{
                    discountcode
                    name
                    description
                    startdate
                    enddate
                    isactive
                    passengertypes {
                        code
                        name
                        age_lower_bound
                        age_upper_bound
                    }
                    airline {
                        name
                        airlinecode
                    }
                }
            }
            warnings{
                code
                message
            }
        }
    }
`;

export const CREATE_PTCDISCOUNTCODE = gql`
    mutation CreatePTCDiscountCodes($input : PtcDiscountCodesInput){
        createPTCDiscountCodes(input : $input){
            data{
                ... on PTCDiscountCodes{
                    discountcode
                    name
                    description
                    startdate
                    enddate
                    isactive
                    passengertypes {
                        code
                        name
                        age_lower_bound
                        age_upper_bound
                    }
                    airline {
                        name
                        airlinecode
                    }
                }
            }
            warnings{
                code
                message
            }
        }
    }
`;

export const UPDATE_PTCDISCOUNTCODE = gql`
    mutation UpdatePTCDiscountCodes($existingData: PtcDiscountCodesInput, $input: PtcDiscountCodesInput) {
        updatePTCDiscountCodes(existingData: $existingData, input: $input) {
             data{
                ... on PTCDiscountCodes{
                    discountcode
                    name
                    description
                    startdate
                    enddate
                    isactive
                    passengertypes {
                        code
                        name
                        age_lower_bound
                        age_upper_bound
                    }
                    airline {
                        name
                        airlinecode
                    }
                }
            }
            warnings{
                code
                message
            }
        }
    }
`;

export const DELETE_PTCDISCOUNTCODE = gql`
    mutation DeletePTCDiscountCode($input: PtcDiscountCodesInput) {
        deletePTCDiscountCodes(input: $input) {
            data {
                status
            }
            warnings{
                code
                message
            }
        }
    }
`
