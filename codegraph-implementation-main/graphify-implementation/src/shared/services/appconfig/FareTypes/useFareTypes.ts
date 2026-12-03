import { useMutation, useQuery } from "@apollo/client"
import { CREATE_FARETYPE, DELETE_FARETYPE, GET_FARETYPES, UPDATE_FARETYPE, BULK_UPDATE_FARETYPE_STATUS } from "./graphql"
import { client } from "../client"
import { FareTypeInput } from "../types"

export const useFareTypes = (airlinecode: string) => {
    return useQuery(GET_FARETYPES, {
        variables: { airlinecode },
        client: client
    })
}

export const useCreateFareType = (input: FareTypeInput) => {
    return useMutation(CREATE_FARETYPE, {
        variables: { input },
        client: client
    })
}

export const useUpdateFareType = (existingData: FareTypeInput, input: FareTypeInput) => {
    return useMutation(UPDATE_FARETYPE, {
        variables: {existingData, input},
        client: client
    })
}

export const useDeleteFareType = () => {
    return useMutation(DELETE_FARETYPE, {
        client: client
    })
}

export const useBulkUpdateFareTypeStatus = () => {
    return useMutation(BULK_UPDATE_FARETYPE_STATUS, {
        client: client
    })
}
