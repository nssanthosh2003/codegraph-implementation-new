import { useMutation, useQuery } from "@apollo/client"
import { CREATE_CARRIER, DELETE_CARRIER, GET_CARRIERS, UPDATE_CARRIER } from "./graphql"
import { client } from "../client"

export const useCarriers = () => {
    return useQuery(GET_CARRIERS, {
        client: client,
        fetchPolicy: 'cache-and-network',
        notifyOnNetworkStatusChange: true
    })
}

export const useCreateCarrier = () => {
    return useMutation(CREATE_CARRIER, {
        client: client
    })
}

export const useUpdateCarrier = () => {
    return useMutation(UPDATE_CARRIER, {
        client: client
    })
}

export const useDeleteCarrier = () => {
    return useMutation(DELETE_CARRIER, {
        client: client
    })
}