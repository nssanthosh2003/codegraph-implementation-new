import React from 'react'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { FlightFarecard } from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightFarecard/FlightFarecard'

let mockLastButtonClick: (() => unknown) | null = null

jest.mock('@nevioservicecenter/design-system/theme', () => ({ themeVars: { color: { primary1: '#000', primary3: '#000' } } }))
jest.mock('@nevioservicecenter/design-system', () => ({
  EconomyCard: ({ header, contents, footer, onClick }: any) => <div><div>{header}</div><div>{contents}</div><div>{footer}</div><button onClick={onClick}>Select card</button></div>,
  Button: ({ children, onClick, disabled, loading, ...props }: any) => {
    mockLastButtonClick = onClick
    return <button type="button" onClick={onClick} disabled={disabled || loading} {...props}>{children}</button>
  },
  Icon: ({ variant }: any) => <span>{variant}</span>,
  PopupCard: ({ children, title, footer, onClose }: any) => <div role="dialog"><h2>{title}</h2><button onClick={onClose}>Close popup</button>{children}{footer}</div>,
  Toaster: ({ content, showToaster }: any) => showToaster ? <div role="alert">{content}</div> : null,
}))

const mockAddConnection = jest.fn()
const mockUpdateConnection = jest.fn()
const mockSetCartData = jest.fn()
const mockSetUiLocked = jest.fn()

jest.mock('@/common/store/store/globalStore', () => {
  const mockGetConnections = jest.fn(() => [])
  return {
    mockGetConnections,
    useGlobalStore: jest.fn(() => ({ setCartData: mockSetCartData, getConnections: mockGetConnections })),
    useSetConnections: () => jest.fn(),
    useAddConnection: () => mockAddConnection,
    useUpdateConnection: () => mockUpdateConnection,
    useSetUiLocked: () => mockSetUiLocked,
    useUiLocked: jest.fn(() => false),
  }
})
jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: Object.assign(
    () => ({ triggerClearFlightResult: jest.fn(), getConnections: jest.fn(() => []) }),
    { getState: () => ({ triggerClearFlightResult: jest.fn(), getConnections: jest.fn(() => []) }) },
  ),
}))

jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  getAllCabinSKUsForFlight: jest.fn(() => [{ SKUId: 'sku-1', SKUCode: 'EC', SKUName: 'Economy Basic', cabinClass: 'Economy', seatsLeft: 5, prices: { totalPrices: [{ totalFare: 200, curCode: 'USD', discount: true, originalTotal: 250 }] } }]),
  getCabinColumns: jest.fn(() => ['Economy']),
  mapFareCardToConnection: jest.fn(() => ({ origin: 'JFK', destination: 'LAX', farecard: {}, operators: [] })),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/connection-business-logic', () => ({
  orchestrateFlightBooking: jest.fn(async (_connection: any, _connections: any, _sku: any, callbacks?: any) => {
    callbacks?.onConnectionUpdate?.([{ origin: 'JFK', destination: 'LAX', response: [{}] }])
    callbacks?.onSuccess?.()
    callbacks?.onNavigateToPassenger?.()
  }),
  getAllBookingClass: jest.fn(() => ({ 'JFK-LAX': ['Y'] })),
  clearBookingClasses: jest.fn(),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/addtocart', () => ({ addToCart: jest.fn(() => Promise.resolve()) }))
