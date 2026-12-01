import { gql } from "@apollo/client"

export const GET_REFUND = gql`
mutation CancellationAndRefund($input: CancellationAndRefundInput!) {
  CancellationAndRefund(input: $input) {
    orderId
    totalRefund {
      totalRefundAmounts {
        total {
          value
          currencyCode
        }
      }
      totalPaidAmount {
        total {
          value
          currencyCode
        }
      }
      totalUsedAmount {
        total {
          value
          currencyCode
        }
      }
      totalNonRefundableAmount {
        taxes {
          value
          currencyCode
          code
          category
        }
        totalTaxes {
          value
          currencyCode
        }
        fees {
          value
          currencyCode
          code
          nature
        }
        totalFees {
          value
          currencyCode
        }
      }
    }
    travelers {
      travelerId
      totalRefund {
        totalRefundAmounts {
          total {
            value
            currencyCode
          }
        }
        totalPaidAmount {
          total {
            value
            currencyCode
          }
        }
        totalUsedAmount {
          total {
            value
            currencyCode
          }
        }
      }
      travelDocuments {
        travelDocumentId
        documentType
        status
        refundAmounts {
          base {
            value
            currencyCode
          }
          taxes {
            value
            currencyCode
            code
            category
          }
          totalTaxes {
            value
            currencyCode
          }
          total {
            value
            currencyCode
          }
        }
        paidAmount {
          base {
            value
            currencyCode
          }
          taxes {
            value
            currencyCode
            code
            category
          }
          totalRefundableTax {
            value
            currencyCode
          }
          total {
            value
            currencyCode
          }
        }
        usedAmount {
          base {
            value
            currencyCode
          }
          taxes {
            value
            currencyCode
            code
            category
          }
          totalRefundableTax {
            value
            currencyCode
          }
          total {
            value
            currencyCode
          }
        }
        paymentDetails {
          paymentMethod {
            paymentType
            vendorCode
            cardNumber
            expiryDate
          }
          amount {
            value
            currencyCode
          }
        }
      }
    }
    dictionaries {
      currency {
        name
        decimalPlaces
      }
    }
    errors {
      code
      title
      detail
    }
  }
}
`