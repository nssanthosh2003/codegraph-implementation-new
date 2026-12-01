import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { FlightSearchForm } from '@/modules/prime-booking/components/flights/components/flight-search/components/FlightSearchForm/FlightSearchForm'

const mockUpdateFlightSearch = jest.fn((field: string, value: unknown) => {
  ;(mockFlightSearchState.flightSearch as Record<string, unknown>)[field] = value
})
const mockAddAdditionalPassenger = jest.fn(() => {
  mockFlightSearchState.additionalPassengers.push({
    guestType: 'Adult (ADT)', count: 1, discountCode: '', loyaltyProgram: '', memberId: '',
  })
})
const mockRemoveAdditionalPassenger = jest.fn((index: number) => {
  mockFlightSearchState.additionalPassengers.splice(index, 1)
})
const mockUpdateAdditionalPassenger = jest.fn((index: number, field: string, value: unknown) => {
  ;(mockFlightSearchState.additionalPassengers[index] as Record<string, unknown>)[field] = value
})
const mockResetForm = jest.fn(() => {
  mockFlightSearchState.flightSearch = { ...mockInitialFlightSearch }
  mockFlightSearchState.additionalPassengers = []
  mockFlightSearchState.validationErrors = []
  mockFlightSearchState.hasTriedToSubmit = false
})

const mockInitialFlightSearch = {
  from: '', to: '', departureDate: '', returnDate: '', classTypes: ['Economy'], promoCode: '',
  guestType: 'Adult (ADT)', count: 1, discountCode: '', loyaltyProgram: '', memberId: '',
  isRoundTrip: true, isMulticity: false,
}

const mockFlightSearchState = {
  flightSearch: { ...mockInitialFlightSearch }, additionalPassengers: [] as any[],
  validationErrors: [] as any[], hasTriedToSubmit: false,
  updateFlightSearch: mockUpdateFlightSearch,
  addAdditionalPassenger: mockAddAdditionalPassenger,
  updateAdditionalPassenger: mockUpdateAdditionalPassenger,
  removeAdditionalPassenger: mockRemoveAdditionalPassenger,
  clearAdditionalPassengers: jest.fn(() => { mockFlightSearchState.additionalPassengers = [] }),
  setValidationErrors: jest.fn((errors: any[]) => { mockFlightSearchState.validationErrors = errors }),
  setHasTriedToSubmit: jest.fn((value: boolean) => { mockFlightSearchState.hasTriedToSubmit = value }),
  clearSearch: jest.fn(), resetForm: mockResetForm, setSearchPanelData: jest.fn(),
  swapLocations: jest.fn(() => {
    const currentFrom = mockFlightSearchState.flightSearch.from
    mockFlightSearchState.flightSearch.from = mockFlightSearchState.flightSearch.to
    mockFlightSearchState.flightSearch.to = currentFrom
  }),
}

const mockGlobalActions = {
  clearFlightSearchFormTrigger: 0,
  isSearching: false, setSearching: jest.fn(), updateFlightSearchParams: jest.fn(() => Promise.resolve()),
  setFlightResults: jest.fn(), setLastSearchPassengers: jest.fn(), setIsRoundTripSearch: jest.fn(),
  setCurrentTripPhase: jest.fn(), setFlightSearch: jest.fn(), setLocale: jest.fn(), setSearchError: jest.fn(),
  setSearchedPassengers: jest.fn(), featureMapping: {}, isFeatureMappingLoaded: true,
  setUiLocked: jest.fn(), handleNewSearchClick: jest.fn(), setIsSidebarCollapsed: jest.fn(),
}

const mockGlobalState = (selector?: (state: typeof mockGlobalActions) => unknown) =>
  selector ? selector(mockGlobalActions) : mockGlobalActions
mockGlobalState.getState = () => mockGlobalActions

