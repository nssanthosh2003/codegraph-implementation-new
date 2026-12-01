import { useMutation, useQuery } from "@apollo/client";
import { CREATE_WAIVER_REASONS, DELETE_WAIVER_REASONS, GET_WAIVER_REASONS, UPDATE_WAIVER_REASONS } from "./graphql";
import { client } from "../client";

export const useWaiverReasons = (airlinecode: string) => {
    return useQuery(GET_WAIVER_REASONS, {
        variables: { airlinecode },
        client: client,
        fetchPolicy: 'cache-and-network', // Ensures fresh data on navigation
        notifyOnNetworkStatusChange: true,
    })
}

export const useCreateWaiverReasons = () => {
    return useMutation(CREATE_WAIVER_REASONS, {
        client: client,
        // Component will handle refetching to prevent double refetch
    })
}

export const useUpdateWaiverReasons = () => {
    return useMutation(UPDATE_WAIVER_REASONS, {
        client: client,
        // Component will handle refetching to prevent double refetch
    })
}

export const useDeleteWaiverReasons = () => {
    return useMutation(DELETE_WAIVER_REASONS, {
        client: client,
        // Component will handle refetching to prevent double refetch
    })
}
