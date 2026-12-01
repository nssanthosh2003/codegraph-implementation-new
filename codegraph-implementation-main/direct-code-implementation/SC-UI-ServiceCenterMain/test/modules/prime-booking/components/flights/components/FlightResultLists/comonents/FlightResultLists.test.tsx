import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { FlightResultLists } from '@/modules/prime-booking/components/flights/components/FlightResultLists/FlightResultLists'

jest.mock('@nevioservicecenter/design-system/theme', () => ({ themeVars: { color: { primary3: '#000000' } } }))
jest.mock('@nevioservicecenter/design-system', () => ({
  Toaster: ({ content, showToaster, onClose }: any) => showToaster || content ? <div role="alert">{content}<button onClick={onClose}>Close toaster</button></div> : null,
  Button: ({ children, onClick, disabled }: any) => <button type="button" onClick={onClick} disabled={disabled}>{children}</button>,
  Icon: ({ variant }: any) => <span>{variant}</span>,
}))

jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightData/FlightData', () => ({
  FlightData: ({ flightIndex }: any) => <div>{`FlightData-${flightIndex}`}</div>,
}))
jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightPriceData/FlightPriceData', () => ({
  FlightPriceData: ({ flightIndex }: any) => <div>{`FlightPriceData-${flightIndex}`}</div>,
}))
jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightFarecard/FlightFarecard', () => ({
  FlightFarecard: ({ flightIndex, displayedPrice, onConnectionUpdate, onColumnChange, onClose, onNavigateToPassenger, onSkuSelected }: any) => (
    <div>
      {`FlightFarecard-${flightIndex}`}
      <span data-testid="displayed-price">{displayedPrice}</span>
      <button onClick={() => onSkuSelected?.('SKU1')}>Select SKU</button>
      <button onClick={() => onColumnChange?.(1)}>Change column</button>
      <button onClick={() => onClose?.()}>Close farecard</button>
      <button onClick={() => onConnectionUpdate?.([{ origin: 'JFK', destination: 'LAX', response: [{}] }])}>Update connection</button>
      <button onClick={() => onConnectionUpdate?.([{ origin: 'JFK', destination: 'LAX', error: { message: 'Update failed' }, response: [] }])}>Update with error</button>
      <button onClick={() => onConnectionUpdate?.([
        { origin: 'JFK', destination: 'LAX', response: [{}], selectedFlightId: [] },
        { origin: 'LAX', destination: 'JFK', response: [{}], selectedFlightId: [] },
      ])}>Update next bound</button>
      <button onClick={() => onNavigateToPassenger?.()}>Navigate passenger</button>
    </div>
  ),
}))

const mockFlightResultsState = {
  expandedRow: null as number | null,
  expandedColumn: null as number | null,
  setExpandedRow: jest.fn(),
  setExpandedColumn: jest.fn(),
}

const mockGlobalState = {
  activeConnectionIndex: 0,
  setActiveConnectionIndex: jest.fn(),
  isCartOpen: false,
  flightSearchInfo: [] as any[],
  flightSearchInfoToken: 0,
  updateConnection: jest.fn(),
}
const mockLayoutState = { isSidebarCollapsed: true }

jest.mock('@/modules/prime-booking/components/flights/store', () => ({
  useFlightResultsStore: () => mockFlightResultsState,
}))
jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: Object.assign(() => mockGlobalState, { getState: () => mockGlobalState }),
}))
jest.mock('@/common/store/store/globalStore', () => ({
  useUiLocked: () => false,
  useGlobalStore: (selector: any) => selector(mockLayoutState),
}))

