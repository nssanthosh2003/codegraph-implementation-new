import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, loading, testId, ...props }: any) => (
    <button {...props} data-testid={testId}>{children}</button>
  ),
  Icon: () => <span data-testid="icon" />,
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillaryHeaders/AncillaryHeaders', () => ({
  __esModule: true,
  default: () => <div data-testid="ancillary-headers" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillaryLeftPanel/AncillaryLeftPanel', () => ({
  __esModule: true,
  default: () => <div data-testid="ancillary-left-panel" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillaryList/AncillaryList', () => ({
  __esModule: true,
  default: () => <div data-testid="ancillary-list" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/AncillarySeats', () => ({
  SeatMaps: () => <div data-testid="seat-maps" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/LoadingScreen/ServicesLoading', () => ({
  ServicesLoading: () => <div data-testid="services-loading" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useSyncGlobalState', () => ({
  useSyncGlobalState: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow', () => ({
  useIsManageOrderFlow: jest.fn(() => false),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderAncillary', () => ({
  useManageOrderAncillary: jest.fn(() => ({ previousPendingServiceKeysRef: { current: [] } })),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useEditServices', () => ({
  useEditServices: jest.fn(() => ({ editServices: jest.fn(), loading: false })),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useDependentStateUpdates', () => ({
  useDependentStateUpdates: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useSeatsLeftPanelData', () => ({
  useSeatsLeftPanelData: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useSeatFlightSegments', () => ({
  useSeatFlightSegments: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/ServiceSummary', () => ({
  __esModule: true,
  default: () => <div data-testid="service-summary" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: jest.fn(() => ({
    SeatMappingData: { system: 'NEVIO' },
  })),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: jest.fn(),
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: jest.fn(),
  useUiLocked: jest.fn(() => false),
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: jest.fn(() => 'feature-id'),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/service/ancillary.edit.service', () => ({
  editServicesCatalogue: jest.fn(),
}))

import Ancillary from '@/modules/prime-booking/components/ancillaries/Ancillary'
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'
import { useGlobalStore } from '@/common/store/store/globalStore'
import { useAncillaryState } from '@/modules/prime-booking/components/ancillaries/hooks/useAncillaryState'
import { useSyncGlobalState } from '@/modules/prime-booking/components/ancillaries/hooks/useSyncGlobalState'
import { useEditServices } from '@/modules/prime-booking/components/ancillaries/hooks/useEditServices'
import { useIsManageOrderFlow } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow'

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useAncillaryState')

const mockUseAncillaryStore = useAncillaryStore as jest.MockedFunction<typeof useAncillaryStore>
const mockUseGlobalStore = useGlobalStore as jest.MockedFunction<typeof useGlobalStore>
const mockUseAncillaryState = useAncillaryState as jest.MockedFunction<typeof useAncillaryState>
const mockUseSyncGlobalState = useSyncGlobalState as jest.MockedFunction<typeof useSyncGlobalState>
const mockUseEditServices = useEditServices as jest.MockedFunction<typeof useEditServices>
const mockUseIsManageOrderFlow = useIsManageOrderFlow as jest.MockedFunction<typeof useIsManageOrderFlow>

const buildFilters = (overrides = {}) => ({
  serviceType: 'Meals',
  passengers: [{ id: 'P1' }],
  flightDetails: [{ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }],
  serviceCategory: 'Hot Meals',
  ...overrides,
})

const buildAncillaryState = (overrides = {}) => ({
  filters: buildFilters(),
  selectedServices: [],
  serviceLevel: 'Segment',
  ...overrides,
})

const buildAncillaryStore = (overrides = {}) => ({
  serviceCatalogue: {
    serviceInventory: [],
    serviceTypes: ['Meals', 'Baggage'],
    serviceCategories: [],
    serviceAvailabilityMap: {},
    currencyDetails: { name: 'USD', code: 'USD', decimalPlaces: 2 },
    serviceTypeLevelMap: { Meals: 'Segment', Baggage: 'Bound' },
    serviceTypeCategoryMap: { Meals: ['Hot Meals', 'Cold Meals'], Baggage: ['Extra Baggage'] },
    flightAirlineMap: {},
    system: 'NEVIO',
  },
  hasInitialized: true,
  checkoutId: 'CHK001',
  orderId: 'ORD001',
  storedServices: [],
  setStoredServices: jest.fn(),
  ancillaryInitialState: buildAncillaryState(),
  showAncillaryComponent: true,
  createCartData: jest.fn(() => ([])),
  inEditMode: false,
  setInEditMode: jest.fn(),
  segments: [],
  needsCatalogueRefresh: false,
  refreshServiceCatalogue: jest.fn(() => Promise.resolve()),
  passengers: [{ id: 'P1', passengerType: 'ADT', personalDetails: { firstName: 'John', lastName: 'Doe', title: 'Mr' } }],
  setSuppressAutoInitialization: jest.fn(),
  ...overrides,
})

