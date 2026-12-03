import { useMutation, useQuery } from "@apollo/client"
import { CREATE_CABINTYPES, DELETE_CABINTYPES, GET_CABINTYPES, UPDATE_CABINTYPES } from "./graphql"
import { client } from "../client"
import { CabinTypesInput } from "../types"

export const useCabinTypes = (airlinecode:string) => {
    return useQuery(GET_CABINTYPES,{
        variables:{airlinecode},
        client:client,
        fetchPolicy: 'cache-and-network',
        notifyOnNetworkStatusChange: true
    })
}

export const useCreateCabinTypes = () => {
    return useMutation(CREATE_CABINTYPES,{
        client:client
    })
}

export const useUpdateCabinTypes = (existingData:CabinTypesInput, input:CabinTypesInput) => {
    return useMutation(UPDATE_CABINTYPES,{
        variables:{existingData, input},
        client:client
    })
}

export const useDeleteCabinTypes = () => {
    return useMutation(DELETE_CABINTYPES,{
        client:client
    })
}
