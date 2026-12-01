import { gql } from "@apollo/client"

export const GET_REFUND_ELIGIBILITES = gql`
query RetriveOrderRefundEligiblities($input: RefundEligiblitiesInput!) {
  RetriveOrderRefundEligiblities(input: $input) {
    system
    clientFactToken
    data {
      orderId
      refundStatus
      travelers {
        travelerId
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
          nonRefundableAmount {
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
        totalRefund {
          totalUsedAmount {
            total {
              value
              currencyCode
            }
          }
          totalRefundAmounts {
            total {
              value
              currencyCode
            }
          }
          totalPenalty {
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
      }
      totalRefund {
        totalPaidAmount {
          total {
            value
            currencyCode
          }
        }
        totalPenalty {
          total {
            value
            currencyCode
          }
        }
        totalRefundAmounts {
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