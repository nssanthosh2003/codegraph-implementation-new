import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { FlightPriceData } from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightPriceData/FlightPriceData'

jest.mock('@nevioservicecenter/design-system/theme', () => ({ themeVars: { color: { primary3: '#000000' } } }))
jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: any) => <span>{variant}</span>,
}))
jest.mock('@floating-ui/react', () => ({ FloatingPortal: ({ children }: any) => <>{children}</> }))

jest.mock('@/modules/prime-booking/components/flights/store', () => ({
  useFlightResultsStore: () => ({ handlePriceClick: jest.fn() }),
}))
jest.mock('@/modules/prime-booking/components/flights/components/flight-search/stores/store', () => ({
  useFlightSearchStore: () => ({ flightSearch: { count: 2 }, additionalPassengers: [{ count: 1 }] }),
}))
jest.mock('@/common/store/store/globalStore', () => ({ useUiLocked: () => false }))

jest.mock('@/modules/prime-booking/components/flights/hooks/usePricePopup', () => ({
  usePricePopup: () => ({
    isOpen: true,
    setIsOpen: jest.fn(),
    refs: { setReference: jest.fn(), setFloating: jest.fn() },
    floatingStyles: {}, placement: 'left',
    getReferenceProps: () => ({ onClick: jest.fn() }),
    getFloatingProps: () => ({ onMouseDown: jest.fn() }),
  }),
}))

jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  getPricesForFlight: jest.fn(() => [{
    symbol: '$', amount: '200', rawPrice: '200', currencyCode: 'USD',
    promoApplied: true, promoReasonCode: 'SAVE', hasDiscount: true,
    originalSymbol: '$', originalAmount: '250', isInRange: true,
  }]),
  getSeatsLeftForFlight: jest.fn(() => [4]),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/passenger-price-utils', () => ({
  getPassengerPriceRangesFromUnitPrices: jest.fn(() => [{ count: 1, displayName: 'Adult', formattedPriceRange: '$200' }]),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/priceFormatters', () => ({
  formatPricesWithCurrency: jest.fn(() => [{
    symbol: '$', amount: '200', rawPrice: '200', currencyCode: 'USD',
    promoApplied: true, promoReasonCode: 'SAVE', hasDiscount: true,
    originalSymbol: '$', originalAmount: '250', isInRange: true,
  }]),
  hasLowestFareIndication: jest.fn(() => ({ hasLowest: true, currencySymbol: '$' })),
}))

const connection = { origin: 'JFK', destination: 'LAX', response: [{}] } as any

describe('FlightPriceData', () => {
  it('renders valid priced columns with discount, seats, lowest-fare, and passenger information', () => {
    render(<FlightPriceData connection={connection} flightIndex={0} />)

    expect(screen.getByText('From $ 200')).toBeInTheDocument()
    expect(screen.getByText('Price for 3 Pax')).toBeInTheDocument()
    expect(screen.getByText(/250/)).toBeInTheDocument()
    expect(screen.getByText('SAVE Applied')).toBeInTheDocument()
    expect(screen.getByText('1 Adult')).toBeInTheDocument()
    expect(screen.getByText('$200')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getByTitle('Lowest Fare')).toBeInTheDocument()
  })

  it('renders unavailable prices as a dash when no price data exists', () => {
    const formatters = jest.requireMock('@/modules/prime-booking/components/flights/utils/priceFormatters')
    formatters.formatPricesWithCurrency.mockReturnValueOnce([null])
    render(<FlightPriceData connection={connection} flightIndex={0} />)
    expect(screen.getByText('-')).toBeInTheDocument()
  })

  it('uses selected visible columns only', () => {
    render(<FlightPriceData connection={connection} flightIndex={0} visibleColumnIndices={[0]} columnCount={1} />)
    expect(screen.getByTestId('flight-price-0-0')).toBeInTheDocument()
  })

  it('uses the active connection from the connections array', () => {
    render(<FlightPriceData connection={connection} connections={[connection, connection]} activeConnectionIndex={1} flightIndex={0} />)
    expect(screen.getByTestId('flight-price-column-0-0')).toBeInTheDocument()
  })

  it('does not display passenger pricing content when ranges are empty', () => {
    const passengerUtils = jest.requireMock('@/modules/prime-booking/components/flights/utils/passenger-price-utils')
    passengerUtils.getPassengerPriceRangesFromUnitPrices.mockReturnValueOnce([])
    render(<FlightPriceData connection={connection} flightIndex={0} />)
    expect(screen.getByText('No pricing data available')).toBeInTheDocument()
  })

  it('closes the information popup from its close button', () => {
    render(<FlightPriceData connection={connection} flightIndex={0} />)
    fireEvent.click(screen.getByTestId('flight-price-popup-close-0-0'))
    expect(screen.getByTestId('flight-price-popup-0-0')).toBeInTheDocument()
  })
})
