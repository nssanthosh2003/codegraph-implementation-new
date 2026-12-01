import mockData from '../types/mockData.json'
import PassengerMockData from '../types/passengerMock.json';
import type { passenger, refundData, serviceData, Tax, PaymentMethod, Amount } from '../types/refund.type'

const travelers = mockData.data.RetriveOrderRefundEligiblities.data.travelers

function mapTaxes(taxes: Tax[] = []): Tax[] {
  return taxes.map((tax) => ({
    value: tax.value,
    currencyCode: tax.currencyCode,
    code: tax.code,
    category: tax.category,
  }))
}

function mapAmount(amount?: { base?: { value: number }; taxes?: Tax[]; total?: { value: number } }): Amount {
  return {
    baseFare: amount?.base?.value ?? amount?.total?.value ?? 0,
    taxes: mapTaxes(amount?.taxes),
  }
}


export function mapPassengers(): passenger[] {
  return PassengerMockData.data.map((traveler) => ({
    passengerID: traveler.passengerID,
    // firstName, lastName, passengerType are not present in refund eligibility response;
    // populate from order/booking data when available
    firstName: traveler.firstName,
    lastName: traveler.lastName,
    passengerType: traveler.passengerType,
  }))
}

export function mapRefundData(): refundData[] {
  const passengersById = new Map(
    mapPassengers().map((passengerItem) => [passengerItem.passengerID, passengerItem]),
  )

  return travelers.map((traveler) => {
    const passengerDetails = passengersById.get(traveler.travelerId)
    const services: serviceData[] = traveler.travelDocuments.map((doc) => {
      const paymentDetail =
        doc.refundMethodOptions?.[0]?.paymentDetails?.[0]?.paymentMethod

      const payment: PaymentMethod = {
        paymentType: paymentDetail?.paymentType ?? '',
        cardNumber: paymentDetail?.cardNumber ?? '',
      }

      return {
        serviceType: doc.documentType,
        serviceTypeId: doc.travelDocumentId,
        currencycode: doc.paidAmount.total.currencyCode,
        totalAmount: mapAmount(doc.paidAmount),
        usedAmount: mapAmount(doc.usedAmount),
        penalityAmount: {
          baseFare: doc.penalty?.value ?? 0,
          taxes: [],
        },
        refundedAmount: mapAmount(doc.refundAmounts),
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
