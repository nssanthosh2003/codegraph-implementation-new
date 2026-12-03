import { useMutation, useQuery } from "@apollo/client"
import { CREATE_SHOPPINGtYPES, DELETE_SHOPPINGTYPES, GET_SHOPPINGTYPES, UPDATE_SHOPPINGTYPES } from "./graphql"
import { client } from "../client"
import { ShoppingTypesInput } from "../types"

export const useShoppingTypes = (airlinecode:string) => {
    return useQuery(GET_SHOPPINGTYPES,{
        variables:{airlinecode},
        client:client
    })
}

export const useCreateShoppingTypes = (input:ShoppingTypesInput) => {
    return useMutation(CREATE_SHOPPINGtYPES,{
        variables:{input},
        client:client
    })
}

export const useUpdateShoppingTypes = (existingData:ShoppingTypesInput,input:ShoppingTypesInput) => {
    return useMutation(UPDATE_SHOPPINGTYPES,{
        variables:{existingData,input},
        client:client
    })
}

export const UseDeleteShoppingTypes = () =>{
    return useMutation(DELETE_SHOPPINGTYPES,{
        client:client
    })
}
