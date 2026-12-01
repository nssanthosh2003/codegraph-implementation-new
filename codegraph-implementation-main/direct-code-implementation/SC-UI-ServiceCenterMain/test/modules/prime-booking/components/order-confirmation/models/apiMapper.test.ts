import { formatLocationDisplay, mapRetrieveOrderToOrderConfirmation } from '@/modules/prime-booking/components/order-confirmation/models/apiMapper'

describe('apiMapper', () => {
  it('returns null when response payload is missing', () => {
    expect(mapRetrieveOrderToOrderConfirmation(null)).toBeNull()
    expect(mapRetrieveOrderToOrderConfirmation({})).toBeNull()
  })

  it('formats locations with and without terminal', () => {
    expect(formatLocationDisplay('John F. Kennedy International Airport', 'United States')).toBe(
      'John F. Kennedy International Airport, United States',
    )
    expect(formatLocationDisplay('John F. Kennedy International Airport', 'United States', 1)).toBe(
      'John F. Kennedy International Airport, United States, T1',
    )
  })

  it('maps a minimal response into order confirmation data', () => {
    const result = mapRetrieveOrderToOrderConfirmation({
      response: {
        id: 'ORD-1',
        pnrId: 'PNR-1',
        creationDateTime: '2024-01-15T10:00:00Z',
        passengers: [
          {
            id: 'PAX001',
            identityDetails: { title: 'Mr', firstName: 'John', lastName: 'Doe' },
            passengerTypeCode: 'ADT',
          },
        ],
        connections: [],
        services: [],
        price: { totalPrices: [] },
      },
      warnings: [{ code: 'TEST', message: 'Warning', title: 'Title' }],
    })

    expect(result).not.toBeNull()
    expect(result?.orderId).toBe('ORD-1')
    expect(result?.pnrId).toBe('PNR-1')
    expect(result?.warnings).toHaveLength(1)
    expect(result?.servicesTab.services).toEqual([])
  })
})
