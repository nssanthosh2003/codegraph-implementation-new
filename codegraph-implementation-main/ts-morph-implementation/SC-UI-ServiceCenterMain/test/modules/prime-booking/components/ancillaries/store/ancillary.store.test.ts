import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'
import { getServicesCatalogue, getServicesCatalogueByOrderId } from '@/modules/prime-booking/components/ancillaries/service/ancillary.get.service'
import { removeServicesCatalogue } from '@/modules/prime-booking/components/ancillaries/service/ancillary.remove.service'
import { useGlobalStore } from '@/common/store/store/globalStore'

jest.mock('@/modules/prime-booking/components/ancillaries/service/ancillary.get.service')
jest.mock('@/modules/prime-booking/components/ancillaries/service/ancillary.remove.service')
jest.mock('@/modules/prime-booking/components/ancillaries/utils/dtoMapper', () => ({
  mapPassengerDTO: jest.fn((passengers) => passengers.map((passenger: any) => ({
    id: passenger.id,
    title: passenger.identityDetails?.title ?? passenger.title ?? '',
    firstName: passenger.identityDetails?.firstName ?? passenger.firstName ?? '',
    lastName: passenger.identityDetails?.lastName ?? passenger.lastName ?? '',
    type: passenger.passengerTypeCode ?? passenger.type ?? '',
    typeIndex: passenger.typeIndex ?? 0,
  }))),
  mapSegmentDTO: jest.fn((flightData) => ({
    boundSegments: flightData.map((connection: any, boundIndex: number) => ({
      flightId: connection.flightSegments?.[0]?.flightId ?? `F${boundIndex + 1}`,
      boundIndex,
      departure: connection.flightSegments?.[0]?.departure ?? 'NYC',
      arrival: connection.flightSegments?.[0]?.arrival ?? 'LAX',
      label: 'NYC-LAX',
      operatingAirline: '',
      operatingAirlineCode: '',
    })),
    flightDetailsToLevelMap: {
      Segment: flightData.map((connection: any, boundIndex: number) => ({
        flightId: connection.flightSegments?.[0]?.flightId ?? `F${boundIndex + 1}`,
        boundIndex,
        departure: connection.flightSegments?.[0]?.departure ?? 'NYC',
        arrival: connection.flightSegments?.[0]?.arrival ?? 'LAX',
        label: 'NYC-LAX',
        operatingAirline: '',
        operatingAirlineCode: '',
      })),
    },
    flightDetailsMap: {
      F1: {
        flightId: 'F1',
        boundIndex: 0,
        departure: 'NYC',
        arrival: 'LAX',
        label: 'NYC-LAX',
        operatingAirline: '',
        operatingAirlineCode: '',
      },
    },
  })),
}))
jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
    subscribe: jest.fn(() => () => { }),
  },
  BookingStep: {
    Seats: 'seats',
  },
}))

const mockGetServicesCatalogue = getServicesCatalogue as jest.MockedFunction<typeof getServicesCatalogue>
const mockGetServicesCatalogueByOrderId = getServicesCatalogueByOrderId as jest.MockedFunction<typeof getServicesCatalogueByOrderId>
const mockRemoveServicesCatalogue = removeServicesCatalogue as jest.MockedFunction<typeof removeServicesCatalogue>
const mockGlobalStoreGetState = useGlobalStore.getState as jest.MockedFunction<typeof useGlobalStore.getState>

const buildService = (id: string, overrides: Record<string, unknown> = {}) => ({
  id,
  passengerId: 'P1',
  flightId: 'F1',
  boundIndex: 0,
  name: 'Hot Meal',
  serviceCategory: 'Hot Meals',
  type: 'Meals',
  unitCapping: 1,
  serviceCapping: 1,
  oncePerPassengerPerFlight: false,
  quantity: 1,
  price: 25,
  quota: 10,
  ...overrides,
})

