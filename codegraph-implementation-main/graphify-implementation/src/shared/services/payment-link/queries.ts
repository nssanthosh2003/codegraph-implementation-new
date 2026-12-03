/**
 * Payment Link GraphQL Queries and Mutations
 * @module shared/services/payment-link/queries
 */
import { gql } from "@apollo/client";

/**
 * Mutation: Create a new payment link for an order
 */
export const CREATE_PAYMENT_LINK = gql`
  mutation CreatePaymentLink($input: CreatePaymentLinkRequest!) {
    createPaymentLink(input: $input) {
      id
      orderId
      locale
      country
      comment
      customerContactDetails {
        firstName
        lastName
        email
        phoneNumber
      }
      agentDetails {
        id
        name
        email
      }
      status
      expires
      documentIssuanceOfficeId
      deliveryChannel
      eventHistory {
        status
        timestamp
      }
      paymentLink
    }
  }
`;

/**
 * Query: Get payment status for an order
 * 
  query GetPaymentStatus($orderId: String!, $orderCreatedAt: Int!) {
    getPaymentStatus(input: { orderId: $orderId, orderCreatedAt: $orderCreatedAt }) {
 */
export const GET_PAYMENT_STATUS = gql`
  query GetPaymentStatus($orderId: String!, $orderCreatedAt: Int!) {
    getPaymentStatus(
      input: { orderId: $orderId, orderCreatedAt: $orderCreatedAt }
    ) {
      paymentStatuses {
        id
        orderId
        status
        paymentLink
        expires
        agentDetails {
          email
          id
          name
        }
        comment
        locale
        country
        customerContactDetails {
          email
          firstName
          lastName
          phoneNumber
        }
        deliveryChannel
        documentIssuanceOfficeId
        eventHistory {
          status
          timestamp
        }
        comment
        paymentInfo {
        itemPayments {
          amount
          itemId
          paymentId
          surcharge
        }

        payments {
          amount
          approvalCode
          cardVendor
          currency
          paymentId
          paymentType
          referenceNumber
          surchargedAmount
        }
      }
      }
    }
  }
`;

/**
 * Mutation: Resend a payment link with updated details
 */
export const RESEND_PAYMENT_LINK = gql`
  mutation ResendPaymentLink($input: ResendPaymentLinkRequest!) {
    resendPaymentLink(input: $input) {
      id
      orderId
      paymentLink
      status
      expires
      customerContactDetails {
        firstName
        lastName
        email
      }
      agentDetails {
        id
        name
      }
      comment
    }
  }
`;
