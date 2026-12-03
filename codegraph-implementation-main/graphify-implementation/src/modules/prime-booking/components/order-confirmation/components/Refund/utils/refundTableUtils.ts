import type { Amount } from '../types/refund.type'
import { mapRefundData } from './refundMapper'
import { formatedText } from '../constantvalues'

export function formatAmountWithCode(value: number, currencyCode: string): string {
  const code = currencyCode
  const num = (value ?? 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `${code} ${num}`
}

export function getAmountTotal(amount?: Amount): number {
  if (!amount) return 0
  const taxTotal = amount.taxes.reduce((sum, tax) => sum + tax.value, 0)
  return amount.baseFare + taxTotal
}

export function getPaymentLabel(paymentType: string, cardNumber: string): string {
  if (!paymentType) return ''
  const isCard = paymentType.toLowerCase().includes('card')
  if (isCard && cardNumber) {
    const last4 = cardNumber.slice(-4)
    return `Paid with Card ${last4}`
  }
  return `Paid with ${paymentType}`
}

export function getRefundLabel(paymentType: string, cardNumber: string): string {
  if (!paymentType) return ''
  const isCard = paymentType.toLowerCase().includes('card')
  if (isCard && cardNumber) {
    const last4 = cardNumber.slice(-4)
    return `Refund to Card ${last4}`
  }
  return `Refund to ${paymentType}`
}

export function getRefundStatusLabel(status?: string): string {
  const normalizedStatus = status?.toLowerCase()

  if (normalizedStatus === formatedText.refundable.toLowerCase()) {
    return formatedText.refundable
  }

  if (normalizedStatus === formatedText.refunded.toLowerCase()) {
    return formatedText.refunded
  }

  return formatedText.nonrefundable
}

export function getPassengerDisplayName(firstName: string, lastName: string): string {
  const fullName = `${firstName} ${lastName}`.trim()
  return fullName
}

export function getPassengerTypeLabel(passengerType: string): string {
  return passengerType.trim()
}

export function getPassengerTypeWithIndex(
  currentPassenger: ReturnType<typeof mapRefundData>[number],
  allPassengers: ReturnType<typeof mapRefundData>
): string {
  const baseType = currentPassenger.passengerType.trim()
  let index = 0

  for (const passenger of allPassengers) {
    if (passenger.passengerType.trim() === baseType) {
      index++
      if (passenger.passengerId === currentPassenger.passengerId) {
        break
      }
    }
  }

  return `${baseType} ${index}`
}

export function getPassengerSummary(
  passengerEntry: ReturnType<typeof mapRefundData>[number]
) {
  const currencyCode = passengerEntry.services[0]?.currencycode
  const paidAmount = passengerEntry.services.reduce(
    (sum, service) => sum + getAmountTotal(service.totalAmount),
    0
  )
  const cancellationFee = passengerEntry.services.reduce(
    (sum, service) => sum + getAmountTotal(service.penalityAmount),
    0
  )
  const refundedAmount = passengerEntry.services.reduce(
    (sum, service) => sum + getAmountTotal(service.refundedAmount),
    0
  )
  const uniqueStatuses = [
    ...new Set(passengerEntry.services.map((service) => service.status)),
  ]
  const status =
    uniqueStatuses.length === 1 ? uniqueStatuses[0] : formatedText.refundable

  return {
    currencyCode,
    paidAmount,
    cancellationFee,
    refundedAmount,
    status,
  }
}
