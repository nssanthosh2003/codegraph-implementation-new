import { useRefundStore } from '../store/RefundStore'
import { useGlobalStore } from '@/common/store/store/globalStore'
import type { passenger, refundData, serviceData, Tax, PaymentMethod, Amount } from '../types/refund.type'

function mapTaxes(taxes?: Tax[] | null, refundedTaxes: Tax[] = []): Tax[] {
  return (taxes ?? []).map((tax) => ({
    value: tax.value,
    currencyCode: tax.currencyCode,
    code: tax.code,
    category: tax.category || (refundedTaxes.some((refundedTax) =>
      refundedTax.code === tax.code &&
      refundedTax.currencyCode === tax.currencyCode &&
      refundedTax.value > 0
    ) ? 'refundable' : tax.category),
  }))
}

function mapAmount(
  amount?: { base?: { value: number }; taxes?: Tax[] | null; total?: { value: number } | null },
  refundedTaxes: Tax[] = [],
): Amount {
  return {
    baseFare: amount?.base?.value ?? amount?.total?.value ?? 0,
    taxes: mapTaxes(amount?.taxes, refundedTaxes),
  }
}


export function mapPassengers(): passenger[] {
  const travelers = useRefundStore.getState().eligibilitiesData?.travelers ?? []
  const orderResponse = useGlobalStore.getState().retrieveOrderDetails?.response ?? useGlobalStore.getState().retrieveOrderDetails
  const orderPassengers: any[] = orderResponse?.passengers ?? []

  return travelers.map((traveler) => {
    const match = orderPassengers.find((p) => p.id === traveler.travelerId)
    return {
      passengerID: traveler.travelerId,
      firstName: match?.identityDetails?.firstName ?? '',
      lastName: match?.identityDetails?.lastName ?? '',
      passengerType: match?.passengerTypeCode ?? '',
    }
  })
}

export function mapRefundData(): refundData[] {
  const travelers = useRefundStore.getState().eligibilitiesData?.travelers ?? []
  const passengersById = new Map(
    mapPassengers().map((passengerItem) => [passengerItem.passengerID, passengerItem]),
  )

  return travelers.map((traveler) => {
    const passengerDetails = passengersById.get(traveler.travelerId)
    const services: serviceData[] = traveler.travelDocuments.map((doc) => {
      const paymentDetail =
        doc.refundMethodOptions?.[0]?.paymentDetails?.[0]?.paymentMethod
      const nonRefundableAmountSource = doc.nonRefundableAmount ?? null
      const hasNonRefundableAmount = nonRefundableAmountSource !== null
      const payment: PaymentMethod = {
        paymentType: paymentDetail?.paymentType ?? '',
        cardNumber: paymentDetail?.cardNumber ?? '',
      }
      const refundedTaxes = doc.refundAmounts.taxes ?? []
      const refundedAmount = mapAmount(doc.refundAmounts, refundedTaxes)
      const penaltyValue = doc.penalty?.value ?? 0

      return {
        serviceType: doc.documentType,
        serviceTypeId: doc.travelDocumentId,
        currencycode: doc.paidAmount.total?.currencyCode ?? doc.refundAmounts.total.currencyCode,
        totalAmount: mapAmount(doc.paidAmount, refundedTaxes),
        usedAmount: mapAmount(doc.usedAmount),
        penalityAmount: {
          baseFare: doc.penalty?.value ?? 0,
          taxes: [],
        },
        nonRefundableAmount: hasNonRefundableAmount
          ? mapAmount(nonRefundableAmountSource, refundedTaxes)
          : {
              baseFare: 0,
              taxes: [],
            },
        hasNonRefundableAmount,
        refundedAmount: {
          ...refundedAmount,
          baseFare: Math.max(0, refundedAmount.baseFare - penaltyValue),
        },
        payment,
        status: doc.status,
      }
    })

    return {
      passengerId: traveler.travelerId,
      firstName: passengerDetails?.firstName ?? '',
      lastName: passengerDetails?.lastName ?? '',
      passengerType: passengerDetails?.passengerType ?? '',
      services,
    }
  })
}
