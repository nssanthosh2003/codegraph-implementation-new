import { useMutation, useQuery } from "@apollo/client"
import { CREATE_APPEARANCE, DELETE_APPEARANCE, GET_ALL_APPEARANCES, GET_APPEARANCE, SET_ACTIVE_APPEARANCE, UPDATE_APPEARANCE } from "./graphql"
import { client } from "../client"

export const useAppearance = (airlinecode: string) => {
    return useQuery(GET_APPEARANCE,{
        variables: {airlinecode},
        client: client
    })
}

export const getActiveAppearance = (airlinecode: string) => {
    return client.query({
        query: GET_APPEARANCE,
        variables: {airlinecode},
        fetchPolicy: 'network-only'
    })
}

export const useAllAppearances = (airlinecode: string) => {
    return useQuery(GET_ALL_APPEARANCES,{
        variables: {airlinecode},
        client: client
    })
}

export const useCreateAppearance = () => {
    return useMutation(CREATE_APPEARANCE,{
        client: client
    })
}

export const useUpdateAppearance = () => {
    return useMutation(UPDATE_APPEARANCE,{
        client: client
    })
}

export const useDeleteAppearance = () => {
    return useMutation(DELETE_APPEARANCE, {
        client: client
    })
}

export const useSetActiveAppearance = () => {
    return useMutation(SET_ACTIVE_APPEARANCE, {
        client: client
    })
}