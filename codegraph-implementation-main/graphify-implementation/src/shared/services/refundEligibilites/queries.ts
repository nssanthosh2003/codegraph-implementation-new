import { gql } from "@apollo/client"

export const GET_REFUND_ELIGIBILITES = gql`
query RetriveOrderRefundEligiblities($input: RefundEligiblitiesInput!) {
  RetriveOrderRefundEligiblities(input: $input) {
    system
    data {
      orderId
      refundStatus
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
        totalPenalty {
          total {
            currencyCode
            value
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
          totalPenalty {
            total {
              currencyCode
              value
            }
           
          }
        }
        travelDocuments {
          travelDocumentId
          documentType
          status
          seatIds
          serviceIds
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
          penalty {
            value
            currencyCode
          }
          refundMethodOptions {
            id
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
      }
      refundProposalReferences {
        refundProposalId
      }
      nonEligibilityReasons {
        code
        title
      }
      dictionaries {
        currency {
          name
          decimalPlaces
        }
      }
    }
  }
}
`