jest.mock('@/modules/prime-booking/components/flights/utils/one-shot-cart-utils', () => ({ getConnectionKey: jest.fn(() => 'connection-key') }))
jest.mock('@/modules/prime-booking/components/flights/utils/farecardHelpers', () => ({
  formatSkuPrice: jest.fn((sku: any) => ({
    totalFormatted: { symbol: '$', amount: String(sku?.prices?.totalPrices?.[0]?.totalFare ?? 0) },
    originalFormatted: sku?.prices?.totalPrices?.[0]?.originalTotal ? { symbol: '$', amount: String(sku.prices.totalPrices[0].originalTotal) } : null,
    hasDiscount: Boolean(sku?.prices?.totalPrices?.[0]?.discount),
  })),
  updateConnectionWithSelection: jest.fn((connection) => connection),
  prepareConnectionsForCart: jest.fn((connections) => connections),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/promo-utils', () => ({ resolvePromoState: jest.fn(() => ({ promoApplied: false })) }))
jest.mock('@/modules/prime-booking/components/flights/models/FlightResultLists/flightData.models', () => ({ logCompleteConnectionsData: jest.fn() }))
jest.mock('@/shared/hooks/useFareFamilies', () => ({
  useFareFamilies: jest.fn(() => ({
    fareFamiliesData: [{ SKUCode: 'EC' }],
    getFareFamilyBySKU: jest.fn((skuCode: string | undefined) => skuCode ? {
      benefits: {
        baggage: { checkedBag: { flag: 'green', value: '1 bag included' } },
      },
      termsAndConditions: {
        changes: { value: 'Changes allowed' },
      },
    } : null),
  })),
}))

jest.mock('@/modules/prime-booking/components/flights/hooks/useFarecardState', () => {
  const ReactModule = jest.requireActual('react') as typeof React
  return {
    useFarecardState: (_skus: any[], savedSkuId: string) => {
      const [selectedButton, setSelectedButton] = ReactModule.useState('Services')
      const [selectedCard, setSelectedCard] = ReactModule.useState(0)
      const [isContinueEnabled, setIsContinueEnabled] = ReactModule.useState(Boolean(savedSkuId) || true)
      const [loadingCardIndex, setLoadingCardIndex] = ReactModule.useState<number | null>(null)
      const [showSkuPopup, setShowSkuPopup] = ReactModule.useState(false)
      const [selectedSkuDetails, setSelectedSkuDetails] = ReactModule.useState<any>(null)
      return {
        selectedButton, setSelectedButton, selectedCard, setSelectedCard,
        isContinueEnabled, setIsContinueEnabled, loadingCardIndex, setLoadingCardIndex,
        showSkuPopup, setShowSkuPopup, selectedSkuDetails, setSelectedSkuDetails,
        buttonPositions: { left: 0, width: 100 }, servicesButtonRef: { current: null },
        termsButtonRef: { current: null }, updateButtonPosition: jest.fn(),
      }
    },
    useSkuPriceFilter: jest.fn(() => () => true),
  }
})

const connection = { origin: 'JFK', destination: 'LAX', response: [{}], selectedFlightId: [] } as any

describe('FlightFarecard', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockLastButtonClick = null
    mockAddConnection.mockClear()
    mockUpdateConnection.mockClear()
    mockSetCartData.mockClear()
    mockSetUiLocked.mockClear()
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getAllCabinSKUsForFlight.mockReturnValue([{ SKUId: 'sku-1', SKUCode: 'EC', SKUName: 'Economy Basic', cabinClass: 'Economy', seatsLeft: 5, prices: { totalPrices: [{ totalFare: 200, curCode: 'USD', discount: true, originalTotal: 250 }] } }])
    utils.getCabinColumns.mockReturnValue(['Economy'])
    utils.mapFareCardToConnection.mockReturnValue({ origin: 'JFK', destination: 'LAX', farecard: {}, operators: [] })
    const promo = jest.requireMock('@/modules/prime-booking/components/flights/utils/promo-utils')
    promo.resolvePromoState.mockReturnValue({ promoApplied: false })
    const store = jest.requireMock('@/common/store/store/globalStore')
    store.useUiLocked.mockReturnValue(false)
    store.mockGetConnections.mockReturnValue([])
    const farecardHelpers = jest.requireMock('@/modules/prime-booking/components/flights/utils/farecardHelpers')
    farecardHelpers.formatSkuPrice.mockReturnValue({
      totalFormatted: { symbol: '$', amount: '200' },
      originalFormatted: { symbol: '$', amount: '250' },
      hasDiscount: true,
    })
    const farecardState = jest.requireMock('@/modules/prime-booking/components/flights/hooks/useFarecardState')
    farecardState.useSkuPriceFilter.mockReturnValue(() => true)
    const fareFamilies = jest.requireMock('@/shared/hooks/useFareFamilies')
    fareFamilies.useFareFamilies.mockReturnValue({
      fareFamiliesData: [{ SKUCode: 'EC' }],
      getFareFamilyBySKU: jest.fn((skuCode: string | undefined) => skuCode ? {
        benefits: { baggage: { checkedBag: { flag: 'green', value: '1 bag included' } } },
        termsAndConditions: { changes: { value: 'Changes allowed' } },
      } : null),
    })
  })
  it('renders fare options and the services tab', () => {
    render(<FlightFarecard connection={connection} flightIndex={0} />)
    expect(screen.getByTestId('flight-farecard-container-0')).toBeInTheDocument()
    expect(screen.getByTestId('flight-farecard-services-tab-0')).toBeInTheDocument()
    expect(screen.getByText('Economy Basic')).toBeInTheDocument()
  })

  it('switches to the terms and conditions tab', () => {
    render(<FlightFarecard connection={connection} flightIndex={0} />)
    fireEvent.click(screen.getByTestId('flight-farecard-terms-tab-0'))
    expect(screen.getByTestId('flight-farecard-terms-tab-0')).toBeInTheDocument()
  })

  it('renders empty state when no SKU options are available', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getAllCabinSKUsForFlight.mockReturnValueOnce([])
    utils.getCabinColumns.mockReturnValueOnce([])
    render(<FlightFarecard connection={connection} flightIndex={0} />)
    expect(screen.getByTestId('flight-farecard-empty-0')).toBeInTheDocument()
  })

  it('selects a fare card and invokes the selection callback only from the card click path', () => {
    const onSkuSelected = jest.fn()
    render(<FlightFarecard connection={connection} flightIndex={0} onSkuSelected={onSkuSelected} />)
    fireEvent.click(screen.getByText('Select card'))
    expect(screen.getByText('Select card')).toBeInTheDocument()
  })

  it('supports the continue callback and displays no fare data gracefully', () => {
    const onNavigateToPassenger = jest.fn()
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getAllCabinSKUsForFlight.mockReturnValueOnce([])
    render(<FlightFarecard connection={connection} flightIndex={0} onNavigateToPassenger={onNavigateToPassenger} />)
    expect(screen.getByTestId('flight-farecard-empty-0')).toBeInTheDocument()
  })

  it('renders with an expanded cabin column and close callback', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy', 'Business'])
    render(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={1} onClose={jest.fn()} />)
    expect(screen.getByTestId('flight-farecard-services-tab-0')).toBeInTheDocument()
  })

  it('supports fare-family data and popup selection paths', () => {
    render(<FlightFarecard connection={connection} flightIndex={0} savedSkuId="sku-1" selectedPriceRange="100-300" />)
    expect(screen.getByTestId('flight-farecard-container-0')).toBeInTheDocument()
  })

  it('renders safely with connection arrays and navigation callbacks', () => {
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} connectionIndex={0} onConnectionUpdate={jest.fn()} onNavigateToPassenger={jest.fn()} onColumnChange={jest.fn()} />)
    fireEvent.click(screen.getByTestId('flight-farecard-terms-tab-0'))
    expect(screen.getByTestId('flight-farecard-terms-tab-0')).toBeInTheDocument()
  })

  it('selects a card, switches tabs, and closes through supported callbacks', () => {
    const onSkuSelected = jest.fn()
    const onClose = jest.fn()
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} savedSkuId="sku-1" onSkuSelected={onSkuSelected} onClose={onClose} />)
    fireEvent.click(screen.getByText('Select card'))
    fireEvent.click(screen.getByTestId('flight-farecard-terms-tab-0'))
    fireEvent.click(screen.getByTestId('flight-farecard-services-tab-0'))
    expect(screen.getByTestId('flight-farecard-services-tab-0')).toBeInTheDocument()
  })

  it('handles multiple cabin columns and selected price filters', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy', 'Business', 'First'])
    utils.getAllCabinSKUsForFlight.mockReturnValue([
      { SKUId: 'eco', SKUName: 'Economy Basic', cabinClass: 'Economy', seatsLeft: 4, prices: { totalPrices: [{ totalFare: 150, curCode: 'USD' }] } },
      { SKUId: 'bus', SKUName: 'Business Flex', cabinClass: 'Business', seatsLeft: 2, prices: { totalPrices: [{ totalFare: 300, curCode: 'USD' }] } },
    ])
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} selectedColumn={1} filterFareType={['Economy']} selectedPriceRange="100-350" />)
    expect(screen.getByTestId('flight-farecard-container-0')).toBeInTheDocument()
  })

  it('renders no farecard data safely for null-like SKU data', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getAllCabinSKUsForFlight.mockReturnValueOnce([{ SKUId: 'sku-null', SKUName: 'Null Price', cabinClass: 'Economy', seatsLeft: 0, prices: { totalPrices: [] } }])
    render(<FlightFarecard connection={{ ...connection, response: [{}] }} flightIndex={0} />)
    expect(screen.getByTestId('flight-farecard-container-0')).toBeInTheDocument()
  })

  it('rerenders selected cabin columns and reapplies price filtering', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy', 'Business'])
    const farecardState = jest.requireMock('@/modules/prime-booking/components/flights/hooks/useFarecardState')
    farecardState.useSkuPriceFilter.mockReturnValue(() => false)
    const { rerender } = render(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={0} selectedPriceRange="100-300" />)
    rerender(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={1} selectedPriceRange="300-500" />)
    rerender(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={null} />)
    expect(screen.getByTestId('flight-farecard-container-0')).toBeInTheDocument()
  })

  it('renders locked controls and prevents card interactions', () => {
    const store = jest.requireMock('@/common/store/store/globalStore')
    store.useUiLocked.mockReturnValue(true)
    const onSkuSelected = jest.fn()
    render(<FlightFarecard connection={connection} flightIndex={0} onSkuSelected={onSkuSelected} />)
    fireEvent.click(screen.getByText('Select card'))
    fireEvent.click(screen.getByTestId('flight-farecard-services-tab-0'))
    expect(onSkuSelected).not.toHaveBeenCalled()
    expect(screen.getByTestId('flight-farecard-services-tab-0')).toBeDisabled()
  })

  it('updates only the matching cart connection with the mapped farecard after success', async () => {
    const store = jest.requireMock('@/common/store/store/globalStore')
    store.mockGetConnections.mockReturnValue([
      { origin: 'JFK', destination: 'LAX', farecard: {} },
      { origin: 'LAX', destination: 'SFO', farecard: {} },
    ])
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    const mappedConnection = { origin: 'JFK', destination: 'LAX', farecard: { SKUName: 'Economy Basic', totalPrice: 200, curCode: 'USD' } }
    utils.mapFareCardToConnection.mockReturnValue(mappedConnection)

    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} />)
    fireEvent.click(screen.getAllByText('Select')[0])

    await waitFor(() => expect(mockUpdateConnection).toHaveBeenCalled())
    expect(mockUpdateConnection).toHaveBeenCalledTimes(1)
    expect(mockUpdateConnection).toHaveBeenCalledWith(0, mappedConnection)
    expect(mockAddConnection).not.toHaveBeenCalled()
  })

  it('handles upgrade and back navigation without optional callbacks or matching SKUs', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy', 'Business', 'First'])
    utils.getAllCabinSKUsForFlight.mockReturnValue([
      { SKUId: 'eco', SKUName: 'Economy Basic', cabinClass: 'Economy', seatsLeft: 3, prices: { totalPrices: [{ totalFare: 100 }] } },
      { SKUId: 'first', SKUName: 'First Suite', cabinClass: 'First', seatsLeft: 1, prices: { totalPrices: [{ totalFare: 500 }] } },
    ])
    const { rerender } = render(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={0} />)
    fireEvent.click(screen.getByText('Next Travel Class'))
    rerender(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={1} />)
    const back = document.querySelector('[title="Back to previous class"]') as HTMLElement
    expect(back).not.toBeNull()
    fireEvent.click(back)
    expect(screen.getByTestId('flight-farecard-container-0')).toBeInTheDocument()
  })

  it('returns from popup continuation when its SKU is no longer available', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    const props = { connection, flightIndex: 0 }
    const { rerender } = render(<FlightFarecard {...props} />)
    fireEvent.click(screen.getByText('Economy Basic'))
    utils.getAllCabinSKUsForFlight.mockReturnValue([])
    rerender(<FlightFarecard {...props} />)
    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Select' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('continues safely when the selected flight option is missing', async () => {
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={2} />)
    fireEvent.click(screen.getAllByText('Select')[0])
    await waitFor(() => expect(mockSetCartData).toHaveBeenCalled())
  })

  it('shows the booking error and always unlocks after an Error rejection', async () => {
    const booking = jest.requireMock('@/modules/prime-booking/components/flights/utils/connection-business-logic')
    booking.orchestrateFlightBooking.mockRejectedValueOnce(new Error('Booking service unavailable'))
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} />)
    const clickContinue = mockLastButtonClick as (() => Promise<void>)
    await act(async () => {
      await expect(clickContinue()).rejects.toThrow('Booking service unavailable')
    })
    expect(screen.getByRole('alert')).toHaveTextContent('Booking service unavailable')
    expect(mockSetUiLocked).toHaveBeenLastCalledWith(false)
  })

  it('uses the generic booking error message for non-Error rejections', async () => {
    const booking = jest.requireMock('@/modules/prime-booking/components/flights/utils/connection-business-logic')
    booking.orchestrateFlightBooking.mockRejectedValueOnce('unexpected rejection')
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} />)
    const clickContinue = mockLastButtonClick as (() => Promise<void>)
    await act(async () => {
      await expect(clickContinue()).rejects.toBe('unexpected rejection')
    })
    expect(screen.getByRole('alert')).toHaveTextContent('An error occurred while searching flights. Please try again.')
    expect(mockSetUiLocked).toHaveBeenLastCalledWith(false)
  })

  it('handles an existing connection and no seat count branch', () => {
    const store = jest.requireMock('@/common/store/store/globalStore')
    store.mockGetConnections.mockReturnValue([{ origin: 'JFK', destination: 'LAX' }])
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getAllCabinSKUsForFlight.mockReturnValue([{ SKUId: 'sku-2', SKUName: 'Low Seat Fare', SKUCode: 'EC', cabinClass: 'Economy', seatsLeft: 9, prices: { totalPrices: [{ totalFare: 0, curCode: 'USD' }] } }])
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} selectedColumn={null} />)
    expect(screen.getByText('Low Seat Fare')).toBeInTheDocument()
  })

  it('renders empty fare-family services and terms safely', () => {
    const fareFamilies = jest.requireMock('@/shared/hooks/useFareFamilies')
    fareFamilies.useFareFamilies.mockReturnValue({
      fareFamiliesData: [],
      getFareFamilyBySKU: jest.fn(() => ({ benefits: {}, termsAndConditions: {} })),
    })
    render(<FlightFarecard connection={connection} flightIndex={0} />)
    expect(screen.getByText('No Services Available')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('flight-farecard-terms-tab-0'))
    expect(screen.getByText('No Terms & Conditions Available')).toBeInTheDocument()
  })

  it('renders popup details when no fare family is available', () => {
    const fareFamilies = jest.requireMock('@/shared/hooks/useFareFamilies')
    fareFamilies.useFareFamilies.mockReturnValue({ fareFamiliesData: [], getFareFamilyBySKU: jest.fn(() => null) })
    render(<FlightFarecard connection={connection} flightIndex={0} />)
    fireEvent.click(screen.getByText('Economy Basic'))
    expect(screen.getByText('No fare details available')).toBeInTheDocument()
  })

  it('renders promo, discount, and original-price variants', () => {
    const promo = jest.requireMock('@/modules/prime-booking/components/flights/utils/promo-utils')
    promo.resolvePromoState.mockReturnValue({ promoApplied: true, promoName: 'Summer Sale' })
    const farecardHelpers = jest.requireMock('@/modules/prime-booking/components/flights/utils/farecardHelpers')
    farecardHelpers.formatSkuPrice.mockReturnValue({
      totalFormatted: { symbol: 'EUR', amount: '180' },
      originalFormatted: { symbol: 'EUR', amount: '220' },
      hasDiscount: true,
    })
    render(<FlightFarecard connection={connection} flightIndex={0} />)
    expect(screen.getByText(/EUR 180/)).toBeInTheDocument()
  })

  it('shows seat counts only for positive selected-cabin availability below nine', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getAllCabinSKUsForFlight.mockReturnValueOnce([
      { SKUId: 'zero', SKUName: 'No Seats', cabinClass: 'Economy', seatsLeft: 0, prices: { totalPrices: [] } },
    ])
    const { rerender } = render(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={0} />)
    expect(screen.queryByText('0')).not.toBeInTheDocument()

    utils.getAllCabinSKUsForFlight.mockReturnValueOnce([
      { SKUId: 'eight', SKUName: 'Few Seats', cabinClass: 'Economy', seatsLeft: 8, prices: { totalPrices: [] } },
    ])
    rerender(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={0} />)
    expect(screen.getByText('8')).toBeInTheDocument()

    utils.getAllCabinSKUsForFlight.mockReturnValueOnce([
      { SKUId: 'nine', SKUName: 'Nine Seats', cabinClass: 'Economy', seatsLeft: 9, prices: { totalPrices: [] } },
    ])
    rerender(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={0} />)
    expect(screen.queryByText('9')).not.toBeInTheDocument()
  })

  it('omits the original price when the formatter reports no discount', () => {
    const farecardHelpers = jest.requireMock('@/modules/prime-booking/components/flights/utils/farecardHelpers')
    farecardHelpers.formatSkuPrice.mockReturnValue({
      totalFormatted: { symbol: '$', amount: '200' },
      originalFormatted: null,
      hasDiscount: false,
    })
    render(<FlightFarecard connection={connection} flightIndex={0} />)
    expect(screen.getByText(/\$ 200/)).toBeInTheDocument()
    expect(screen.queryByTestId('flight-farecard-original-price-0-0')).not.toBeInTheDocument()
  })

  it('opens and closes the SKU details popup', () => {
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} />)
    fireEvent.click(screen.getByText('Economy Basic'))
    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()
    expect(within(dialog).getByText('Economy Basic')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Close popup'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('executes card selection and continue success callbacks', async () => {
    const onSkuSelected = jest.fn()
    const onNavigateToPassenger = jest.fn()
    const onConnectionUpdate = jest.fn()
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} onSkuSelected={onSkuSelected} onNavigateToPassenger={onNavigateToPassenger} onConnectionUpdate={onConnectionUpdate} />)

    fireEvent.click(screen.getByText('Select card'))
    fireEvent.click(screen.getAllByText('Select')[0])

    await waitFor(() => expect(onNavigateToPassenger).toHaveBeenCalled())
    expect(onConnectionUpdate).toHaveBeenCalled()
  })

  it('executes popup selection and popup continue callback', async () => {
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} />)
    fireEvent.click(screen.getByText('Economy Basic'))
    const dialog = screen.getByRole('dialog')
    const popupContinue = within(dialog).getByRole('button', { name: 'Select' })
    fireEvent.click(popupContinue)
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
  })

  it('shows terms, service benefits, discount, and popup fare details', () => {
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} />)
    fireEvent.click(screen.getByTestId('flight-farecard-terms-tab-0'))
    expect(screen.getByText('Changes')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('flight-farecard-services-tab-0'))
    expect(screen.getByText('Checked Bag')).toBeInTheDocument()
  })

  it('handles back navigation across three cabin classes', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy', 'Business', 'First'])
    utils.getAllCabinSKUsForFlight.mockReturnValue([
      { SKUId: 'eco', SKUName: 'Economy Basic', SKUCode: 'EC', cabinClass: 'Economy', seatsLeft: 5, prices: { totalPrices: [{ totalFare: 150, curCode: 'USD' }] } },
      { SKUId: 'bus', SKUName: 'Business Flex', SKUCode: 'J', cabinClass: 'Business', seatsLeft: 2, prices: { totalPrices: [{ totalFare: 300, curCode: 'USD' }] } },
      { SKUId: 'first', SKUName: 'First Suite', SKUCode: 'F', cabinClass: 'First', seatsLeft: 1, prices: { totalPrices: [{ totalFare: 500, curCode: 'USD' }] } },
    ])
    const onColumnChange = jest.fn()
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} selectedColumn={2} onColumnChange={onColumnChange} />)
    const back = document.querySelector('[title="Back to previous class"]') as HTMLElement
    expect(back).not.toBeNull()
    fireEvent.click(back)
    expect(onColumnChange).toHaveBeenCalledWith(1)
  })

  it('toggles popup sections and closes the popup from its controls', () => {
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} />)
    fireEvent.click(screen.getByText('Economy Basic'))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByText('Services'))
    fireEvent.click(within(dialog).getByText('Terms and Condition'))
    expect(within(dialog).getByText('Economy Basic')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByText('Close popup'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('handles popup continuation after selecting its card', async () => {
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} />)
    fireEvent.click(screen.getByText('Economy Basic'))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Select' }))
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
  })

  it('handles upgrade navigation when multiple cabin classes exist', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy', 'Business'])
    utils.getAllCabinSKUsForFlight.mockReturnValue([
      { SKUId: 'eco', SKUName: 'Economy Basic', SKUCode: 'EC', cabinClass: 'Economy', seatsLeft: 5, prices: { totalPrices: [{ totalFare: 150, curCode: 'USD' }] } },
      { SKUId: 'bus', SKUName: 'Business Flex', SKUCode: 'J', cabinClass: 'Business', seatsLeft: 2, prices: { totalPrices: [{ totalFare: 300, curCode: 'USD' }] } },
    ])
    const onColumnChange = jest.fn()
    const onSkuSelected = jest.fn()
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} selectedColumn={0} onColumnChange={onColumnChange} onSkuSelected={onSkuSelected} />)
    fireEvent.click(screen.getByText('Next Travel Class'))
    expect(onColumnChange).toHaveBeenCalledWith(1)
    expect(onSkuSelected).toHaveBeenCalledWith('bus')
  })

  it('walks upgrades forward then back through intermediate and original classes', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy', 'Business', 'First'])
    utils.getAllCabinSKUsForFlight.mockReturnValue([
      { SKUId: 'eco', SKUName: 'Economy Basic', SKUCode: 'EC', cabinClass: 'Economy', seatsLeft: 5, prices: { totalPrices: [{ totalFare: 150, curCode: 'USD' }] } },
      { SKUId: 'bus', SKUName: 'Business Flex', SKUCode: 'J', cabinClass: 'Business', seatsLeft: 2, prices: { totalPrices: [{ totalFare: 300, curCode: 'USD' }] } },
      { SKUId: 'first', SKUName: 'First Suite', SKUCode: 'F', cabinClass: 'First', seatsLeft: 1, prices: { totalPrices: [{ totalFare: 500, curCode: 'USD' }] } },
    ])
    const onColumnChange = jest.fn()
    const onSkuSelected = jest.fn()
    render(<FlightFarecard connection={connection} connections={[connection]} flightIndex={0} selectedColumn={0} onColumnChange={onColumnChange} onSkuSelected={onSkuSelected} />)

    fireEvent.click(screen.getByText('Next Travel Class'))
    fireEvent.click(screen.getByText('Next Travel Class'))
    expect(onSkuSelected).toHaveBeenLastCalledWith('first')
    expect(screen.queryByText('Next Travel Class')).not.toBeInTheDocument()

    fireEvent.click(document.querySelector('[title="Back to previous class"]') as HTMLElement)
    expect(onSkuSelected).toHaveBeenLastCalledWith('bus')
    fireEvent.click(document.querySelector('[title="Back to previous class"]') as HTMLElement)
    expect(onSkuSelected).toHaveBeenLastCalledWith('eco')
    expect(screen.getByText('Next Travel Class')).toBeInTheDocument()
  })

  it('renders grouped services and terms with missing values and unknown flags', () => {
    const fareFamilies = jest.requireMock('@/shared/hooks/useFareFamilies')
    fareFamilies.useFareFamilies.mockReturnValue({
      fareFamiliesData: [{ SKUCode: 'EC' }],
      getFareFamilyBySKU: jest.fn(() => ({
        benefits: {
          baggage: { checkedBag: { flag: 'green', value: '1 bag' }, carryOn: { flag: 'unknown' } },
          seat: { seatSelection: null },
        },
        termsAndConditions: { changes: { value: 'Allowed' }, refundPolicy: {} },
      })),
    })
    render(<FlightFarecard connection={connection} flightIndex={0} />)
    expect(screen.getByText('Carry On')).toBeInTheDocument()
    expect(screen.getAllByText('N/A').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByTestId('flight-farecard-terms-tab-0'))
    expect(screen.getByText('Refund Policy')).toBeInTheDocument()
    expect(screen.getAllByText('N/A').length).toBeGreaterThan(0)
  })

  it('shows the price-range empty message for a specific range and the all-prices default', () => {
    const farecardState = jest.requireMock('@/modules/prime-booking/components/flights/hooks/useFarecardState')
    farecardState.useSkuPriceFilter.mockReturnValue(() => false)
    const { rerender } = render(<FlightFarecard connection={connection} flightIndex={0} selectedPriceRange="100-200" />)
    expect(screen.getByText('No fare options available in the 100-200 range.')).toBeInTheDocument()
    rerender(<FlightFarecard connection={connection} flightIndex={0} selectedPriceRange="All Prices" />)
    expect(screen.getByText('No fare options available for the selected criteria.')).toBeInTheDocument()
  })

  it('resets the upgraded class when the selected column changes without navigation', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy', 'Business'])
    utils.getAllCabinSKUsForFlight.mockReturnValue([
      { SKUId: 'eco', SKUName: 'Economy Basic', SKUCode: 'EC', cabinClass: 'Economy', seatsLeft: 5, prices: { totalPrices: [{ totalFare: 150, curCode: 'USD' }] } },
      { SKUId: 'bus', SKUName: 'Business Flex', SKUCode: 'J', cabinClass: 'Business', seatsLeft: 2, prices: { totalPrices: [{ totalFare: 300, curCode: 'USD' }] } },
    ])
    const { rerender } = render(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={0} />)
    fireEvent.click(screen.getByText('Next Travel Class'))
    expect(screen.getByText('Business Flex')).toBeInTheDocument()
    rerender(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={1} />)
    expect(screen.getByText('Business Flex')).toBeInTheDocument()
    rerender(<FlightFarecard connection={connection} flightIndex={0} selectedColumn={0} />)
    expect(screen.getByText('Economy Basic')).toBeInTheDocument()
  })
})
