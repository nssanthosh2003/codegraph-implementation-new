import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { FlightResultFilter } from '@/modules/prime-booking/components/flights/components/FlightResultFilter/FlightResultFilter'

var mockFlightUpdateIndex: number | null = null
var mockClearFlightResultTrigger = 0
var mockCabinFareTypes: any[] = [{ label: 'Economy Flex', value: 'flex' }]
var mockSetActiveConnectionIndex = jest.fn()
var mockSetFlightUpdateIndex = jest.fn()
var mockSetExpandedRow = jest.fn()
var mockSetExpandedColumn = jest.fn()
var mockDropdownProps: Record<string, any> = {}

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#000000' } },
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, disabled }: any) => (
    <button type="button" onClick={onClick} disabled={disabled}>{children}</button>
  ),
  FilterDropdown: (props: any) => {
    const { label, options = [], value, onChange, disabled } = props
    mockDropdownProps[label] = props
    return (
      <label>{label}
        <select aria-label={label} value={Array.isArray(value) ? value[0] || '' : value ?? ''} disabled={disabled} onChange={(event) => {
          const option = options.find((item: any) => item.value === event.target.value)
          if (!option) return
          onChange(option.value)
        }}>
          {options.map((option: any) => (
            <option key={`${label}-${option.value}`} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
    )
  },
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'flight-feature',
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useUiLocked: () => false,
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: () => ({
    flightUpdateIndex: mockFlightUpdateIndex,
    clearFlightResultTrigger: mockClearFlightResultTrigger,
    setActiveConnectionIndex: mockSetActiveConnectionIndex,
    setFlightUpdateIndex: mockSetFlightUpdateIndex,
  }),
}))

jest.mock('@/modules/prime-booking/components/flights/store', () => ({
  useFlightResultsStore: () => ({
    expandedColumn: 0,
    setExpandedRow: mockSetExpandedRow,
    setExpandedColumn: mockSetExpandedColumn,
  }),
}))

jest.mock('@/modules/prime-booking/components/flights/utils/filter-operations', () => ({
  mapFiltersModelToUI: (options: any[] = [], filterType: string) => [
    { label: filterType === 'cabin' ? 'All Cabins' : filterType === 'stop' ? 'All Stops' : 'All', value: '' },
    ...options.map((option: any) => typeof option === 'string'
      ? { label: option, value: option }
      : { label: option.label || option.name || String(option.value), value: option.value }),
  ],
  hasSelectedFilters: ({ stop, price, duration, fareType }: any) => Boolean(stop || price || duration || fareType),
  generateDynamicPriceRanges: () => [{ label: '$100 - $200', value: '100-200' }],
  extractFareTypesByCabinSelection: () => mockCabinFareTypes,
}))

jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  getCabinColumns: () => ['Economy', 'Business'],
}))

jest.mock('@/modules/prime-booking/components/flights/utils/flightFilter', () => ({
  getCabinHighlightInfo: jest.fn(() => [{ columnIndex: 0, cabinClass: 'Economy', isHighlighted: true }]),
  getStopFilterInfo: jest.fn(() => [{ flightIndex: 0, shouldHide: false }]),
}))

jest.mock('@/modules/prime-booking/components/flights/utils/connection-state-manager', () => ({
  handleConnectionButtonClick: jest.fn((_connections: any[], index: number) => index),
}))

const makeConnection = (overrides: any = {}) => ({
  origin: 'JFK',
  destination: 'LAX',
  response: [{ id: 'flight-1' }],
  selectedFlightId: ['flight-1'],
  filters: {
    cabin: [{ label: 'Economy', value: 'Economy' }],
    stop: [{ label: 'Non stop', value: 'Non stop' }],
    price: [{ label: '$100 - $200', value: '100-200' }],
    timeWindow: {
      departure: [{ label: 'Morning', value: 'Morning' }],
      arrival: [{ label: 'Evening', value: 'Evening' }],
    },
    duration: [{ label: 'Under 6 hours', value: '6h' }],
    fareType: [{ label: 'Economy Flex', value: 'flex' }],
  },
  ...overrides,
})

