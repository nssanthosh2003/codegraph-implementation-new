describe('ancillary.store subscriptions bootstrap', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  function setup() {
    const subscribers: Array<(value: any) => void> = [];

    const globalState = {
      activeStep: 'seats',
      checkoutId: 'CKO123',
      passengers: [{ id: 'P1' }],
      flightData: [{ flightSegments: [{ flightId: 'F1', departure: 'NYC', arrival: 'LAX' }] }],
      retrieveOrderDetails: null,
      setUiLocked: jest.fn(),
      setSelectedServices: jest.fn(),
      setCartServiceData: jest.fn(),
    } as any;

    const mockGetServicesCatalogue = jest.fn().mockResolvedValue({
      serviceInventory: [],
      serviceTypes: ['Seats'],
      serviceCategories: [],
      serviceAvailabilityMap: {},
      currencyDetails: { code: 'USD', name: 'US Dollar', decimalPlaces: 2 },
      serviceTypeLevelMap: { Seats: 'Segment' },
      serviceTypeCategoryMap: { Seats: ['Seat'] },
      flightAirlineMap: {},
    });

    jest.doMock('@/common/store/store/globalStore', () => ({
      useGlobalStore: {
        getState: jest.fn(() => globalState),
        subscribe: jest.fn((selector: (state: any) => any, listener: (value: any) => void) => {
          subscribers.push(listener);
          return () => {};
        }),
      },
      BookingStep: {
        Seats: 'seats',
      },
    }));

    jest.doMock('@/modules/prime-booking/components/ancillaries/service/ancillary.get.service', () => ({
      getServicesCatalogue: mockGetServicesCatalogue,
      getServicesCatalogueByOrderId: jest.fn(),
    }));

    jest.doMock('@/modules/prime-booking/components/ancillaries/service/ancillary.remove.service', () => ({
      removeServicesCatalogue: jest.fn().mockResolvedValue(undefined),
    }));

    jest.doMock('@/modules/prime-booking/components/ancillaries/utils/dtoMapper', () => ({
      mapPassengerDTO: jest.fn((passengers) => passengers),
      mapSegmentDTO: jest.fn(() => ({
        boundSegments: [{ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }],
        flightDetailsToLevelMap: { Segment: [{ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }] },
        flightDetailsMap: { F1: { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX', operatingAirline: '', operatingAirlineCode: '' } },
      })),
    }));

    let storeModule: any;
    jest.isolateModules(() => {
      storeModule = require('@/modules/prime-booking/components/ancillaries/store/ancillary.store');
    });

    jest.runOnlyPendingTimers();

    return {
      storeModule,
      subscribers,
      globalState,
      mockGetServicesCatalogue,
    };
  }

  it('registers three subscriptions on bootstrap', () => {
    const { subscribers } = setup();

    expect(subscribers).toHaveLength(3);
  });

  it('checkoutId subscription triggers reset and initialize when ids differ and store already initialized', async () => {
    const { storeModule, subscribers } = setup();
    const { useAncillaryStore } = storeModule;

    const resetServiceCatalogue = jest.fn();
    const initializeServiceCatalogueOnCheckoutIdChange = jest.fn().mockResolvedValue(undefined);

    useAncillaryStore.setState({
      hasInitialized: true,
      checkoutId: 'OLD-ID',
      isLoading: false,
      suppressAutoInitialization: false,
      resetServiceCatalogue,
      initializeServiceCatalogueOnCheckoutIdChange,
    });

    await subscribers[0]('NEW-ID');

    expect(resetServiceCatalogue).toHaveBeenCalledTimes(1);
    expect(initializeServiceCatalogueOnCheckoutIdChange).toHaveBeenCalledWith('NEW-ID');
  });

  it('checkoutId subscription does nothing for guard conditions', async () => {
    const { storeModule, subscribers, globalState } = setup();
    const { useAncillaryStore } = storeModule;

    const initializeServiceCatalogueOnCheckoutIdChange = jest.fn().mockResolvedValue(undefined);

    useAncillaryStore.setState({
      hasInitialized: false,
      checkoutId: 'CKO123',
      isLoading: false,
      suppressAutoInitialization: false,
      initializeServiceCatalogueOnCheckoutIdChange,
    });

    globalState.activeStep = 'review';
    await subscribers[0]('NEW-ID');

    globalState.activeStep = 'seats';
    await subscribers[0]('');

    useAncillaryStore.setState({ suppressAutoInitialization: true });
    await subscribers[0]('NEW-ID');

    useAncillaryStore.setState({ suppressAutoInitialization: false, isLoading: true });
    await subscribers[0]('NEW-ID');

    useAncillaryStore.setState({ isLoading: false, checkoutId: 'NEW-ID' });
    await subscribers[0](' NEW-ID ');

    expect(initializeServiceCatalogueOnCheckoutIdChange).not.toHaveBeenCalled();
  });

  it('passengers subscription triggers initialize only when all guards pass', async () => {
    const { storeModule, subscribers, globalState } = setup();
    const { useAncillaryStore } = storeModule;

    const initializeServiceCatalogueOnCheckoutIdChange = jest.fn().mockResolvedValue(undefined);

    useAncillaryStore.setState({
      checkoutId: 'OLD-ID',
      isLoading: false,
      suppressAutoInitialization: false,
      initializeServiceCatalogueOnCheckoutIdChange,
    });

    globalState.activeStep = 'seats';
    globalState.checkoutId = 'CKO999';

    await subscribers[1]([{ id: 'P1' }]);

    expect(initializeServiceCatalogueOnCheckoutIdChange).toHaveBeenCalledWith('CKO999');

    initializeServiceCatalogueOnCheckoutIdChange.mockClear();
    globalState.activeStep = 'payment';
    await subscribers[1]([{ id: 'P1' }]);

    globalState.activeStep = 'seats';
    await subscribers[1]([]);

    globalState.checkoutId = '';
    await subscribers[1]([{ id: 'P1' }]);

    expect(initializeServiceCatalogueOnCheckoutIdChange).not.toHaveBeenCalled();
  });

  it('activeStep subscription triggers initialize on seats and resets when initialized', async () => {
    const { storeModule, subscribers, globalState } = setup();
    const { useAncillaryStore } = storeModule;

    const resetServiceCatalogue = jest.fn();
    const initializeServiceCatalogueOnCheckoutIdChange = jest.fn().mockResolvedValue(undefined);

    useAncillaryStore.setState({
      hasInitialized: true,
      checkoutId: 'OLD-ID',
      isLoading: false,
      suppressAutoInitialization: false,
      resetServiceCatalogue,
      initializeServiceCatalogueOnCheckoutIdChange,
    });

    globalState.checkoutId = 'CKO777';

    await subscribers[2]('seats');

    expect(resetServiceCatalogue).toHaveBeenCalledTimes(1);
    expect(initializeServiceCatalogueOnCheckoutIdChange).toHaveBeenCalledWith('CKO777');
  });

  it('activeStep subscription ignores non-seats and same checkout id', async () => {
    const { storeModule, subscribers, globalState } = setup();
    const { useAncillaryStore } = storeModule;

    const initializeServiceCatalogueOnCheckoutIdChange = jest.fn().mockResolvedValue(undefined);

    useAncillaryStore.setState({
      checkoutId: 'CKO123',
      isLoading: false,
      suppressAutoInitialization: false,
      initializeServiceCatalogueOnCheckoutIdChange,
    });

    await subscribers[2]('payment');

    globalState.checkoutId = ' CKO123 ';
    await subscribers[2]('seats');

    expect(initializeServiceCatalogueOnCheckoutIdChange).not.toHaveBeenCalled();
  });
});
