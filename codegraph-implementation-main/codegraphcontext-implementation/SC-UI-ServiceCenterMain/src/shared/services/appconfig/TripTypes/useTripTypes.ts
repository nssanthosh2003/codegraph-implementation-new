import { useMutation, useQuery } from "@apollo/client"
import { CREATE_TRIPTYPES, DELETE_TRIPTYPES, GET_TRIPTYPES, UPDATE_TRIPTYPES, BULK_UPDATE_TRIPTYPES_STATUS } from "./graphql"
import { client } from "../client"

export const useTripTypes = (airlinecode: string) => {
    return useQuery(GET_TRIPTYPES, {
        variables: { airlinecode },
        client: client,
        fetchPolicy: 'cache-and-network', // Ensures fresh data on navigation
        notifyOnNetworkStatusChange: true,
    })
}

export const useCreateTripTypes = () => {
    return useMutation(CREATE_TRIPTYPES, {
        client: client,
        // Remove automatic refetching to prevent double refetch
        // The component will handle refetching if needed
    })
}

export const useUpdateTripTypes = () => {
    return useMutation(UPDATE_TRIPTYPES, {
        client: client,
        // Remove automatic refetching to prevent double refetch
        // The component will handle refetching if needed
    })
}

export const useDeleteTripTypes = () => {
    return useMutation(DELETE_TRIPTYPES, {
        client: client,
        // Remove automatic refetching to prevent double refetch
        // The component will handle refetching if needed
    })
}

export const useBulkUpdateTripTypesStatus = () => {
    return useMutation(BULK_UPDATE_TRIPTYPES_STATUS, {
        client: client,
        // Remove automatic refetching to prevent double refetch
        // The component will handle refetching if needed
    })
}