const buildServiceCatalogue = () => ({
  serviceInventory: [buildService('S1')],
  services: [buildService('S1')],
  segments: [],
  passengers: [{ id: 'P1', title: 'Mr', firstName: 'John', lastName: 'Doe', type: 'ADT', typeIndex: 1 }],
  serviceTypes: ['Meals', 'Baggage', 'Seats'],
  serviceCategories: [],
  serviceAvailabilityMap: { 0: { Meals: true } },
  currencyDetails: { code: 'USD', name: 'US Dollar', decimalPlaces: 2 },
  serviceTypeLevelMap: { Meals: 'Segment', Baggage: 'Bound', Seats: 'Segment' },
  serviceTypeCategoryMap: { Meals: ['Hot Meals'], Baggage: ['Extra Baggage'], Seats: ['Seat'] },
  flightLabelDetailsMap: {
    Segment: [{ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }],
    Bound: [{ flightId: '*', boundIndex: 0, label: 'NYC-LAX' }],
  },
  flightAirlineMap: {},
})

beforeEach(() => {
  jest.clearAllMocks()

  useAncillaryStore.setState({
    serviceCatalogue: buildServiceCatalogue() as any,
    hasInitialized: false,
    isLoading: false,
    error: null,
    checkoutId: '',
    orderId: '',
    storedServices: [],
    flightDataLabelMapping: [],
    isEditMode: false,
    showAncillaryComponent: true,
    suppressAutoInitialization: false,
    noServicesFlag: true,
    inEditMode: false,
    needsCatalogueRefresh: false,
    passengers: [],
    segments: [],
    flightDetailsToLevelMap: {},
    flightDetailsMap: {
      F1: {
        flightId: 'F1',
        boundIndex: 0,
        departure: 'NYC',
        arrival: 'LAX',
        label: 'NYC-LAX',
        operatingAirline: '',
        operatingAirlineCode: '',
      },
    },
    ancillaryInitialState: {
      filters: {
        serviceType: '',
        passengers: [],
        flightDetails: [],
        serviceCategory: '',
      },
      selectedServices: [],
      serviceLevel: '',
    },
  } as any)

  mockGlobalStoreGetState.mockReturnValue({
    activeStep: 'seats',
    passengers: [{ id: 'P1', identityDetails: { title: 'Mr', firstName: 'John', lastName: 'Doe' }, passengerTypeCode: 'ADT' }],
    flightData: [{ flightSegments: [{ flightId: 'F1', departure: 'NYC', arrival: 'LAX' }] }],
    retrieveOrderDetails: null,
    setUiLocked: jest.fn(),
    setSelectedServices: jest.fn(),
    setCartServiceData: jest.fn(),
    checkoutId: 'CKO123',
  } as any)
})

