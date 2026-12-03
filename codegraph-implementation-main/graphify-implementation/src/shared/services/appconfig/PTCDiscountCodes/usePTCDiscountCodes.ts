import { useMutation, useQuery } from "@apollo/client"
import { CREATE_PTCDISCOUNTCODE, DELETE_PTCDISCOUNTCODE, GET_PTCDISCOUNTCODE, UPDATE_PTCDISCOUNTCODE } from "./graphql"
import { client } from "../client"
import { PtcDiscountCodesInput } from "../types"

export const useGetPTCDiscountCodes = (airlinecode:string) => {
    return useQuery(GET_PTCDISCOUNTCODE,{
        variables:{airlinecode},
        client:client
    })
}

export const useCreatePTCDiscountCode = () => {
    return useMutation(CREATE_PTCDISCOUNTCODE,{
        client:client
    })
}

export const useDeletePTCDiscountCode = () => {
    return useMutation(DELETE_PTCDISCOUNTCODE,{
        client:client
    })
}

export const useUpdatePTCDiscountCode = () => {
    return useMutation(UPDATE_PTCDISCOUNTCODE,{
        client:client
    })
}
