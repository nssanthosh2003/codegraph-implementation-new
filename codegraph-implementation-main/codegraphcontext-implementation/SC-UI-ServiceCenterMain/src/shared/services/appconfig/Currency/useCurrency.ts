import { useMutation, useQuery } from "@apollo/client"
import { CREATE_CURRENCY, DELETE_CURRENCY, GET_CURRENCIES, UPDATE_CURRENCY } from "./graphql"
import { client } from "../client"
import { CurrencyInput } from "../types"

export const useCurrencies = (airlinecode: string) => {
    return useQuery(GET_CURRENCIES, {
        variables: { airlinecode },
        client: client,
        fetchPolicy: 'cache-and-network',
        notifyOnNetworkStatusChange: true
    })
}

export const useCreateCurrency = () => {
    return useMutation(CREATE_CURRENCY, {
        client: client
    })
}

export const useUpdateCurrency = () => {
    return useMutation(UPDATE_CURRENCY, {
        client: client
    })
}

export const useDeleteCurrency = () => {
    return useMutation(DELETE_CURRENCY, {
        client: client
    })
}
