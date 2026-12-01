import { useMutation, useQuery } from "@apollo/client"
import { CREATE_NOTIFICATION, DELETE_NOTIFICATION, GET_NOTIFICATIONS, UPDATE_NOTIFICATION } from "./graphql"
import { client } from "../client"
import { NotificationInput } from "../types"

export const useGetNotifications = (airlinecode: string) => {
    return useQuery(GET_NOTIFICATIONS,{
        variables: { airlinecode },
        client: client
    })
}

export const useCreateNotification = (input: NotificationInput) => {
    return useMutation(CREATE_NOTIFICATION,{
        variables: { input },
        client: client
    })
}

export const useUpdateNotification = (updateNotificationId: number, input: NotificationInput) => {
    return useMutation(UPDATE_NOTIFICATION,{
        variables: { updateNotificationId, input },
        client: client
    })
}

export const useDeleteNotification = () => {
    return useMutation(DELETE_NOTIFICATION,{
        client: client
    })
}
