import { gql } from "@apollo/client";

export const GET_LANGUAGES = gql`
    query GetLanguages($airlinecode:String!){
        getLanguages (airlinecode: $airlinecode) {
            data{
            ... on Languages{
                    code
                    name
                    airline {
                        airlinecode
                        name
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

export const CREATE_LANGUAGES = gql`
    mutation CreateLanguages($input: LanguagesInput) {
        createLanguages(input: $input) {
            data {
                ... on Languages {
                    code
                    name
                    airline {
                        airlinecode
                        name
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

export const UPDATE_LANGUAGES = gql `
    mutation UpdateLanguages($existingData:LanguagesInput, $input: LanguagesInput){
        updateLanguages(existingData:$existingData, input: $input){
            data {
                ... on Languages {
                    code
                    name
                    airline {
                        airlinecode
                        name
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

export const DELETE_LANGUAGES = gql`
    mutation DeleteLanguages($input: LanguagesInput) {
        deleteLanguages(input: $input) {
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
