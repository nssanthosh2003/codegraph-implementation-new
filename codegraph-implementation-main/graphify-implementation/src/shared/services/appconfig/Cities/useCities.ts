import { useMutation, useQuery } from "@apollo/client"
import { CREATE_CITY, DELETE_CITY, GET_CITIES, UPDATE_CITY } from "./graphql"
import { client } from "../client"
import { CityInput } from "../types"

export const useCities = ( airlinecode: string ) => {
    return useQuery(GET_CITIES, {
        variables: { airlinecode },
        client: client
    })
}

export const useCreateCity = (input: CityInput ) => {
    return useMutation(CREATE_CITY, {
        variables: { input },
        client: client
    })
}

export const useUpdateCity = (existingData: CityInput, input: CityInput) => {
    return useMutation(UPDATE_CITY, {
        variables: { existingData, input },
        client: client
    })
}

export const useDeleteCity = () => {
    return useMutation(DELETE_CITY, {
        client: client
    })
}
