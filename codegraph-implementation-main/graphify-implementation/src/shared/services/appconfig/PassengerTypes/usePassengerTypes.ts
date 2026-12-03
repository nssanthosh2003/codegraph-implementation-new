import { useMutation, useQuery } from "@apollo/client";
import { CREATE_PASSENGER_TYPE, DELETE_PASSENGER_TYPE, GET_PASSENGER_TYPES, UPDATE_PASSENGER_TYPE } from "./graphql";
import { client } from "../client";
import { PassengerTypeInput } from "../types";

export const usePassengerTypes = (airlinecode: string) => {
    return useQuery(GET_PASSENGER_TYPES, {
        variables: { airlinecode },
        client: client
    })
}

export const useCreatePassengerType = (input: PassengerTypeInput) => {
    return useMutation(CREATE_PASSENGER_TYPE, {
        variables: { input },
        client: client
    })
}

export const useUpdatePassengerType = (input: PassengerTypeInput, existingData: PassengerTypeInput) => {
    return useMutation(UPDATE_PASSENGER_TYPE, {
        variables: {existingData, input},
        client: client
    })
}

export const useDeletePassengerTypes = () => {
    return useMutation(DELETE_PASSENGER_TYPE, {
        client: client
    })
}
