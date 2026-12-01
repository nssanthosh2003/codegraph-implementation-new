import type {
  RefundResponseData,
  RefundResultPassenger,
} from '../types/refundResult.type'

interface OrderPassenger {
  id?: string
  identityDetails?: {
    firstName?: string
    lastName?: string
  }
  passengerTypeCode?: string
}

export function mapRefundResponse(
  refundResponse: RefundResponseData,
  orderPassengers: OrderPassenger[]
): RefundResultPassenger[] {
  return (refundResponse.travelers ?? []).map((traveler) => {
    const orderPassenger = orderPassengers.find(
      (passenger) => passenger.id === traveler.travelerId
    )

    return {
      id: traveler.travelerId,
      firstName: orderPassenger?.identityDetails?.firstName ?? '',
      lastName: orderPassenger?.identityDetails?.lastName ?? '',
      passengerType: orderPassenger?.passengerTypeCode ?? '',
      documents: traveler.travelDocuments.map((document) => ({
        id: document.travelDocumentId,
        type: document.documentType,
        amountPaid: document.paidAmount.total?.value ?? 0,
        currencyCode: document.paidAmount.total?.currencyCode ?? '',
        status: document.status,
      })),
    }
  })
}