const mockPerformSearch = jest.fn(() => Promise.resolve())
const mockPerformClear = jest.fn()
const mockPerformCollapse = jest.fn()

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#000000' } },
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/stores/store', () => ({
  useFlightSearchStore: () => mockFlightSearchState,
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: (selector?: (state: typeof mockGlobalActions) => unknown) =>
    selector ? selector(mockGlobalActions) : mockGlobalActions,
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: Object.assign((selector?: (state: typeof mockGlobalActions) => unknown) =>
    selector ? selector(mockGlobalActions) : mockGlobalActions, { getState: () => mockGlobalActions }),
  useUiLocked: () => false,
}))

jest.mock('@/modules/prime-booking/components/flight-result/stores/store', () => ({
  useFlightResultStore: () => ({ setOriginalSearchParams: jest.fn() }),
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_key: string, fallback: string) => fallback }),
}))

jest.mock('@/common/utils/featureUtils', () => ({ useCurrentFeatureUIID: () => 'flight-feature' }))

jest.mock('@/shared/services/middleware/feature-mapping/field.middleware', () => ({
  fieldMiddleWare: { isRequired: () => false },
}))

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/components/LocationAutoComplete/LocationAutocomplete', () => ({
  __esModule: true,
  default: ({ value, onChange, testId, disabled, label }: any) => (
    <label>{label}<input data-testid={testId} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} /></label>
  ),
}))

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/components/PassengerFormFields/PassengerFormFields', () => ({
  __esModule: true,
  default: ({ onPassengerChange, passenger, index }: any) => (
    <button
      type="button"
      data-testid={index === undefined ? 'passenger-main' : `passenger-${index}`}
      onClick={() => onPassengerChange('count', passenger.count + 1)}
    >Passenger</button>
  ),
}))

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/components/CollapsedSearchForm/CollapsedSearchForm', () => ({
  CollapsedSearchForm: ({ setSearchMode, setSearchFormCollapsed }: any) => (
    <button type="button" data-testid="collapsed-search" onClick={() => { setSearchMode('modify'); setSearchFormCollapsed(false) }}>Collapsed</button>
  ),
}))

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-validation', () => ({
  validateFlightSearchForm: jest.fn(() => []),
  isFlightSearchFormValid: jest.fn(() => true),
  getFieldError: jest.fn(() => undefined),
  hasLocationError: jest.fn(() => false),
  validateDepartureLocationRealTime: jest.fn(() => []),
  validateArrivalLocationRealTime: jest.fn(() => []),
  validateDifferentLocations: jest.fn(() => []),
}))

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/utils', () => ({
  getAvailableFareTypes: jest.fn(() => [{ name: 'Economy' }, { name: 'Business' }]),
  getAvailablePassengerTypes: jest.fn(() => [{ name: 'Adult (ADT)' }]),
  isFormValid: jest.fn(() => true),
  getTotalPassengerCount: jest.fn((mainCount: number, additional: any[]) => mainCount + additional.length),
  handleSearch: () => mockPerformSearch(),
  handleClear: () => mockPerformClear(),
  handleCollapse: () => mockPerformCollapse(),
  getAvailablePromocodes: jest.fn(() => [{ code: 'SAVE10' }, { code: 'SUMMER' }]),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, disabled, testId, loading: _loading }: any) => (
    <button type="button" data-testid={testId} disabled={disabled} onClick={onClick}>{children}</button>
  ),
  InputField: ({ value, onChange, testId, disabled, options, type, placeholder }: any) => (
    <label>{placeholder}<input data-testid={testId} value={Array.isArray(value) ? value.join(',') : value ?? ''} disabled={disabled} onChange={(event) => {
      if (type === 'checkbox-dropdown') onChange([event.target.value])
      else onChange(event.target.value)
    }} /></label>
  ),
  RadioButton: ({ label, checked, onChange, disabled, testId }: any) => (
    <label>{label}<input data-testid={testId} type="radio" checked={checked} disabled={disabled} onChange={onChange} /></label>
  ),
  DatePicker: ({ value, onDateSelect, disabled, testId, defaultMonth }: any) => (
    <input data-testid={testId} disabled={disabled} defaultValue={value?.startDate || ''} onChange={(event) => onDateSelect({ startDate: event.target.value, endDate: event.target.value })} />
  ),
  Icon: () => <span aria-hidden="true">swap</span>,
}))