describe('useAncillaryStore', () => {
  it('updates stored services and edit mode flags', () => {
    const services = [buildService('S1')]

    useAncillaryStore.getState().setStoredServices(services)
    useAncillaryStore.getState().setInEditMode(true)
    useAncillaryStore.getState().setSuppressAutoInitialization(true)

    expect(useAncillaryStore.getState().storedServices).toEqual(services)
    expect(useAncillaryStore.getState().inEditMode).toBe(true)
    expect(useAncillaryStore.getState().suppressAutoInitialization).toBe(true)
  })

  it('updates initial ancillary filters and edit-from-summary state', () => {
    const filters = {
      serviceType: 'Meals',
      passengers: [{ id: 'P1' }],
      flightDetails: [{ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }],
      serviceCategory: 'Hot Meals',
    }

    useAncillaryStore.getState().setInitialAncillaryInitialStateFilters(filters as any)
    useAncillaryStore.getState().editAncillaryFromSummary(filters as any)

    expect(useAncillaryStore.getState().ancillaryInitialState.filters).toEqual(filters)
    expect(useAncillaryStore.getState().showAncillaryComponent).toBe(true)
    expect(useAncillaryStore.getState().inEditMode).toBe(true)
  })

  it('resets the ancillary catalogue state', () => {
    useAncillaryStore.setState({
      hasInitialized: true,
      checkoutId: 'CKO123',
      orderId: 'ORD123',
      noServicesFlag: false,
      error: 'boom',
      storedServices: [buildService('S1')],
      ancillaryInitialState: {
        filters: {
          serviceType: 'Meals',
          passengers: [{ id: 'P1' }],
          flightDetails: [{ flightId: 'F1' }],
          serviceCategory: 'Hot Meals',
        },
        selectedServices: [buildService('S1')],
        serviceLevel: 'Segment',
      },
    } as any)

    useAncillaryStore.getState().resetServiceCatalogue()

    expect(useAncillaryStore.getState().hasInitialized).toBe(false)
    expect(useAncillaryStore.getState().checkoutId).toBe('')
    expect(useAncillaryStore.getState().orderId).toBe('')
    expect(useAncillaryStore.getState().noServicesFlag).toBe(true)
    expect(useAncillaryStore.getState().error).toBeNull()
    expect(useAncillaryStore.getState().ancillaryInitialState.filters).toEqual({
      serviceType: '',
      passengers: [],
      flightDetails: [],
      serviceCategory: '',
    })
  })

  it('skips checkout initialization when already loading', async () => {
    useAncillaryStore.setState({ isLoading: true } as any)

    await useAncillaryStore.getState().initializeServiceCatalogueOnCheckoutIdChange('CKO123')

    expect(mockGetServicesCatalogue).not.toHaveBeenCalled()
  })

  it('initializes the service catalogue on checkout id change', async () => {
    mockGetServicesCatalogue.mockResolvedValue(buildServiceCatalogue() as any)

    await useAncillaryStore.getState().initializeServiceCatalogueOnCheckoutIdChange('CKO123')

    expect(mockGetServicesCatalogue).toHaveBeenCalledWith('CKO123')
    expect(useAncillaryStore.getState().hasInitialized).toBe(true)
    expect(useAncillaryStore.getState().checkoutId).toBe('CKO123')
    expect(useAncillaryStore.getState().isLoading).toBe(false)
    expect(useAncillaryStore.getState().ancillaryInitialState.filters.serviceType).toBe('Seats')
  })

  it('throws and stores an error when checkout initialization fails', async () => {
    mockGetServicesCatalogue.mockRejectedValue(new Error('API failed'))

    await expect(
      useAncillaryStore.getState().initializeServiceCatalogueOnCheckoutIdChange('CKO123'),
    ).rejects.toThrow('API failed')

    expect(useAncillaryStore.getState().error).toBe('API failed')
    expect(useAncillaryStore.getState().isLoading).toBe(false)
  })

  it('initializes manage-order catalogue when order id is provided', async () => {
    mockGetServicesCatalogueByOrderId.mockResolvedValue(buildServiceCatalogue() as any)

    await useAncillaryStore.getState().initializeManageOrderServiceCatalogue('ORD123', 'Doe')

    expect(mockGetServicesCatalogueByOrderId).toHaveBeenCalledWith('ORD123', 'Doe')
    expect(useAncillaryStore.getState().orderId).toBe('ORD123')
    expect(useAncillaryStore.getState().noServicesFlag).toBe(false)
    expect(useAncillaryStore.getState().isLoading).toBe(false)
  })

  it('returns early when manage-order id is empty', async () => {
    await useAncillaryStore.getState().initializeManageOrderServiceCatalogue('', 'Doe')

    expect(mockGetServicesCatalogueByOrderId).not.toHaveBeenCalled()
  })

  it('updates flight details map in state', () => {
    const flightDetailsToLevelMap = {
      Segment: [{ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }],
    }

    useAncillaryStore.getState().setManageOrderFlightDetailsToLevelMap(flightDetailsToLevelMap as any)

    expect(useAncillaryStore.getState().flightDetailsToLevelMap).toEqual(flightDetailsToLevelMap)
  })

  it('deletes services and updates the global store', () => {
    const setSelectedServices = jest.fn()
    const setCartServiceData = jest.fn()
    mockGlobalStoreGetState.mockReturnValue({
      activeStep: 'seats',
      passengers: [{ id: 'P1', identityDetails: { title: 'Mr', firstName: 'John', lastName: 'Doe' }, passengerTypeCode: 'ADT' }],
      flightData: [{ flightSegments: [{ flightId: 'F1', departure: 'NYC', arrival: 'LAX' }] }],
      retrieveOrderDetails: null,
      setSelectedServices,
      setCartServiceData,
      setUiLocked: jest.fn(),
      checkoutId: 'CKO123',
    } as any)

    useAncillaryStore.setState({
      checkoutId: 'CKO123',
      storedServices: [buildService('S1'), buildService('S2')],
      serviceCatalogue: buildServiceCatalogue() as any,
    } as any)
    mockRemoveServicesCatalogue.mockResolvedValue(undefined)

    useAncillaryStore.getState().deleteServiceAndUpdateState([buildService('S1')])

    expect(mockRemoveServicesCatalogue).toHaveBeenCalledWith('CKO123', [buildService('S1')])
    expect(useAncillaryStore.getState().storedServices).toEqual([buildService('S2')])
    expect(setSelectedServices).toHaveBeenCalledWith([buildService('S2')])
    expect(setCartServiceData).toHaveBeenCalled()
  })

  it('deletes ancillary services from summary state', () => {
    const setSelectedServices = jest.fn()
    const setCartServiceData = jest.fn()
    mockGlobalStoreGetState.mockReturnValue({
      activeStep: 'seats',
      passengers: [{ id: 'P1', identityDetails: { title: 'Mr', firstName: 'John', lastName: 'Doe' }, passengerTypeCode: 'ADT' }],
      flightData: [{ flightSegments: [{ flightId: 'F1', departure: 'NYC', arrival: 'LAX' }] }],
      retrieveOrderDetails: null,
      setSelectedServices,
      setCartServiceData,
      setUiLocked: jest.fn(),
      checkoutId: 'CKO123',
    } as any)

    useAncillaryStore.setState({
      checkoutId: 'CKO123',
      storedServices: [buildService('S1'), buildService('S2')],
      serviceCatalogue: buildServiceCatalogue() as any,
    } as any)
    mockRemoveServicesCatalogue.mockResolvedValue(undefined)

    useAncillaryStore.getState().deleteAncillaryFromSummary([buildService('S1')])

    expect(mockRemoveServicesCatalogue).toHaveBeenCalledWith('CKO123', [buildService('S1')])
    expect(useAncillaryStore.getState().storedServices).toEqual([buildService('S2')])
    expect(setSelectedServices).toHaveBeenCalledWith([buildService('S2')])
    expect(setCartServiceData).toHaveBeenCalled()
  })

  it('creates cart data from create-order flight data for bound and segment levels', () => {
    useAncillaryStore.setState({
      flightDataLabelMapping: [
        { boundIndex: 0, flightId: '*', label: 'NYC-LAX' },
        { boundIndex: 0, flightId: 'F1', label: 'NYC-LAX SEG' },
      ],
      flightDetailsMap: {
        F1: {
          flightId: 'F1',
          boundIndex: 0,
          operatingAirlineCode: 'XY',
          operatingAirline: 'Air XY',
        },
      },
      serviceCatalogue: {
        ...buildServiceCatalogue(),
        serviceTypes: ['Meals', 'Baggage'],
        serviceTypeLevelMap: { Meals: 'Segment', Baggage: 'Bound' },
        serviceAvailabilityMap: {
          0: { Meals: true, Baggage: true },
          F1: { Meals: true },
        },
      } as any,
    } as any)

    const services = [
      buildService('B1', { type: 'Baggage', flightId: '*', boundIndex: 0 }),
      buildService('M1', { type: 'Meals', serviceCategory: 'Meals', flightId: 'F1', boundIndex: 0 }),
    ]

    const cartData = useAncillaryStore.getState().createCartData(services as any)

    expect(cartData.Baggage[0].level).toBe('Bound')
    expect(cartData.Baggage[0].services).toHaveLength(1)
    expect(cartData.Meals[0].level).toBe('Segment')
    expect(cartData.Meals[0].segments[0].services).toHaveLength(1)
  })

  it('creates cart data from manage-order retrieveOrderDetails when flightData is empty', () => {
    mockGlobalStoreGetState.mockReturnValue({
      activeStep: 'seats',
      passengers: [],
      flightData: [],
      retrieveOrderDetails: {
        response: {
          connections: [{ flights: [{ id: 'ST1' }] }],
          dataList: {
            flights: {
              ST1: {
                departure: { locationCode: 'LHR' },
                arrival: { locationCode: 'HEL' },
                marketingAirlineCode: 'AY',
                marketingFlightNumber: '123',
              },
            },
          },
        },
      },
      setUiLocked: jest.fn(),
      setSelectedServices: jest.fn(),
      setCartServiceData: jest.fn(),
      checkoutId: 'CKO123',
    } as any)

    useAncillaryStore.setState({
      serviceCatalogue: {
        ...buildServiceCatalogue(),
        serviceTypes: ['Meals'],
        serviceTypeLevelMap: { Meals: 'Segment' },
        serviceAvailabilityMap: { ST1: { Meals: true }, 0: { Meals: true } },
      } as any,
    } as any)

    const services = [
      buildService('M2', { type: 'Meals', serviceCategory: 'Meals', flightId: 'ST1', boundIndex: 0 }),
    ]

    const cartData = useAncillaryStore.getState().createCartData(services as any)

    expect(cartData.Meals[0].routeLabel).toBe('LHR-HEL')
    expect(cartData.Meals[0].segments[0].id).toBe('ST1')
    expect(cartData.Meals[0].segments[0].services).toHaveLength(1)
  })

  it('skips checkout initialization when passengers or flightData are missing', async () => {
    mockGlobalStoreGetState.mockReturnValue({
      activeStep: 'seats',
      passengers: [],
      flightData: [],
      retrieveOrderDetails: null,
      setUiLocked: jest.fn(),
      setSelectedServices: jest.fn(),
      setCartServiceData: jest.fn(),
      checkoutId: 'CKO123',
    } as any)

    await useAncillaryStore.getState().initializeServiceCatalogueOnCheckoutIdChange('CKO123')

    expect(mockGetServicesCatalogue).not.toHaveBeenCalled()
  })

  it('stores manage-order initialization error on failure', async () => {
    mockGetServicesCatalogueByOrderId.mockRejectedValue(new Error('Manage-order failed'))

    await useAncillaryStore.getState().initializeManageOrderServiceCatalogue('ORD123', 'Doe')

    expect(useAncillaryStore.getState().error).toBe('Manage-order failed')
    expect(useAncillaryStore.getState().isLoading).toBe(false)
  })

  it('skips checkout initialization when catalogue is already initialized', async () => {
    useAncillaryStore.setState({ hasInitialized: true } as any)
    mockGetServicesCatalogue.mockResolvedValue(buildServiceCatalogue() as any)

    await useAncillaryStore.getState().initializeServiceCatalogueOnCheckoutIdChange('CKO123')

    expect(mockGetServicesCatalogue).not.toHaveBeenCalled()
  })

  it('applies flight airline map data to segments and flight detail maps', async () => {
    mockGetServicesCatalogue.mockResolvedValue({
      ...buildServiceCatalogue(),
      flightAirlineMap: {
        F1: { code: 'XY', name: 'Air XY' },
      },
      serviceInventory: [buildService('S1')],
    } as any)

    await useAncillaryStore.getState().initializeServiceCatalogueOnCheckoutIdChange('CKO123')

    const state = useAncillaryStore.getState() as any
    expect(state.segments[0].operatingAirlineCode).toBe('XY')
    expect(state.segments[0].operatingAirline).toBe('Air XY')
    expect(state.flightDetailsMap.F1.operatingAirlineCode).toBe('XY')
    expect(state.flightDetailsToLevelMap.Segment[0].operatingAirlineCode).toBe('XY')
  })

  it('returns initialized empty cart groups when flight and retrieve data are absent', () => {
    mockGlobalStoreGetState.mockReturnValue({
      activeStep: 'seats',
      passengers: [{ id: 'P1' }],
      flightData: null,
      retrieveOrderDetails: null,
      setUiLocked: jest.fn(),
      setSelectedServices: jest.fn(),
      setCartServiceData: jest.fn(),
      checkoutId: 'CKO123',
    } as any)

    useAncillaryStore.setState({
      serviceCatalogue: {
        ...buildServiceCatalogue(),
        serviceTypes: ['Meals', 'Baggage'],
      } as any,
    } as any)

    const cartData = useAncillaryStore.getState().createCartData([] as any)
    expect(cartData.Meals).toEqual([])
    expect(cartData.Baggage).toEqual([])
  })

  it('uses Bound fallback route label in manage-order when flight info is missing', () => {
    mockGlobalStoreGetState.mockReturnValue({
      activeStep: 'seats',
      passengers: [],
      flightData: [],
      retrieveOrderDetails: {
        response: {
          connections: [{ flights: [{ id: 'ST1' }] }],
          dataList: { flights: {} },
        },
      },
      setUiLocked: jest.fn(),
      setSelectedServices: jest.fn(),
      setCartServiceData: jest.fn(),
      checkoutId: 'CKO123',
    } as any)

    useAncillaryStore.setState({
      serviceCatalogue: {
        ...buildServiceCatalogue(),
        serviceTypes: ['Baggage'],
        serviceTypeLevelMap: { Baggage: 'Bound' },
        serviceAvailabilityMap: { 0: { Baggage: true } },
      } as any,
    } as any)

    const services = [buildService('B1', { type: 'Baggage', flightId: '*', boundIndex: 0 })]
    const cartData = useAncillaryStore.getState().createCartData(services as any)

    expect(cartData.Baggage[0].routeLabel).toBe('Bound 1')
  })

  it('keeps state updates and unlocks UI when deleteService API fails', async () => {
    const setSelectedServices = jest.fn()
    const setCartServiceData = jest.fn()
    const setUiLocked = jest.fn()
    mockGlobalStoreGetState.mockReturnValue({
      activeStep: 'seats',
      passengers: [{ id: 'P1', identityDetails: { firstName: 'John', lastName: 'Doe' }, passengerTypeCode: 'ADT' }],
      flightData: [{ flightSegments: [{ flightId: 'F1', departure: 'NYC', arrival: 'LAX' }] }],
      retrieveOrderDetails: null,
      setSelectedServices,
      setCartServiceData,
      setUiLocked,
      checkoutId: 'CKO123',
    } as any)

    useAncillaryStore.setState({
      checkoutId: 'CKO123',
      storedServices: [buildService('S1'), buildService('S2')],
      serviceCatalogue: buildServiceCatalogue() as any,
    } as any)

    mockRemoveServicesCatalogue.mockRejectedValueOnce(new Error('delete failed'))

    await useAncillaryStore.getState().deleteServiceAndUpdateState([buildService('S1')])
    await Promise.resolve()

    expect(useAncillaryStore.getState().storedServices).toEqual([buildService('S2')])
    expect(setSelectedServices).toHaveBeenCalledWith([buildService('S2')])
    expect(setCartServiceData).toHaveBeenCalled()
    expect(setUiLocked).toHaveBeenCalledWith(true)
    expect(setUiLocked).toHaveBeenCalledWith(false)
  })

  it('sets noServicesFlag to true for empty manage-order inventory', async () => {
    mockGetServicesCatalogueByOrderId.mockResolvedValue({
      ...buildServiceCatalogue(),
      serviceInventory: [],
    } as any)

    await useAncillaryStore.getState().initializeManageOrderServiceCatalogue('ORD123', 'Doe')

    expect(useAncillaryStore.getState().noServicesFlag).toBe(true)
    expect(useAncillaryStore.getState().isLoading).toBe(false)
  })
})