jest.mock('@/modules/prime-booking/components/flights/hooks/useCartErrorCallback', () => ({ useCartErrorCallback: jest.fn() }))
jest.mock('@/modules/prime-booking/components/flights/hooks/useAutoExpandFarecard', () => ({ useAutoExpandFarecard: jest.fn() }))
jest.mock('@/modules/prime-booking/components/flights/hooks/useSyncConnections', () => ({
  useSyncConnectionsWithStore: jest.fn(),
  useSyncActiveIndex: jest.fn(),
  useConnectionErrorCheck: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  getCabinColumns: jest.fn(() => ['Economy', 'Business']),
  getPricesForFlight: jest.fn(() => ['', '']),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/flightFilter', () => ({
  shouldHideFlight: jest.fn(() => false),
  shouldHideFlightByTimeWindow: jest.fn(() => false),
  shouldHideFlightByArrivalTime: jest.fn(() => false),
  shouldHideFlightByDuration: jest.fn(() => false),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/sortUtils', () => ({
  sortFlights: (flights: any[]) => flights,
}))
jest.mock('@/modules/prime-booking/components/flights/utils/filter-operations', () => ({
  getConnectionDisplayText: (origin: string, destination: string) => `${origin}-${destination}`,
}))
jest.mock('@/modules/prime-booking/components/flights/utils/connection-state-manager', () => ({
  getConnectionButtonStates: jest.fn((_connections: any[], activeIndex: number) => _connections.map((_: any, index: number) => ({ index, isDisabled: false, isPrimary: index === activeIndex, hasData: true }))),
  handleConnectionButtonClick: jest.fn((_connections: any[], index: number) => index),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/one-shot-cart-utils', () => ({ clearCartErrorMessage: jest.fn() }))
jest.mock('@/modules/prime-booking/components/flights/components/FlightResultFilter/Sort', () => ({
  Sort: ({ onChange }: any) => <button onClick={() => onChange({ field: 'departure', direction: 'asc' })}>Sort</button>,
}))

if (!global.ResizeObserver) {
  ;(global as any).ResizeObserver = class ResizeObserver {
    observe() {}
    disconnect() {}
  }
}

const connection = {
  origin: 'JFK', destination: 'LAX', response: [{ segments: [{}], cabins: [{ cabinClass: 'Economy', flightSKUs: [] }] }], selectedFlightId: [], filters: { cabin: [{ label: 'Economy', value: 'Economy' }] },
} as any

describe('FlightResultLists', () => {
  beforeEach(() => {
    mockFlightResultsState.expandedRow = null
    mockFlightResultsState.expandedColumn = null
    mockGlobalState.activeConnectionIndex = 0
    mockGlobalState.isCartOpen = false
    mockGlobalState.flightSearchInfo = []
    mockGlobalState.flightSearchInfoToken = 0
    mockLayoutState.isSidebarCollapsed = true
    jest.clearAllMocks()
  })
  it('renders an empty connection list without throwing', () => {
    render(<FlightResultLists connection={{ ...connection, response: [] }} />)
    expect(screen.getByText('Bound 1 | JFK - LAX')).toBeInTheDocument()
  })

  it('renders flight rows and their child components', () => {
    render(<FlightResultLists connection={connection} />)
    expect(screen.getByText('FlightData-0')).toBeInTheDocument()
    expect(screen.getByText('FlightPriceData-0')).toBeInTheDocument()
    expect(screen.getByText('JFK-LAX')).toBeInTheDocument()
  })

  it('renders multiple connection buttons', () => {
    render(<FlightResultLists connection={connection} connections={[connection, { ...connection, origin: 'LAX', destination: 'JFK' }]} />)
    expect(screen.getByText('LAX-JFK')).toBeInTheDocument()
  })

  it('handles connection selection and sort callbacks', () => {
    const onSortChange = jest.fn()
    render(<FlightResultLists connection={connection} connections={[connection, { ...connection, origin: 'LAX', destination: 'JFK' }]} sortState={{ field: 'bestmatch', direction: 'asc' }} onSortChange={onSortChange} />)
    fireEvent.click(screen.getByText('LAX-JFK'))
    fireEvent.click(screen.getByText('Sort'))
    expect(onSortChange).toHaveBeenCalledWith({ field: 'departure', direction: 'asc' })
  })

  it('renders search information and connection errors through toasters', () => {
    render(<FlightResultLists connection={{ ...connection, error: { message: 'Search failed' } } as any} />)
    expect(screen.getByText('Search failed')).toBeInTheDocument()
  })

  it('filters flights by selected stop and still renders matches', () => {
    render(<FlightResultLists connection={connection} selectedFilters={{ stop: 'Non stop' }} selectedTimeWindow={['Morning']} selectedArrivalTime={['Evening']} selectedDuration="6h" />)
    expect(screen.getByText('FlightData-0')).toBeInTheDocument()
  })

  it('renders in return-trip mode with multiple flight rows and connections', () => {
    render(<FlightResultLists connection={{ ...connection, boundIndex: 1 }} connections={[connection, { ...connection, boundIndex: 1, origin: 'LAX', destination: 'JFK' }]} tripType="return" />)
    expect(screen.getByText('FlightData-0')).toBeInTheDocument()
    expect(screen.getByText('LAX-JFK')).toBeInTheDocument()
  })

  it('renders with filter callbacks and active expanded row state', () => {
    render(<FlightResultLists connection={connection} connections={[connection]} onFiltersChange={jest.fn()} selectedFilters={{ stop: '1 Stop', duration: '2h' }} sortState={{ field: 'price', direction: 'desc' }} />)
    expect(screen.getByText('FlightPriceData-0')).toBeInTheDocument()
  })

  it('handles no flight response arrays safely', () => {
    render(<FlightResultLists connection={{ ...connection, response: [] }} connections={[]} />)
    expect(screen.getByText('Bound 1 | JFK - LAX')).toBeInTheDocument()
  })

  it('renders expanded farecard and invokes farecard callbacks', () => {
    mockFlightResultsState.expandedRow = 0
    mockFlightResultsState.expandedColumn = 0
    const onNavigateToPassenger = jest.fn()
    const onConnectionsUpdate = jest.fn()
    render(<FlightResultLists connection={connection} connections={[connection]} onNavigateToPassenger={onNavigateToPassenger} onConnectionsUpdate={onConnectionsUpdate} />)

    fireEvent.click(screen.getByText('Select SKU'))
    fireEvent.click(screen.getByText('Change column'))
    fireEvent.click(screen.getByText('Close farecard'))
    fireEvent.click(screen.getByText('Update connection'))
    fireEvent.click(screen.getByText('Navigate passenger'))

    expect(mockFlightResultsState.setExpandedRow).toHaveBeenCalled()
    expect(onNavigateToPassenger).toHaveBeenCalled()
  })

  it('renders hoverable cabin headers and mouse events', () => {
    render(<FlightResultLists connection={connection} cabinHighlightInfo={[{ columnIndex: 0, isHighlighted: true }]} />)
    const header = screen.getByText('Economy')
    fireEvent.mouseEnter(header)
    fireEvent.mouseLeave(header)
    expect(header).toBeInTheDocument()
  })

  it('renders filtered and highlighted cabin variants', () => {
    render(<FlightResultLists connection={connection} connections={[connection, { ...connection, origin: 'LAX', destination: 'JFK' }]} cabinHighlightInfo={[{ columnIndex: 1, isHighlighted: true }]} selectedFareType={['Economy']} selectedPriceRange="100-300" />)
    expect(screen.getByText('Business')).toBeInTheDocument()
  })

  it('renders and synchronizes the fixed scrollbar when cabin columns overflow', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy', 'Business', 'Premium', 'First', 'Suite'])
    Object.defineProperty(HTMLTableElement.prototype, 'offsetWidth', {
      configurable: true,
      get: () => 1400,
    })
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get: () => 800,
    })
    HTMLElement.prototype.getBoundingClientRect = jest.fn(() => ({
      x: 100, y: 0, left: 100, right: 900, top: 0, bottom: 40,
      width: 800, height: 40, toJSON: () => ({}),
    })) as any

    render(<FlightResultLists connection={connection} />)

    const portal = document.body.lastElementChild as HTMLElement
    expect(portal).toBeInTheDocument()

    const scrollableCells = document.querySelectorAll('div[style*="overflow-x"]')
    expect(scrollableCells.length).toBeGreaterThan(1)
    const headerScroller = scrollableCells[0] as HTMLElement
    const rowScroller = scrollableCells[1] as HTMLElement
    headerScroller.scrollLeft = 24
    fireEvent.scroll(headerScroller)
    expect(rowScroller.scrollLeft).toBe(24)

    rowScroller.scrollLeft = 36
    fireEvent.scroll(rowScroller)
    expect(headerScroller.scrollLeft).toBe(36)

    const fixedScroller = portal
    fixedScroller.scrollLeft = 48
    fireEvent.scroll(fixedScroller)
    expect(headerScroller.scrollLeft).toBe(48)
  })

  it('handles filter rejection at each selected filter stage', () => {
    const filters = jest.requireMock('@/modules/prime-booking/components/flights/utils/flightFilter')

    filters.shouldHideFlight.mockImplementation(() => true)
    const stopRender = render(<FlightResultLists connection={connection} selectedFilters={{ stop: 'Non stop' }} />)
    expect(screen.queryByText('FlightData-0')).not.toBeInTheDocument()
    stopRender.unmount()

    filters.shouldHideFlight.mockReturnValue(false)
    filters.shouldHideFlightByTimeWindow.mockImplementation(() => true)
    const timeRender = render(<FlightResultLists connection={connection} selectedTimeWindow={['Morning']} />)
    expect(screen.queryByText('FlightData-0')).not.toBeInTheDocument()
    timeRender.unmount()

    filters.shouldHideFlightByTimeWindow.mockReturnValue(false)
    filters.shouldHideFlightByArrivalTime.mockImplementation(() => true)
    const arrivalRender = render(<FlightResultLists connection={connection} selectedArrivalTime={['Evening']} />)
    expect(screen.queryByText('FlightData-0')).not.toBeInTheDocument()
    arrivalRender.unmount()

    filters.shouldHideFlightByArrivalTime.mockReturnValue(false)
    filters.shouldHideFlightByDuration.mockImplementation(() => true)
    render(<FlightResultLists connection={connection} selectedDuration="6h" />)
    expect(screen.queryByText('FlightData-0')).not.toBeInTheDocument()
  })

  it('shows and closes search information including promo error classification', () => {
    mockGlobalState.flightSearchInfo = [{ message: 'Promo code not applicable', type: 'not_applicable' }]
    mockGlobalState.flightSearchInfoToken = 1
    render(<FlightResultLists connection={connection} />)
    const info = screen.getByRole('alert')
    expect(info).toHaveTextContent('Promo code not applicable')
    fireEvent.click(within(info).getByText('Close toaster'))
    expect(screen.queryByText('Promo code not applicable')).not.toBeInTheDocument()
  })

  it('handles a connection update error without forwarding success callbacks', () => {
    mockFlightResultsState.expandedRow = 0
    mockFlightResultsState.expandedColumn = 0
    render(<FlightResultLists connection={connection} connections={[connection]} />)
    fireEvent.click(screen.getByText('Update with error'))
    expect(screen.getByRole('alert')).toHaveTextContent('Update failed')
  })

  it('activates the next connection when updated data has no selected flight', () => {
    const connections = [connection, { ...connection, origin: 'LAX', destination: 'JFK', response: [] }]
    mockFlightResultsState.expandedRow = 0
    mockFlightResultsState.expandedColumn = 0
    render(<FlightResultLists connection={connection} connections={connections} />)
    fireEvent.click(screen.getByText('Update next bound'))
    expect(mockGlobalState.setActiveConnectionIndex).toHaveBeenCalledWith(1)
    expect(mockFlightResultsState.setExpandedRow).toHaveBeenCalledWith(null)
  })

  it('returns early when the connection manager rejects a selected bound', () => {
    const manager = jest.requireMock('@/modules/prime-booking/components/flights/utils/connection-state-manager')
    manager.handleConnectionButtonClick.mockReturnValueOnce(null)
    render(<FlightResultLists connection={connection} />)
    fireEvent.click(screen.getByText('JFK-LAX'))
    expect(mockGlobalState.setActiveConnectionIndex).not.toHaveBeenCalled()
  })

  it('renders full date headers and filters displayed prices into a selected range', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy'])
    utils.getPricesForFlight.mockReturnValue(['200'])
    const datedConnection = {
      ...connection,
      response: [{
        segments: [{ depatureFormatedDay: 'Mon', depatureFormatedDate: '10 May 2026', dateandTime: '2026-05-10T10:00:00Z' }],
        cabins: [{ cabinClass: 'Economy', flightSKUs: [{ prices: { totalPrices: [{ totalFare: 200 }] } }] }],
      }],
    }
    mockFlightResultsState.expandedRow = 0
    mockFlightResultsState.expandedColumn = 0
    render(<FlightResultLists connection={datedConnection as any} selectedPriceRange="100-300" />)
    expect(screen.getByText(/Mon, 10 May 2026/)).toBeInTheDocument()
    expect(screen.getByTestId('displayed-price')).toHaveTextContent('200')
  })

  it('renders date-only and day-only header fallbacks', () => {
    const dateOnly = {
      ...connection,
      response: [{ segments: [{ depatureFormatedDate: '11 Jun 2026' }], cabins: [] }],
    }
    const first = render(<FlightResultLists connection={dateOnly as any} />)
    expect(screen.getByText(/11 June 2026/)).toBeInTheDocument()
    first.unmount()

    const dayOnly = {
      ...connection,
      response: [{ segments: [{ depatureFormatedDay: 'Tue' }], cabins: [] }],
    }
    render(<FlightResultLists connection={dayOnly as any} />)
    expect(screen.getByText(/\| Tue$/)).toBeInTheDocument()
  })

  it('falls back to the original displayed price for malformed ranges and missing cabin data', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getPricesForFlight.mockReturnValue(['125'])
    mockFlightResultsState.expandedRow = 0
    mockFlightResultsState.expandedColumn = 0
    render(<FlightResultLists connection={{ ...connection, response: [{ segments: [{}], cabins: [] }] }} selectedPriceRange="invalid-range-text" />)
    expect(screen.getByTestId('displayed-price')).toHaveTextContent('125')
  })

  it('restores a saved farecard selection when switching back to a connection', () => {
    const connections = [connection, { ...connection, origin: 'LAX', destination: 'JFK' }]
    mockFlightResultsState.expandedRow = 0
    mockFlightResultsState.expandedColumn = 1
    render(<FlightResultLists connection={connection} connections={connections} />)
    fireEvent.click(screen.getByText('LAX-JFK'))
    fireEvent.click(screen.getByText('JFK-LAX'))
    expect(mockFlightResultsState.setExpandedRow).toHaveBeenCalledWith(0)
    expect(mockFlightResultsState.setExpandedColumn).toHaveBeenCalledWith(1)
  })

  it.each([
    { name: 'non-numeric lower limit', range: 'invalid-300', flight: { segments: [] }, columns: ['Economy'], expected: '125' },
    { name: 'non-numeric upper limit', range: '100-invalid', flight: { segments: [] }, columns: ['Economy'], expected: '125' },
    { name: 'missing cabin data', range: '100-300', flight: { segments: [] }, columns: ['Economy'], expected: '125' },
    { name: 'missing cabin column', range: '100-300', flight: { segments: [] }, columns: [], expected: '125' },
    { name: 'no prices within range', range: '100-300', flight: { segments: [], cabins: [{ cabinClass: 'Economy', flightSKUs: [{ prices: { totalPrices: [{ totalFare: 350 }] } }] }] }, columns: ['Economy'], expected: '-' },
  ])('handles $name when displaying a farecard price', ({ range, flight, columns, expected }) => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(columns)
    utils.getPricesForFlight.mockReturnValue(['125'])
    mockFlightResultsState.expandedRow = 0
    mockFlightResultsState.expandedColumn = 0

    render(<FlightResultLists connection={{ ...connection, response: [flight] }} selectedPriceRange={range} />)

    expect(screen.getByTestId('displayed-price')).toHaveTextContent(expected)
  })

  it('ignores invalid and other-cabin prices and includes both range boundaries', () => {
    const utils = jest.requireMock('@/modules/prime-booking/components/flights/utils')
    utils.getCabinColumns.mockReturnValue(['Economy'])
    utils.getPricesForFlight.mockReturnValue(['125'])
    mockFlightResultsState.expandedRow = 0
    mockFlightResultsState.expandedColumn = 0
    const pricedConnection = {
      ...connection,
      response: [{ segments: [], cabins: [
        { cabinClass: 'Business', flightSKUs: [{ prices: { totalPrices: [{ totalFare: 110 }] } }] },
        { cabinClass: 'Economy' },
        { cabinClass: 'Economy', flightSKUs: [
          null,
          {},
          { prices: {} },
          { prices: { totalPrices: [] } },
          ...[0, '150', 99, 301, 300, 100].map(totalFare => ({ prices: { totalPrices: [{ totalFare }] } })),
        ] },
      ] }],
    }

    render(<FlightResultLists connection={pricedConnection} selectedPriceRange="100-300" />)

    expect(screen.getByTestId('displayed-price')).toHaveTextContent('100')
  })

  it('respects disabled connection button states', () => {
    const manager = jest.requireMock('@/modules/prime-booking/components/flights/utils/connection-state-manager')
    manager.getConnectionButtonStates.mockImplementation(() => [{ isDisabled: true, isPrimary: true, hasData: false }])
    render(<FlightResultLists connection={connection} />)
    expect(screen.getByText('JFK-LAX').closest('button')).toBeDisabled()
  })
})
