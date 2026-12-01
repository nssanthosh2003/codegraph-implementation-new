import { gql } from "@apollo/client";

export const GET_NOTIFICATIONS = gql`
    query GetNotifications($airlinecode: String) {
        getNotifications(airlinecode: $airlinecode) {
            data {
                id
                message
                startdate
                enddate
                isactive
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const CREATE_NOTIFICATION = gql`
    mutation CreateNotification($input: CreateNotificationInput) {
        createNotification(input: $input) {
            data {
                id
                message
                startdate
                enddate
                isactive
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const UPDATE_NOTIFICATION = gql`
    mutation UpdateNotification($updateNotificationId: Int, $input: CreateNotificationInput) {
        updateNotification(id: $updateNotificationId, input: $input) {
            data {
                id
                message
                startdate
                enddate
                isactive
            }
            warnings {
                code
                message
            }
        }
    }
`;

export const DELETE_NOTIFICATION = gql`
    mutation DeleteNotification($deleteNotificationId: Int) {
        deleteNotification(id: $deleteNotificationId) {
            data {
                status
            }
            warnings {
                code
                message
            }
        }
    }
`;