const buildGlobalStore = (overrides = {}) => ({
  passengers: [{ id: 'P1', passengerType: 'ADT', personalDetails: { firstName: 'John', lastName: 'Doe', title: 'Mr' } }],
  setSelectedServices: jest.fn(),
  setCartServiceData: jest.fn(),
  appendServicesToRetrieveOrder: jest.fn(),
  appendServicesToCartData: jest.fn(),
  addPendingService: jest.fn(),
  clearPendingServices: jest.fn(),
  removePendingServicesFromCartData: jest.fn(),
  pendingAdditionServices: [],
  retrieveOrderDetails: null,
  ...overrides,
})

describe('Ancillary', () => {
  const mockDispatch = jest.fn()

  beforeEach(() => {
    mockUseIsManageOrderFlow.mockReturnValue(false)
    mockUseAncillaryStore.mockImplementation((selector?: any) => {
      const store = buildAncillaryStore()
      return typeof selector === 'function' ? selector(store) : store
    })
    mockUseGlobalStore.mockImplementation((selector?: any) => {
      const store = buildGlobalStore()
      return typeof selector === 'function' ? selector(store) : store
    })
    mockUseAncillaryState.mockReturnValue([buildAncillaryState(), mockDispatch] as any)
    mockUseSyncGlobalState.mockReturnValue(undefined as any)
    mockUseEditServices.mockReturnValue({ editServices: jest.fn(), loading: false } as any)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('renders the loading screen before initialization', () => {
    mockUseAncillaryStore.mockImplementation((selector?: any) => {
      const store = buildAncillaryStore({ hasInitialized: false })
      return typeof selector === 'function' ? selector(store) : store
    })

    render(<Ancillary />)

    expect(screen.getByTestId('services-loading')).toBeInTheDocument()
  })

  it('renders nothing when the component is hidden', () => {
    mockUseAncillaryStore.mockImplementation((selector?: any) => {
      const store = buildAncillaryStore({ showAncillaryComponent: false })
      return typeof selector === 'function' ? selector(store) : store
    })

    const { container } = render(<Ancillary />)

    expect(container.firstChild).toBeNull()
  })

  it('renders the ancillary flow for meals', () => {
    render(<Ancillary />)

    expect(screen.getByTestId('ancillary-headers')).toBeInTheDocument()
    expect(screen.getByTestId('ancillary-left-panel')).toBeInTheDocument()
    expect(screen.getByTestId('ancillary-list')).toBeInTheDocument()
    expect(screen.getByTestId('service-summary')).toBeInTheDocument()
  })

  it('renders the seat flow when the selected service type is Seats', () => {
    mockUseAncillaryState.mockReturnValue([
      buildAncillaryState({
        filters: buildFilters({
          serviceType: 'Seats',
          serviceCategory: '',
        }),
      }),
      mockDispatch,
    ] as any)

    render(<Ancillary />)

    expect(screen.getByTestId('seat-maps')).toBeInTheDocument()
  })

  it('disables Clear all when nothing is selected', () => {
    render(<Ancillary />)

    expect(screen.getByRole('button', { name: 'Clear all' })).toBeDisabled()
  })

  it('disables Add Service when nothing is selected', () => {
    render(<Ancillary />)

    expect(screen.getByRole('button', { name: 'Add Service' })).toBeDisabled()
  })

  it('dispatches clear action when Clear all is clicked', () => {
    mockUseAncillaryState.mockReturnValue([
      buildAncillaryState({ selectedServices: [{ id: 'S1' }] as any }),
      mockDispatch,
    ] as any)

    render(<Ancillary />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))

    expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_SELECTED_SERVICES', payload: [] })
  })

  it('calls editServicesCatalogue when Add Service is clicked', async () => {
    const editServices = jest.fn().mockResolvedValue({})
    mockUseAncillaryState.mockReturnValue([
      buildAncillaryState({ selectedServices: [{ id: 'S1', code: 'MEAL-1' }] as any }),
      mockDispatch,
    ] as any)
    mockUseEditServices.mockReturnValue({ editServices, loading: false } as any)
    mockUseAncillaryStore.mockImplementation((selector?: any) => {
      const store = buildAncillaryStore({
        serviceCatalogue: {
          serviceInventory: [
            {
              id: 'S1',
              code: 'MEAL-1',
              passengerId: 'P1',
              flightId: 'F1',
              boundIndex: 0,
              serviceCategory: 'Hot Meals',
              name: 'Hot Meal',
              unitCapping: 1,
              serviceCapping: 1,
              oncePerPassengerPerFlight: false,
              quantity: 1,
              price: { totalAmount: 25, baseAmount: 25, discount: null },
              quota: 1,
              type: 'Meals',
            },
          ],
          serviceTypes: ['Meals'],
          serviceCategories: [],
          serviceAvailabilityMap: {},
          currencyDetails: { name: 'USD', code: 'USD', decimalPlaces: 2 },
          serviceTypeLevelMap: { Meals: 'Segment' },
          serviceTypeCategoryMap: { Meals: ['Hot Meals'] },
          flightAirlineMap: {},
          system: 'NEVIO',
        },
      })
      return typeof selector === 'function' ? selector(store) : store
    })

    render(<Ancillary />)
    fireEvent.click(screen.getByRole('button', { name: 'Add Service' }))

    await waitFor(() => expect(editServices).toHaveBeenCalled())
  })

  it('renders PSS screen when payment status is null and opens ARD URL on click', () => {
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null)
    process.env.NEXT_PUBLIC_ARD_BASE_URL = 'https://ard.example.com'
    process.env.NEXT_PUBLIC_ARD_SITE = 'TEST'
    process.env.NEXT_PUBLIC_LANGUAGE = 'EN'
    process.env.NEXT_PUBLIC_MARKETS = 'US'
    process.env.NEXT_PUBLIC_ACTION = 'OPEN'
    process.env.NEXT_PUBLIC_TO_MODULE = 'BOOKING'

    render(<Ancillary renderImmediately paymentStatus={null} />)

    expect(screen.getByText('Add Services in ARD Web')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Add Service' }))

    expect(openSpy).toHaveBeenCalledWith(
      expect.stringContaining('https://ard.example.com?SITE=TEST'),
      '_blank',
      'noopener,noreferrer',
    )

    openSpy.mockRestore()
  })

  it('renders the ARD flow when seat selections already exist in manage-order retrieve data', () => {
    mockUseGlobalStore.mockImplementation((selector?: any) => {
      const store = buildGlobalStore({
        retrieveOrderDetails: {
          response: {
            id: 'ORD001',
            passengers: [{ identityDetails: { lastName: 'Doe' } }],
            seats: [{ seatSelections: [{ seatNumber: '1A' }] }],
          },
        },
      })
      return typeof selector === 'function' ? selector(store) : store
    })

    render(<Ancillary renderImmediately />)

    expect(screen.getByText('Add Services in ARD Web')).toBeInTheDocument()
  })

  it('falls back to empty selection cleanup when manage-order clear-all runs without an order id', () => {
    mockUseIsManageOrderFlow.mockReturnValue(true)
    mockUseAncillaryStore.mockImplementation((selector?: any) => {
      const store = buildAncillaryStore({
        orderId: undefined,
      })
      return typeof selector === 'function' ? selector(store) : store
    })
    mockUseAncillaryState.mockReturnValue([
      buildAncillaryState({ selectedServices: [{ id: 'S1' }] as any }),
      mockDispatch,
    ] as any)

    render(<Ancillary renderImmediately />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'SET_SELECTED_SERVICES',
      payload: [],
    })
  })

  it('uses seeded initial state and defaults to Seats when renderImmediately is true without explicit service type', () => {
    mockUseAncillaryState.mockImplementation((initialState: any) => [initialState, mockDispatch] as any)

    render(<Ancillary renderImmediately />)

    expect(screen.getByTestId('seat-maps')).toBeInTheDocument()
  })

  it('auto-selects first category when renderImmediately has non-seat service type without category', () => {
    mockUseAncillaryState.mockReturnValue([
      buildAncillaryState({
        filters: buildFilters({
          serviceType: 'Meals',
          serviceCategory: '',
        }),
      }),
      mockDispatch,
    ] as any)

    render(
      <Ancillary
        renderImmediately
        initialFilters={{
          serviceType: 'Meals',
        }}
      />,
    )

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: { serviceCategory: 'Hot Meals' },
    })
  })

  it('reconciles pending services by current scope on Clear all in manage-order flow', () => {
    mockUseIsManageOrderFlow.mockReturnValue(true)

    const clearPendingServices = jest.fn()
    const addPendingService = jest.fn()
    const removePendingServicesFromCartData = jest.fn()

    const scopedPending = {
      id: 'SCOPE1',
      passengerId: 'P1',
      flightId: 'F1',
      boundIndex: 0,
      type: 'Meals',
      serviceCategory: 'Hot Meals',
      name: 'Hot Meal',
      unitCapping: 1,
      serviceCapping: 1,
      oncePerPassengerPerFlight: false,
      quantity: 1,
      price: { totalAmount: 20, baseAmount: 20, discount: null },
      quota: 1,
      code: 'MEAL-1',
    } as any

    const preservedPending = {
      ...scopedPending,
      id: 'KEEP1',
      type: 'Baggage',
      serviceCategory: 'Extra Baggage',
      flightId: '*',
      boundIndex: 1,
      code: 'BAG-1',
    } as any

    mockUseGlobalStore.mockImplementation((selector?: any) => {
      const store = buildGlobalStore({
        pendingAdditionServices: [scopedPending, preservedPending],
        clearPendingServices,
        addPendingService,
        removePendingServicesFromCartData,
      })
      return typeof selector === 'function' ? selector(store) : store
    })

    mockUseAncillaryStore.mockImplementation((selector?: any) => {
      const store = buildAncillaryStore({
        orderId: 'ORD001',
        storedServices: [
          {
            ...scopedPending,
            id: 'STORED1',
          },
        ],
      })
      return typeof selector === 'function' ? selector(store) : store
    })

    mockUseAncillaryState.mockReturnValue([
      buildAncillaryState({
        filters: buildFilters({ serviceType: 'Meals', passengers: [{ id: 'P1' }], flightDetails: [{ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }] }),
        selectedServices: [
          { ...scopedPending, id: 'STORED1' },
          { ...scopedPending, id: 'NEW2' },
        ],
      }),
      mockDispatch,
    ] as any)

    render(<Ancillary renderImmediately />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))

    expect(clearPendingServices).toHaveBeenCalled()
    expect(addPendingService).toHaveBeenCalledWith(preservedPending)
    expect(removePendingServicesFromCartData).toHaveBeenCalledWith([scopedPending])
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'SET_SELECTED_SERVICES' }),
    )
  })

  it('adds services locally in manage-order flow without calling edit API', async () => {
    mockUseIsManageOrderFlow.mockReturnValue(true)
    const editServices = jest.fn().mockResolvedValue({})
    const clearPendingServices = jest.fn()
    const addPendingService = jest.fn()
    const appendServicesToCartData = jest.fn()
    const setInEditMode = jest.fn()

    const newService = {
      id: 'NEW1',
      code: 'MEAL-1',
      passengerId: 'P1',
      flightId: 'F1',
      boundIndex: 0,
      serviceCategory: 'Hot Meals',
      name: 'Hot Meal',
      unitCapping: 1,
      serviceCapping: 1,
      oncePerPassengerPerFlight: false,
      quantity: 1,
      price: { totalAmount: 25, baseAmount: 25, discount: null },
      quota: 1,
      type: 'Meals',
    } as any

    mockUseEditServices.mockReturnValue({ editServices, loading: false } as any)
    mockUseGlobalStore.mockImplementation((selector?: any) => {
      const store = buildGlobalStore({
        pendingAdditionServices: [],
        clearPendingServices,
        addPendingService,
        appendServicesToCartData,
      })
      return typeof selector === 'function' ? selector(store) : store
    })

    mockUseAncillaryStore.mockImplementation((selector?: any) => {
      const store = buildAncillaryStore({
        orderId: 'ORD001',
        inEditMode: true,
        setInEditMode,
        storedServices: [],
        serviceCatalogue: {
          ...buildAncillaryStore().serviceCatalogue,
          serviceInventory: [newService],
          serviceTypes: ['Meals'],
          serviceTypeLevelMap: { Meals: 'Segment' },
          serviceTypeCategoryMap: { Meals: ['Hot Meals'] },
        },
      })
      return typeof selector === 'function' ? selector(store) : store
    })

    mockUseAncillaryState.mockReturnValue([
      buildAncillaryState({
        selectedServices: [newService],
        filters: buildFilters({ serviceType: 'Meals', serviceCategory: 'Hot Meals' }),
      }),
      mockDispatch,
    ] as any)

    render(<Ancillary renderImmediately />)
    fireEvent.click(screen.getByRole('button', { name: 'Update Service' }))

    await waitFor(() => {
      expect(clearPendingServices).toHaveBeenCalled()
      expect(addPendingService).toHaveBeenCalled()
      expect(appendServicesToCartData).toHaveBeenCalled()
      expect(setInEditMode).toHaveBeenCalledWith(false)
      expect(editServices).not.toHaveBeenCalled()
    })
  })

  it('handles edit service API failure in create-order flow', async () => {
    const editServices = jest.fn().mockRejectedValue(new Error('edit failed'))
    const setStoredServices = jest.fn()
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)

    mockUseEditServices.mockReturnValue({ editServices, loading: false } as any)
    mockUseAncillaryStore.mockImplementation((selector?: any) => {
      const store = buildAncillaryStore({
        setStoredServices,
        serviceCatalogue: {
          ...buildAncillaryStore().serviceCatalogue,
          serviceInventory: [
            {
              id: 'S1',
              code: 'MEAL-1',
              passengerId: 'P1',
              flightId: 'F1',
              boundIndex: 0,
              serviceCategory: 'Hot Meals',
              name: 'Hot Meal',
              unitCapping: 1,
              serviceCapping: 1,
              oncePerPassengerPerFlight: false,
              quantity: 1,
              price: { totalAmount: 25, baseAmount: 25, discount: null },
              quota: 1,
              type: 'Meals',
            },
          ],
          serviceTypes: ['Meals'],
          serviceTypeLevelMap: { Meals: 'Segment' },
          serviceTypeCategoryMap: { Meals: ['Hot Meals'] },
        },
      })
      return typeof selector === 'function' ? selector(store) : store
    })

    mockUseAncillaryState.mockReturnValue([
      buildAncillaryState({
        selectedServices: [{ id: 'S1', code: 'MEAL-1' } as any],
        filters: buildFilters({ serviceType: 'Meals', serviceCategory: 'Hot Meals' }),
      }),
      mockDispatch,
    ] as any)

    render(<Ancillary />)
    fireEvent.click(screen.getByRole('button', { name: 'Add Service' }))

    await waitFor(() => expect(editServices).toHaveBeenCalled())
    expect(setStoredServices).not.toHaveBeenCalled()
    expect(consoleSpy).toHaveBeenCalledWith('Edit services failed', expect.any(Error))

    consoleSpy.mockRestore()
  })

  describe('catalogue refresh after a loyalty change', () => {
    const renderWithStore = (storeOverrides = {}) => {
      mockUseAncillaryStore.mockImplementation((selector?: any) => {
        const store = buildAncillaryStore(storeOverrides)
        return typeof selector === 'function' ? selector(store) : store
      })
      return render(<Ancillary />)
    }

    beforeEach(() => {
      ;(mockUseGlobalStore as any).getState = jest.fn(() => ({ checkoutId: 'CHK001' }))
    })

    it('refreshes the catalogue when the stale flag is set', async () => {
      const refreshServiceCatalogue = jest.fn(() => Promise.resolve())

      renderWithStore({ needsCatalogueRefresh: true, refreshServiceCatalogue })

      await waitFor(() => expect(refreshServiceCatalogue).toHaveBeenCalledWith('CHK001'))
    })

    it('does not refresh when the stale flag is not set', () => {
      const refreshServiceCatalogue = jest.fn(() => Promise.resolve())

      renderWithStore({ refreshServiceCatalogue })

      expect(refreshServiceCatalogue).not.toHaveBeenCalled()
    })

    it('does not refresh in the manage-order flow', () => {
      const refreshServiceCatalogue = jest.fn(() => Promise.resolve())
      mockUseAncillaryStore.mockImplementation((selector?: any) => {
        const store = buildAncillaryStore({ needsCatalogueRefresh: true, refreshServiceCatalogue })
        return typeof selector === 'function' ? selector(store) : store
      })

      render(<Ancillary renderImmediately />)

      expect(refreshServiceCatalogue).not.toHaveBeenCalled()
    })

    it('does not refresh when no checkout id is available', () => {
      const refreshServiceCatalogue = jest.fn(() => Promise.resolve())
      ;(mockUseGlobalStore as any).getState = jest.fn(() => ({ checkoutId: '' }))

      renderWithStore({ needsCatalogueRefresh: true, refreshServiceCatalogue })

      expect(refreshServiceCatalogue).not.toHaveBeenCalled()
    })

    it('logs when the refresh fails', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)
      const refreshServiceCatalogue = jest.fn(() => Promise.reject(new Error('refresh failed')))

      renderWithStore({ needsCatalogueRefresh: true, refreshServiceCatalogue })

      await waitFor(() =>
        expect(consoleSpy).toHaveBeenCalledWith(
          'Failed to refresh services catalogue after loyalty change:',
          expect.any(Error),
        ),
      )

      consoleSpy.mockRestore()
    })
  })
})