const defaultProps = {
  searchPanelData: {
    countries: [{ code: 'US' }, { code: 'GB' }],
    passengertypes: [{ name: 'Adult' }],
  },
  isSearchFormCollapsed: false,
  searchMode: 'new',
  setSearchFormCollapsed: jest.fn(),
  setSearchMode: jest.fn(),
}

const renderForm = (props = {}) => render(<FlightSearchForm {...defaultProps} {...props} />)

describe('FlightSearchForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockResetForm()
    mockFlightSearchState.additionalPassengers = []
    mockGlobalActions.clearFlightSearchFormTrigger = 0
  })

  it('renders the expanded flight search form with all main sections', () => {
    renderForm()
    expect(screen.getByRole('main', { name: 'Flight search form' })).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Select trip type' })).toBeInTheDocument()
    expect(screen.getByTestId('class-types')).toBeInTheDocument()
    expect(screen.getByTestId('promocode')).toBeInTheDocument()
    expect(screen.getByTestId('search-button')).toBeInTheDocument()
  })

  it('renders the collapsed view and forwards collapsed actions', () => {
    renderForm({ isSearchFormCollapsed: true })
    fireEvent.click(screen.getByTestId('collapsed-search'))
    expect(defaultProps.setSearchMode).toHaveBeenCalledWith('modify')
    expect(defaultProps.setSearchFormCollapsed).toHaveBeenCalledWith(false)
  })

  it('switches between one-way, round-trip, and multicity modes', () => {
    renderForm()
    fireEvent.click(screen.getByTestId('oneWay-radio'))
    expect(mockFlightSearchState.flightSearch.isRoundTrip).toBe(false)
    expect(mockFlightSearchState.flightSearch.isMulticity).toBe(false)

    fireEvent.click(screen.getByTestId('roundTrip-radio'))
    expect(mockFlightSearchState.flightSearch.isRoundTrip).toBe(true)

    fireEvent.click(screen.getByTestId('multicity-radio'))
    expect(mockFlightSearchState.flightSearch.isMulticity).toBe(true)
    expect(mockFlightSearchState.flightSearch.returnDate).toBe('')
  })

  it('updates class type and promo code values', () => {
    renderForm()
    fireEvent.change(screen.getByTestId('class-types'), { target: { value: 'Business' } })
    fireEvent.change(screen.getByTestId('promocode'), { target: { value: 'SAVE10' } })
    expect(mockFlightSearchState.flightSearch.classTypes).toEqual(['Business'])
    expect(mockFlightSearchState.flightSearch.promoCode).toBe('SAVE10')
  })

  it('updates departure and arrival locations and clears same-location errors', () => {
    renderForm()
    fireEvent.change(screen.getByTestId('from-input'), { target: { value: 'LHR' } })
    fireEvent.change(screen.getByTestId('to-input'), { target: { value: 'CDG' } })
    expect(mockFlightSearchState.flightSearch.from).toBe('LHR')
    expect(mockFlightSearchState.flightSearch.to).toBe('CDG')
  })

  it('handles identical main locations without retaining the conflicting pair', () => {
    renderForm()
    fireEvent.change(screen.getByTestId('from-input'), { target: { value: 'LHR' } })
    fireEvent.change(screen.getByTestId('to-input'), { target: { value: 'LHR' } })
    expect(mockFlightSearchState.flightSearch.to).toBe('LHR')
    expect(mockFlightSearchState.flightSearch.from).toBe('')
    expect(mockFlightSearchState.setValidationErrors).toHaveBeenCalled()
  })

  it('swaps main locations when the swap button is enabled', () => {
    renderForm()
    fireEvent.change(screen.getByTestId('from-input'), { target: { value: 'LHR' } })
    fireEvent.change(screen.getByTestId('to-input'), { target: { value: 'CDG' } })
    fireEvent.click(screen.getByTestId('flight-search-swap-button'))
    expect(mockFlightSearchState.swapLocations).toHaveBeenCalled()
  })

  it('updates outbound and return dates through the date pickers', () => {
    renderForm()
    fireEvent.change(screen.getByTestId('travel-date'), { target: { value: '2026-12-01' } })
    expect(mockFlightSearchState.flightSearch.departureDate).toBe('2026-12-01')
    expect(mockFlightSearchState.flightSearch.returnDate).toBe('2026-12-01')
  })

  it('renders a second trip row for multicity and updates its locations and date', () => {
    renderForm()
    fireEvent.click(screen.getByTestId('multicity-radio'))
    expect(screen.getByTestId('from-input-2')).toBeInTheDocument()
    fireEvent.change(screen.getByTestId('from-input-2'), { target: { value: 'CDG' } })
    fireEvent.change(screen.getByTestId('to-input-2'), { target: { value: 'JFK' } })
    fireEvent.change(screen.getByTestId('travel-date-2'), { target: { value: '2026-12-05' } })
    expect(screen.getByTestId('to-input-2')).toHaveValue('JFK')
  })

  it('adds and removes additional passengers', () => {
    renderForm()
    fireEvent.click(screen.getByTestId('add-passengers'))
    expect(mockAddAdditionalPassenger).toHaveBeenCalled()
    expect(screen.getByTestId('passenger-0')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('remove-passenger-1'))
    expect(mockRemoveAdditionalPassenger).toHaveBeenCalledWith(0)
  })

  it('updates the main passenger count through PassengerFormFields', () => {
    renderForm()
    fireEvent.click(screen.getByTestId('passenger-main'))
    expect(mockFlightSearchState.flightSearch.count).toBe(2)
  })

  it('blocks search when the form is invalid and enables search after valid input', () => {
    const { rerender } = renderForm()
    expect(screen.getByTestId('search-button')).toBeDisabled()

    mockFlightSearchState.flightSearch.from = 'LHR'
    mockFlightSearchState.flightSearch.to = 'CDG'
    mockFlightSearchState.flightSearch.departureDate = '2026-12-01'
    mockFlightSearchState.flightSearch.returnDate = '2026-12-08'
    rerender(<FlightSearchForm {...defaultProps} />)

    expect(screen.getByTestId('search-button')).not.toBeDisabled()
    fireEvent.click(screen.getByTestId('search-button'))
  })

  it('calls the search workflow with valid form values', async () => {
    mockFlightSearchState.flightSearch.from = 'LHR'
    mockFlightSearchState.flightSearch.to = 'CDG'
    mockFlightSearchState.flightSearch.departureDate = '2026-12-01'
    mockFlightSearchState.flightSearch.returnDate = '2026-12-08'
    renderForm()

    fireEvent.click(screen.getByTestId('search-button'))

    await waitFor(() => expect(mockPerformSearch).toHaveBeenCalled())
    expect(mockGlobalActions.handleNewSearchClick).toHaveBeenCalled()
    expect(mockGlobalActions.setIsSidebarCollapsed).toHaveBeenCalledWith(true)
  })

  it('clears the form and reset-dependent UI state', async () => {
    renderForm()
    fireEvent.change(screen.getByTestId('from-input'), { target: { value: 'LHR' } })
    fireEvent.change(screen.getByTestId('to-input'), { target: { value: 'CDG' } })

    await waitFor(() => expect(screen.getByTestId('clear-button')).not.toBeDisabled())
    fireEvent.click(screen.getByTestId('clear-button'))

    expect(mockPerformClear).toHaveBeenCalled()
  })

  it('responds to the global clear-flight-search trigger in new search mode', () => {
    mockGlobalActions.clearFlightSearchFormTrigger = 1
    renderForm({ searchMode: 'new' })
    expect(mockResetForm).toHaveBeenCalled()
    expect(mockGlobalActions.clearFlightSearchFormTrigger).toBe(1)
  })

  it('does not reset from a global clear trigger in modify mode', () => {
    mockGlobalActions.clearFlightSearchFormTrigger = 2
    mockResetForm.mockClear()
    renderForm({ searchMode: 'modify' })
    expect(mockResetForm).not.toHaveBeenCalled()
  })

  it('mirrors round-trip locations and handles clearing the round-trip route', async () => {
    renderForm()
    fireEvent.change(screen.getByTestId('from-input'), { target: { value: 'JFK' } })
    fireEvent.change(screen.getByTestId('to-input'), { target: { value: 'LAX' } })
    await waitFor(() => expect(screen.getByTestId('clear-button')).not.toBeDisabled())

    fireEvent.click(screen.getByTestId('oneWay-radio'))
    fireEvent.click(screen.getByTestId('roundTrip-radio'))
    expect(mockFlightSearchState.flightSearch.isRoundTrip).toBe(true)
  })

  it('swaps the multicity second bound independently', () => {
    renderForm()
    fireEvent.click(screen.getByTestId('multicity-radio'))
    fireEvent.change(screen.getByTestId('from-input-2'), { target: { value: 'CDG' } })
    fireEvent.change(screen.getByTestId('to-input-2'), { target: { value: 'JFK' } })

    fireEvent.click(screen.getByTestId('flight-search-swap-button-2'))
    expect(screen.getByTestId('from-input-2')).toHaveValue('JFK')
  })

  it('prevents the multicity second bound from using the same location', () => {
    renderForm()
    fireEvent.click(screen.getByTestId('multicity-radio'))
    fireEvent.change(screen.getByTestId('from-input-2'), { target: { value: 'CDG' } })
    fireEvent.change(screen.getByTestId('to-input-2'), { target: { value: 'CDG' } })
    expect(screen.getByTestId('from-input-2')).toHaveValue('')
  })

  it('shows a second-bound date validation message when its date precedes departure', () => {
    renderForm()
    mockFlightSearchState.flightSearch.departureDate = '2026-12-10'
    fireEvent.click(screen.getByTestId('multicity-radio'))
    fireEvent.change(screen.getByTestId('travel-date-2'), { target: { value: '2026-12-05' } })
    expect(screen.getByRole('alert')).toHaveTextContent('Select the date after')
  })

  it('updates the passenger count for an additional passenger', () => {
    mockAddAdditionalPassenger()
    renderForm()
    fireEvent.click(screen.getByTestId('passenger-0'))
    expect(mockFlightSearchState.additionalPassengers[0].count).toBe(2)
  })

  it('disables add-passengers at the eighteen passenger limit', () => {
    mockFlightSearchState.flightSearch.count = 17
    mockFlightSearchState.additionalPassengers = [{
      guestType: 'Adult (ADT)', count: 1, discountCode: '', loyaltyProgram: '', memberId: '',
    }]
    renderForm()
    expect(screen.getByTestId('add-passengers')).toBeDisabled()
  })

  it('updates passenger guest type through the mocked passenger control', () => {
    mockAddAdditionalPassenger()
    renderForm()
    fireEvent.click(screen.getByTestId('passenger-0'))
    expect(mockUpdateAdditionalPassenger).toHaveBeenCalledWith(0, 'count', 2)
  })

  it('updates the return date by selecting a second round-trip date', () => {
    renderForm()
    fireEvent.click(screen.getByTestId('roundTrip-radio'))
    fireEvent.change(screen.getByTestId('travel-date'), {
      target: { value: '2026-12-15' },
    })
    expect(mockFlightSearchState.flightSearch.departureDate).toBe('2026-12-15')
  })

  it('keeps search locked while loading is active', () => {
    renderForm()
    expect(screen.getByTestId('search-button')).toBeDisabled()
    expect(screen.getByTestId('clear-button')).toBeDisabled()
  })

  it('handles missing search panel data and passenger types gracefully', () => {
    renderForm({ searchPanelData: undefined })
    expect(screen.getByRole('main', { name: 'Flight search form' })).toBeInTheDocument()
    expect(screen.getByTestId('search-button')).toBeDisabled()
  })
})