describe('useAncillaryStore catalogue refresh on loyalty change', () => {
  const seedInitializedCatalogue = () => {
    useAncillaryStore.setState({
      hasInitialized: true,
      checkoutId: 'CKO123',
      storedServices: [buildService('S1')],
      ancillaryInitialState: {
        filters: {
          serviceType: 'Meals',
          passengers: [{ id: 'P1' }],
          flightDetails: [{ flightId: 'F1' }],
          serviceCategory: 'Hot Meals',
        },
        selectedServices: [buildService('S1')],
        serviceLevel: 'Segment',
      },
    } as any)
  }

  it('defaults needsCatalogueRefresh to false', () => {
    expect(useAncillaryStore.getState().needsCatalogueRefresh).toBe(false)
  })

  it('markCatalogueStale sets the refresh flag', () => {
    useAncillaryStore.getState().markCatalogueStale()

    expect(useAncillaryStore.getState().needsCatalogueRefresh).toBe(true)
  })

  it('does not refetch when the refresh flag is not set', async () => {
    seedInitializedCatalogue()

    await useAncillaryStore.getState().refreshServiceCatalogue('CKO123')

    expect(mockGetServicesCatalogue).not.toHaveBeenCalled()
  })

  it('does not refetch without a checkout id', async () => {
    useAncillaryStore.getState().markCatalogueStale()

    await useAncillaryStore.getState().refreshServiceCatalogue('')

    expect(mockGetServicesCatalogue).not.toHaveBeenCalled()
  })

  it('does not refetch while another catalogue call is in flight', async () => {
    useAncillaryStore.getState().markCatalogueStale()
    useAncillaryStore.setState({ isLoading: true } as any)

    await useAncillaryStore.getState().refreshServiceCatalogue('CKO123')

    expect(mockGetServicesCatalogue).not.toHaveBeenCalled()
  })

  it('refetches the catalogue without discarding stored services or filters', async () => {
    seedInitializedCatalogue()
    useAncillaryStore.getState().markCatalogueStale()
    mockGetServicesCatalogue.mockResolvedValue({
      ...buildServiceCatalogue(),
      serviceInventory: [buildService('S9', { price: 99 })],
    } as any)

    await useAncillaryStore.getState().refreshServiceCatalogue('CKO123')

    const state = useAncillaryStore.getState()
    expect(mockGetServicesCatalogue).toHaveBeenCalledWith('CKO123')
    expect(state.serviceCatalogue.serviceInventory[0].price).toBe(99)
    expect(state.storedServices).toEqual([buildService('S1')])
    expect(state.ancillaryInitialState.filters.serviceType).toBe('Meals')
    expect(state.hasInitialized).toBe(true)
    expect(state.needsCatalogueRefresh).toBe(false)
    expect(state.noServicesFlag).toBe(false)
    expect(state.isLoading).toBe(false)
  })

  it('applies the flight airline map on refresh', async () => {
    useAncillaryStore.setState({
      segments: [{ flightId: 'F1', boundIndex: 0, operatingAirline: '', operatingAirlineCode: '' }],
    } as any)
    useAncillaryStore.getState().markCatalogueStale()
    mockGetServicesCatalogue.mockResolvedValue({
      ...buildServiceCatalogue(),
      flightAirlineMap: { F1: { code: 'AY', name: 'Finnair' } },
    } as any)

    await useAncillaryStore.getState().refreshServiceCatalogue('CKO123')

    expect(useAncillaryStore.getState().segments[0].operatingAirlineCode).toBe('AY')
    expect(useAncillaryStore.getState().flightDetailsMap.F1.operatingAirline).toBe('Finnair')
  })

  it('keeps the refresh flag set and records the error when refresh fails', async () => {
    useAncillaryStore.getState().markCatalogueStale()
    mockGetServicesCatalogue.mockRejectedValue(new Error('catalogue down'))

    await expect(useAncillaryStore.getState().refreshServiceCatalogue('CKO123')).rejects.toThrow('catalogue down')

    expect(useAncillaryStore.getState().needsCatalogueRefresh).toBe(true)
    expect(useAncillaryStore.getState().error).toBe('catalogue down')
    expect(useAncillaryStore.getState().isLoading).toBe(false)
  })

  it('clears the refresh flag on reset and on full initialization', async () => {
    useAncillaryStore.getState().markCatalogueStale()
    useAncillaryStore.getState().resetServiceCatalogue()
    expect(useAncillaryStore.getState().needsCatalogueRefresh).toBe(false)

    useAncillaryStore.getState().markCatalogueStale()
    mockGetServicesCatalogue.mockResolvedValue(buildServiceCatalogue() as any)

    await useAncillaryStore.getState().initializeServiceCatalogueOnCheckoutIdChange('CKO123')

    expect(useAncillaryStore.getState().needsCatalogueRefresh).toBe(false)
  })
})
