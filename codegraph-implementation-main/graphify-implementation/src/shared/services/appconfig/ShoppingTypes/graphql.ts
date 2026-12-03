import { gql } from "@apollo/client";

export const GET_SHOPPINGTYPES = gql`
    query GetShoppingTypes($airlinecode: String!){
        getShoppingTypes (airlinecode: $airlinecode) {
            data{
            ... on ShoppingTypes{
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

export const CREATE_SHOPPINGtYPES = gql`
    mutation CreateShoppingTypes($input : ShoppingTypesInput){
        createShoppingType(input: $input){
            data{
            ... on ShoppingTypes{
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

export const UPDATE_SHOPPINGTYPES = gql`
    mutation UpdateShoppingTypes($existingData: ShoppingTypesInput, $input : ShoppingTypesInput){
        updateShoppingTypes(existingData: $existingData,input: $input){
            data{
            ... on ShoppingTypes{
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

export const DELETE_SHOPPINGTYPES = gql`
    mutation DeleteShoppingTypes($input: ShoppingTypesInput) {
        deleteShoppingTypes(input: $input) {
            data {
                status
            }
            warnings {
                code
                message
            }
        }
    }
`
