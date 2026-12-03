import { useMutation, useQuery } from "@apollo/client"
import { CREATE_COUNTRY, DELETE_COUNTRY, GET_COUNTRIES, UPDATE_COUNTRY } from "./graphql"
import { client } from "../client"
import { CountryInput } from "../types"

export const useGetCountries = ( airlinecode: string ) => {
    return useQuery(GET_COUNTRIES,{
        variables: { airlinecode },
        client: client
    })
}

export const useCreateCountry = ( input: CountryInput ) => {
    return useMutation(CREATE_COUNTRY,{
        variables: { input },
        client: client
    })
}

export const useUpdateCountry = ( existingData: CountryInput, input: CountryInput ) => {
    return useMutation(UPDATE_COUNTRY,{
        variables: { existingData, input },
        client: client
    })
}

export const useDeleteCountry = () => {
    return useMutation(DELETE_COUNTRY,{
        client: client
    })
}
