import { useMutation, useQuery } from "@apollo/client"
import { client } from "../client"
import { CREATE_LANGUAGES, DELETE_LANGUAGES, GET_LANGUAGES, UPDATE_LANGUAGES } from "./graphql"
import { LanguagesInput } from "../types"

export const useLanguages = (airlinecode:string) => {
    return useQuery(GET_LANGUAGES,{
        variables:{airlinecode},
        client:client
    })
}

export const useCreateLanguages = (input: LanguagesInput) => {
    return useMutation(CREATE_LANGUAGES,{
        variables:{input},
        client:client
    })
}

export const useUpdateLanguages = (existingData:LanguagesInput,input:LanguagesInput) => {
    return useMutation(UPDATE_LANGUAGES,{
        variables:{existingData,input},
        client:client
    })
}

export const useDeleteLanguages = () => {
    return useMutation(DELETE_LANGUAGES,{
        client:client
    })
}
