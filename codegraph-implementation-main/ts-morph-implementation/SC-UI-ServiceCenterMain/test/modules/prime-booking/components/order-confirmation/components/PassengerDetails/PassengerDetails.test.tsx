import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import PassengerDetails from '@/modules/prime-booking/components/order-confirmation/components/PassengerDetails/PassengerDetails'

const mockUseGlobalStore = jest.fn()
const mockMapPassengerCrossellDetails = jest.fn()

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: (selector: any) => mockUseGlobalStore(selector),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/models/mappers/PassengerCrossellMapper', () => ({
  mapPassengerCrossellDetails: (...args: any[]) => mockMapPassengerCrossellDetails(...args),
}))

jest.mock('@/modules/prime-booking/components/passengers-details/components', () => ({
  PersonalDetails: ({ passengerId }: any) => <div data-testid="personal-details">Personal:{passengerId}</div>,
  ContactDetails: ({ passengerId }: any) => <div data-testid="contact-details">Contact:{passengerId}</div>,
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: () => <span data-testid="icon" />,
  Button: ({ children }: any) => <button>{children}</button>,
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/utils/orderConfirmationUtils', () => ({
  formatPassengerTitle: (title?: string) => (title ? `${title}.` : ''),
  orderConfirmationUtils: {
    generatePassengerInitials: (name: string) => (name.includes('John') ? 'JD' : 'XX'),
  },
}))

const baseOrder: any = {
  passenger: {
    PAX1: { title: 'Mr', firstName: 'John', lastName: 'Doe', type: 'ADT' },
  },
}

describe('PassengerDetails', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({ retrieveOrderDetails: { response: { id: 'ORD1' } } })
    )
    mockMapPassengerCrossellDetails.mockReturnValue([
      {
        id: 'PAX1',
        passengerType: 'ADT',
        personalDetails: { title: 'Mr', firstName: 'John', lastName: 'Doe' },
        contact: [{ countryCode: '+91', mobileNumber: { mobileNumber: '9999999999' } }],
      },
    ])
  })

  it('renders empty message when no passengers exist', () => {
    render(<PassengerDetails orderConfirmation={{ passenger: {} } as any} />)
    expect(screen.getByText('No passenger details available')).toBeInTheDocument()
  })

  it('renders passenger row and view button', () => {
    render(<PassengerDetails orderConfirmation={baseOrder} />)
    expect(screen.getByTestId('passenger_0_name')).toHaveTextContent('Mr. John Doe (ADT)')
    expect(screen.getByTestId('passenger_0_edit')).toHaveTextContent('View')
  })

  it('toggles expanded state on edit button click', () => {
    render(<PassengerDetails orderConfirmation={baseOrder} />)

    const toggle = screen.getByTestId('passenger_0_edit')
    fireEvent.click(toggle)
    expect(screen.getByTestId('personal-details')).toBeInTheDocument()
    expect(screen.getByTestId('contact-details')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('passenger_0_edit'))
    expect(screen.queryByTestId('personal-details')).not.toBeInTheDocument()
  })

  it('shows flight-specific empty message when flightId is provided', () => {
    render(<PassengerDetails orderConfirmation={{ passenger: {} } as any} flightId="FL123" />)
    expect(screen.getByText('No passenger details available for this flight')).toBeInTheDocument()
  })

  it('shows unavailable message when retrieveOrderDetails is missing and user opens passenger', () => {
    mockUseGlobalStore.mockImplementation((selector: any) => selector({ retrieveOrderDetails: null }))

    render(<PassengerDetails orderConfirmation={baseOrder} />)
    fireEvent.click(screen.getByTestId('passenger_0_edit'))

    expect(screen.getByText('Passenger details are unavailable from manage-order-retrieve.')).toBeInTheDocument()
  })
})
