import type { CartConnection } from '@/modules/prime-booking/components/cart/models/BoundDetails/BoundDetails.model'
import type { Connection } from '@/common/models/flights.models'

const baseConnection: Connection = {
  origin: 'JFK',
  destination: 'LAX',
  depatureLocationName: 'New York',
  depatureLocationCode: 'JFK',
  depatureFormatedDay: 'Mon',
  depatureFormatedDate: '01 Jan',
  depatureFormatedTime: '10:00',
  arrivalLocationName: 'Los Angeles',
  arrivalLocationCode: 'LAX',
  arrivalFormatedDay: 'Mon',
  arrivalFormatedDate: '01 Jan',
  arrivalFormatedTime: '13:00',
  formattedTotalDuration: '3h 0m',
  daysIndication: '',
  stopsCode: [],
  passengersCount: [{ passengerTypes: 'ADT', passengerCounts: 1 }],
  operators: [{ operatorsName: 'Test Air', operatorCode: 'TA' }],
  flightNumbers: [{ flightoperatorcode: 'TA', operatorNumbers: '123' }],
  farecard: {} as Connection['farecard'],
}

describe('BoundDetails.model (CartConnection)', () => {
  it('builds a valid CartConnection extending Connection fields', () => {
    const cartConnection: CartConnection = {
      ...baseConnection,
      connectionIndex: 0,
      actionVisible: true,
      isBeingEdited: false,
    }

    expect(cartConnection.origin).toBe('JFK')
    expect(cartConnection.destination).toBe('LAX')
    expect(cartConnection.connectionIndex).toBe(0)
    expect(cartConnection.actionVisible).toBe(true)
    expect(cartConnection.isBeingEdited).toBe(false)
  })

  it('supports optional priceChangeMessage as null', () => {
    const cartConnection: CartConnection = {
      ...baseConnection,
      connectionIndex: 1,
      actionVisible: false,
      isBeingEdited: true,
      priceChangeMessage: null,
    }

    expect(cartConnection.priceChangeMessage).toBeNull()
  })

  it('supports optional priceChangeMessage as a string', () => {
    const cartConnection: CartConnection = {
      ...baseConnection,
      connectionIndex: 2,
      actionVisible: true,
      isBeingEdited: false,
      priceChangeMessage: 'Price has changed',
    }

    expect(cartConnection.priceChangeMessage).toBe('Price has changed')
  })

  it('supports optional onEdit and onDelete callbacks', () => {
    const onEdit = jest.fn()
    const onDelete = jest.fn()
    const cartConnection: CartConnection = {
      ...baseConnection,
      connectionIndex: 3,
      actionVisible: true,
      isBeingEdited: false,
      onEdit,
      onDelete,
    }

    cartConnection.onEdit?.(3)
    cartConnection.onDelete?.(3)

    expect(onEdit).toHaveBeenCalledWith(3)
    expect(onDelete).toHaveBeenCalledWith(3)
  })

  it('allows onEdit/onDelete to be omitted', () => {
    const cartConnection: CartConnection = {
      ...baseConnection,
      connectionIndex: 4,
      actionVisible: false,
      isBeingEdited: false,
    }

    expect(cartConnection.onEdit).toBeUndefined()
    expect(cartConnection.onDelete).toBeUndefined()
  })
})
