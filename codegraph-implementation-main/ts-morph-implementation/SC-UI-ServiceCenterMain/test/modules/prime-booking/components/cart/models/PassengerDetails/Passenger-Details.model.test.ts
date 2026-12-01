import type { CartPassenger, CartPassengerDetails } from '@/modules/prime-booking/components/cart/models/PassengerDetails/Passenger-Details.model'
import type { PassengerDetails, PassengerData } from '@/common/models/passenger.models'

const buildPassengerDetails = (overrides: Partial<PassengerData> = {}): PassengerDetails => [
  {
    id: 'p1',
    typeIndex: 1,
    passengerType: 'ADT',
    personalDetails: {
      title: 'Mr',
      firstName: 'John',
      lastName: 'Doe',
      gender: 'M',
      dob: '1990-01-01',
    } as any,
    isSecureFlight: false,
    ...overrides,
  },
]

describe('Passenger-Details.model (CartPassenger)', () => {
  it('builds a CartPassenger array with isPrimary flag', () => {
    const passengers = buildPassengerDetails()
    const cartPassenger = Object.assign(passengers, { isPrimary: true }) as CartPassenger

    expect(cartPassenger).toHaveLength(1)
    expect(cartPassenger[0].id).toBe('p1')
    expect(cartPassenger.isPrimary).toBe(true)
  })

  it('allows isPrimary to be omitted (optional)', () => {
    const passengers = buildPassengerDetails()
    const cartPassenger = passengers as CartPassenger

    expect(cartPassenger.isPrimary).toBeUndefined()
  })

  it('allows isPrimary to be explicitly false', () => {
    const passengers = buildPassengerDetails()
    const cartPassenger = Object.assign(passengers, { isPrimary: false }) as CartPassenger

    expect(cartPassenger.isPrimary).toBe(false)
  })
})

describe('Passenger-Details.model (CartPassengerDetails)', () => {
  it('builds a valid CartPassengerDetails object', () => {
    const onEdit = jest.fn()
    const onDelete = jest.fn()

    const details: CartPassengerDetails = {
      groupedPassengers: [
        { displayLabel: 'Adults', passengers: buildPassengerDetails() },
        { displayLabel: 'Children', passengers: buildPassengerDetails({ passengerType: 'CHD' }) },
      ],
      passengerTypeSummary: '1 Adult, 1 Child',
      onEdit,
      onDelete,
    }

    expect(details.groupedPassengers).toHaveLength(2)
    expect(details.groupedPassengers[0].displayLabel).toBe('Adults')
    expect(details.passengerTypeSummary).toBe('1 Adult, 1 Child')

    details.onEdit()
    details.onDelete()

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('supports an empty groupedPassengers list', () => {
    const details: CartPassengerDetails = {
      groupedPassengers: [],
      passengerTypeSummary: 'No passengers',
      onEdit: jest.fn(),
      onDelete: jest.fn(),
    }

    expect(details.groupedPassengers).toEqual([])
  })
})
