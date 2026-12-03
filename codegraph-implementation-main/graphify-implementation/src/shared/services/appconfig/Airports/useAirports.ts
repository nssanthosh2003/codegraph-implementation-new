import { useMutation, useQuery } from "@apollo/client"
import { CREATE_AIRPORT, DELETE_AIRPORT, GET_AIRPORTS, UPDATE_AIRPORT, BULK_UPDATE_AIRPORT_STATUS } from "./graphql"
import { client } from "../client"
import { AirportInput } from "../types"

export const useAirports = (airlinecode: string) => {
    return useQuery(GET_AIRPORTS, {
        variables: { airlinecode },
        client:client,
        skip: !airlinecode
    })
}

export const useCreateAirports = (input: AirportInput) => {
    return useMutation(CREATE_AIRPORT, {
        variables: { input },
        client: client
    })
}

export const useUpdateAirports = (input: AirportInput, existingData: AirportInput) => {
    return useMutation(UPDATE_AIRPORT, {
        variables: { input, existingData },
        client: client
    })
}

export const useDeleteAirports = () => {
    return useMutation(DELETE_AIRPORT, {
        client: client
    })
}

export const useBulkUpdateAirportStatus = () => {
    return useMutation(BULK_UPDATE_AIRPORT_STATUS, {
        client: client
    })
}