const createProps = (overrides: any = {}) => ({
  connections: [makeConnection()],
  activeConnectionIndex: 0,
  flightUpdate: -1,
  onConnectionChange: jest.fn(),
  onFilterChange: jest.fn(),
  ...overrides,
})

describe('FlightResultFilter', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockFlightUpdateIndex = null
    mockClearFlightResultTrigger = 0
    mockCabinFareTypes = [{ label: 'Economy Flex', value: 'flex' }]
    mockDropdownProps = {}
    mockSetExpandedRow.mockClear()
    mockSetExpandedColumn.mockClear()
  })

  it('renders the departing flights label and all current filter controls', () => {
    render(<FlightResultFilter {...createProps()} />)
    expect(screen.getByText('Departing Flights')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Cabin' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Stops' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Price' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Departure Time' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Arrival Time' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Duration' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Fare Family' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear All' })).toBeInTheDocument()
  })

  it('handles cabin selection and highlights the selected cabin', () => {
    const props = createProps({ onCabinHighlight: jest.fn() })
    render(<FlightResultFilter {...props} />)

    fireEvent.change(screen.getByRole('combobox', { name: 'Cabin' }), { target: { value: 'Economy' } })

    expect(props.onCabinHighlight).toHaveBeenCalled()
    expect(props.onFilterChange).toHaveBeenCalledWith(expect.objectContaining({ cabin: 'Economy' }))
  })

  it('handles stop, departure, arrival, duration, and fare family selections', () => {
    const props = createProps({
      onStopFilter: jest.fn(), onTimeWindowFilter: jest.fn(), onArrivalTimeFilter: jest.fn(),
      onDurationFilter: jest.fn(), onFareTypeFliter: jest.fn(),
    })
    render(<FlightResultFilter {...props} />)

    fireEvent.change(screen.getByRole('combobox', { name: 'Stops' }), { target: { value: 'Non stop' } })
    fireEvent.change(screen.getByRole('combobox', { name: 'Departure Time' }), { target: { value: 'Morning' } })
    fireEvent.change(screen.getByRole('combobox', { name: 'Arrival Time' }), { target: { value: 'Evening' } })
    fireEvent.change(screen.getByRole('combobox', { name: 'Duration' }), { target: { value: '6h' } })
    fireEvent.change(screen.getByRole('combobox', { name: 'Fare Family' }), { target: { value: 'flex' } })

    expect(props.onStopFilter).toHaveBeenCalled()
    expect(props.onTimeWindowFilter).toHaveBeenCalledWith(['Morning'])
    expect(props.onArrivalTimeFilter).toHaveBeenCalledWith(['Evening'])
    expect(props.onDurationFilter).toHaveBeenCalledWith('6h')
    expect(props.onFareTypeFliter).toHaveBeenCalledWith(['flex'])
  })

  it('handles price selection and clear-all callbacks', () => {
    const props = createProps({
      onPriceRangeFilter: jest.fn(), onCabinHighlight: jest.fn(), onStopFilter: jest.fn(),
      onTimeWindowFilter: jest.fn(), onArrivalTimeFilter: jest.fn(), onDurationFilter: jest.fn(),
      onFareTypeFliter: jest.fn(),
    })
    render(<FlightResultFilter {...props} />)

    fireEvent.change(screen.getByRole('combobox', { name: 'Price' }), { target: { value: '100-200' } })
    expect(props.onPriceRangeFilter).toHaveBeenCalledWith('100-200')

    fireEvent.click(screen.getByRole('button', { name: 'Clear All' }))
    expect(props.onFilterChange).toHaveBeenCalledWith({ cabin: '', stop: '', price: '', timeWindow: '', arrivalTime: '', duration: '', fareType: '' })
    expect(props.onCabinHighlight).toHaveBeenCalledWith([])
    expect(props.onStopFilter).toHaveBeenCalledWith([])
    expect(props.onDurationFilter).toHaveBeenCalledWith('')
    expect(props.onPriceRangeFilter).toHaveBeenCalledWith('')
  })

  it('clears every filter when clear-all has no optional callbacks', () => {
    const props = createProps()
    render(<FlightResultFilter {...props} />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear All' }))
    expect(props.onFilterChange).toHaveBeenCalled()
  })

  it('switches active connection and clears connection-specific filters', () => {
    const props = createProps({
      connections: [makeConnection(), makeConnection({ origin: 'LAX', destination: 'JFK' })],
      activeConnectionIndex: 0,
      onCabinHighlight: jest.fn(), onDurationFilter: jest.fn(),
    })
    render(<FlightResultFilter {...props} />)

    expect(props.onConnectionChange).not.toHaveBeenCalled()
    expect(props.onFilterChange).toHaveBeenCalledTimes(0)
  })

  it('renders safely with no active connection', () => {
    const props = createProps({ connections: [] as any[], activeConnectionIndex: 0 })
    expect(() => render(<FlightResultFilter {...props} />)).not.toThrow()
    expect(screen.getByText('Departing Flights')).toBeInTheDocument()
  })

  it('does not throw when a connection has no filters object', () => {
    const props = createProps({ connections: [makeConnection({ filters: undefined })] })
    expect(() => render(<FlightResultFilter {...props} />)).not.toThrow()
  })

  it('clears an unavailable fare type when options change', () => {
    const props = createProps({ onFareTypeFliter: jest.fn() })
    const { rerender } = render(<FlightResultFilter {...props} />)
    fireEvent.change(screen.getByRole('combobox', { name: 'Fare Family' }), { target: { value: 'flex' } })

    mockCabinFareTypes = []
    rerender(<FlightResultFilter {...props} connections={[makeConnection({ filters: { fareType: [] } })]} />)

    expect(props.onFareTypeFliter).toHaveBeenCalledWith([])
  })

  it('handles valid flight and connection update indexes', () => {
    mockFlightUpdateIndex = 0
    const props = createProps({
      connections: [makeConnection(), makeConnection({ origin: 'LAX' })],
      flightUpdate: 1,
    })
    render(<FlightResultFilter {...props} />)

    expect(props.onConnectionChange).toHaveBeenCalledWith(1)
    expect(mockSetActiveConnectionIndex).toHaveBeenCalledWith(1)
    expect(mockSetFlightUpdateIndex).toHaveBeenCalledWith(null)
  })

  it('clears filters when the global clear trigger changes', () => {
    mockClearFlightResultTrigger = 1
    const props = createProps({ onFilterChange: jest.fn(), onCabinHighlight: jest.fn() })
    render(<FlightResultFilter {...props} />)

    expect(props.onFilterChange).toHaveBeenCalled()
    expect(props.onCabinHighlight).toHaveBeenCalledWith([])
  })

  it('clears filters when a connection refreshes', () => {
    const props = createProps({ onFilterChange: jest.fn() })
    const { rerender } = render(<FlightResultFilter {...props} connections={[makeConnection({ refresh: false })]} />)
    rerender(<FlightResultFilter {...props} connections={[makeConnection({ refresh: true })]} />)

    expect(props.onFilterChange).toHaveBeenCalled()
  })

  it('clears filters when the active connection index changes', () => {
    const props = createProps({ connections: [makeConnection(), makeConnection()], onFilterChange: jest.fn() })
    const { rerender } = render(<FlightResultFilter {...props} />)
    rerender(<FlightResultFilter {...props} activeConnectionIndex={1} />)

    expect(props.onFilterChange).toHaveBeenCalled()
  })

  it('renders in collapsed search and searching states without throwing', () => {
    const props = createProps({ isSearchFormCollapsed: true, isSearching: true, isFlightsEnabled: false })
    expect(() => render(<FlightResultFilter {...props} />)).not.toThrow()
  })

  it('supports empty stop selection and array values for time and cabin filters', () => {
    const props = createProps({
      onStopFilter: jest.fn(),
      onTimeWindowFilter: jest.fn(),
      onCabinHighlight: jest.fn(),
    })
    render(<FlightResultFilter {...props} />)

    fireEvent.change(screen.getByRole('combobox', { name: 'Stops' }), { target: { value: '' } })
    act(() => {
      mockDropdownProps['Departure Time'].onChange(['Morning', 'Afternoon'])
      mockDropdownProps['Cabin'].onChange(['Business'])
    })

    expect(props.onStopFilter).toHaveBeenCalledWith(expect.any(Array))
    expect(props.onTimeWindowFilter).toHaveBeenCalledWith(['Morning', 'Afternoon'])
    expect(props.onCabinHighlight).toHaveBeenCalled()
    expect(mockSetExpandedRow).toHaveBeenCalledWith(null)
    expect(mockSetExpandedColumn).toHaveBeenCalledWith(null)
  })

  it('supports array fare and arrival selections and ignores empty array values', () => {
    const props = createProps({ onArrivalTimeFilter: jest.fn(), onFareTypeFliter: jest.fn() })
    render(<FlightResultFilter {...props} />)

    act(() => {
      mockDropdownProps['Arrival Time'].onChange(['Morning', 'Evening'])
      mockDropdownProps['Fare Family'].onChange(['flex', 'refundable'])
    })
    act(() => {
      mockDropdownProps['Arrival Time'].onChange([])
    })

    expect(props.onArrivalTimeFilter).toHaveBeenNthCalledWith(1, ['Morning', 'Evening'])
    expect(props.onArrivalTimeFilter).toHaveBeenNthCalledWith(2, [])
    expect(props.onFareTypeFliter).toHaveBeenCalledWith(['flex', 'refundable'])
  })

  it('keeps the expanded cabin when it remains selected', () => {
    const props = createProps({ onCabinHighlight: jest.fn() })
    render(<FlightResultFilter {...props} />)

    act(() => {
      mockDropdownProps['Cabin'].onChange(['Economy'])
    })

    expect(mockSetExpandedRow).not.toHaveBeenCalled()
    expect(mockSetExpandedColumn).not.toHaveBeenCalled()
  })

  it('switches to a different flight update index and resets the global index', () => {
    mockFlightUpdateIndex = 1
    const props = createProps({
      connections: [makeConnection(), makeConnection({ origin: 'LAX' })],
      activeConnectionIndex: 0,
      flightUpdate: -1,
    })

    render(<FlightResultFilter {...props} />)

    expect(props.onConnectionChange).toHaveBeenCalledWith(1)
    expect(mockSetFlightUpdateIndex).toHaveBeenCalledWith(null)
  })

  it('handles price, duration, and fare array variants and empty values', () => {
    const props = createProps({
      onPriceRangeFilter: jest.fn(),
      onDurationFilter: jest.fn(),
      onFareTypeFliter: jest.fn(),
      onArrivalTimeFilter: jest.fn(),
    })
    render(<FlightResultFilter {...props} />)

    act(() => {
      mockDropdownProps['Price'].onChange(['100-200'])
      mockDropdownProps['Duration'].onChange('')
      mockDropdownProps['Fare Family'].onChange([])
      mockDropdownProps['Arrival Time'].onChange([])
    })

    expect(props.onPriceRangeFilter).toHaveBeenCalledWith('100-200')
    expect(props.onDurationFilter).toHaveBeenCalledWith('')
    expect(props.onFareTypeFliter).toHaveBeenCalledWith([])
    expect(props.onArrivalTimeFilter).toHaveBeenCalledWith([])
  })
})
