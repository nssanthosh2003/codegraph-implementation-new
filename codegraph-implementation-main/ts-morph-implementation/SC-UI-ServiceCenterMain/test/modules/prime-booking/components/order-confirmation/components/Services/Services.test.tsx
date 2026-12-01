import React from 'react'
import { render, screen } from '@testing-library/react'
import Services from '@/modules/prime-booking/components/order-confirmation/components/Services/Services'
import { mapRetrieveOrderToDisplayRows } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/retrieveOrderSummaryMapper'
import { mapOrderConfirmationToDisplayRows } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/orderConfirmationSummaryMapper'

const mockUseGlobalStore = jest.fn()
const mockAncillary = jest.fn()
const mockInitializeCatalogue = jest.fn()
const mockSetManageOrderFlightDetailsToLevelMap = jest.fn()
const mockSetStoredServices = jest.fn()
let mockAncillaryStoreState: any = {}

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: (selector: any) => mockUseGlobalStore(selector),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: any) => <div data-testid="icon" data-variant={variant} />,
  Toaster: ({ message }: any) => <div data-testid="toaster">{message}</div>,
}))

jest.mock('lucide-react', () => ({
  ChevronUp: () => <div data-testid="chevron-up" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/Ancillary', () => {
  return function MockAncillary(props: any) {
    mockAncillary(props)
    return <div data-testid="ancillary" />
  }
})

jest.mock('@/modules/prime-booking/components/ancillaries/components/LoadingScreen/ServicesLoading', () => ({
  ServicesLoading: () => <div data-testid="services-loading" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/SummaryList', () => ({
  __esModule: true,
  default: () => <div data-testid="summary-list" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/ServiceSummary', () => {
  return function MockServiceSummary() {
    return <div data-testid="service-summary" />
  }
})

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/retrieveOrderSummaryMapper', () => ({
  mapRetrieveOrderToDisplayRows: jest.fn(() => []),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/orderConfirmationSummaryMapper', () => ({
  mapOrderConfirmationToDisplayRows: jest.fn(() => []),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow', () => ({
  useIsManageOrderFlow: () => false,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: () => mockAncillaryStoreState,
}))

jest.mock('@/shared/services/postOrderService/orderMetaMapper', () => ({
  buildOrderMetadataFromRetrieveOrder: jest.fn(() => ({})),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/utils/orderConfirmationUtils', () => ({
  orderConfirmationUtils: {
    toProperCase: (value: string) =>
      String(value || '')
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase()),
    formatTitleDisplayWithDot: (title: string) => `${title}.`,
    getServicesForPassenger: jest.fn(() => ({ Meals: [{ serviceName: 'Meal Service', quantity: 1 }] })),
  },
}))

const baseOrder: any = {
  orderId: 'SC-12345',
  servicesTab: {
    services: [
      {
        id: 'service-1',
        serviceName: 'Meal Service',
        quantity: 1,
        categoryType: 'Meals',
        travelerId: 'PAX-001',
        flightIds: ['FL123'],
      },
    ],
  },
  overviewTab: {
    connections: [
      {
        originCode: 'NYC',
        destinationCode: 'LAX',
        flightTab: [
          {
            flight: { id: 'FL123' },
            departureLocationName: 'NEW YORK',
            arrivalLocationName: 'LOS ANGELES',
            seat: [],
          },
        ],
      },
    ],
  },
  passenger: {
    'PAX-001': { id: 'PAX-001', title: 'Mr', firstName: 'John', lastName: 'Doe', type: 'ADT' },
  },
}

describe('Services', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockAncillaryStoreState = {
      serviceCatalogue: { serviceTypes: [], serviceTypeLevelMap: {}, serviceInventory: [] },
      isLoading: false,
      error: '',
      initializeManageOrderServiceCatalogue: mockInitializeCatalogue,
      setManageOrderFlightDetailsToLevelMap: mockSetManageOrderFlightDetailsToLevelMap,
      setStoredServices: mockSetStoredServices,
    }
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({
        retrieveOrderDetails: {
          response: { id: 'OID-1', passengers: [{ identityDetails: { lastName: 'Doe' } }] },
        },
        orderConfirmationSeatSelection: { serviceMode: null, selectedPassengerId: null, flightId: null, boundIndex: null },
        selectedServices: [],
      })
    )
  })

  it('renders summary list for null order', () => {
    render(<Services orderConfirmation={null as any} />)
    expect(screen.getByTestId('summary-list')).toBeInTheDocument()
  })

  it('renders summary list for create-order flow', () => {
    render(<Services orderConfirmation={baseOrder} />)
    expect(screen.getByTestId('summary-list')).toBeInTheDocument()
  })

  it('prefers retrieve-order mapper when retrieveOrderDetails exists', () => {
    render(<Services orderConfirmation={baseOrder} />)
    expect(mapRetrieveOrderToDisplayRows).toHaveBeenCalled()
    expect(mapOrderConfirmationToDisplayRows).not.toHaveBeenCalled()
  })

  it('excludes infants from wrapped retrieve-order passenger options in manage order', () => {
    render(
      <Services
        orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }}
        isManageOrderFlow
        retrieveOrderDetails={{
          response: {
            id: 'OID-1',
            passengers: [
              { id: 'INF-1', passengerTypeCode: 'INF', identityDetails: { title: 'MSTR', firstName: 'Infant', lastName: 'Doe' } },
              { id: 'ADT-1', passengerTypeCode: 'ADT', identityDetails: { title: 'MR', firstName: 'John', lastName: 'Doe' } },
              { id: 'INS-1', passengerTypeCode: 'INS', identityDetails: { title: 'MSTR', firstName: 'Seat Infant', lastName: 'Doe' } },
            ],
            dataList: { flights: {} },
            connections: [],
          },
        } as any}
      />,
    )

    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({
        initialPassengerOptions: [
          expect.objectContaining({ id: 'ADT-1', type: 'ADT' }),
          expect.objectContaining({ id: 'INS-1', type: 'INS' }),
        ],
      }),
    )
  })

  it('excludes infants when manage order falls back to order-confirmation passengers', () => {
    render(
      <Services
        orderConfirmation={{
          ...baseOrder,
          servicesTab: { services: [] },
          passenger: {
            'INF-1': { id: 'INF-1', firstName: 'Infant', lastName: 'Doe', type: 'INF' },
            'ADT-1': { id: 'ADT-1', firstName: 'John', lastName: 'Doe', type: 'ADT' },
          },
        }}
        isManageOrderFlow
        retrieveOrderDetails={{ response: { id: 'OID-1', passengers: [], dataList: { flights: {} }, connections: [] } } as any}
      />,
    )

    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({
        initialPassengerOptions: [expect.objectContaining({ id: 'ADT-1', type: 'ADT' })],
      }),
    )
  })

  it('produces empty passenger list when all retrieve-order passengers are INF', () => {
    render(
      <Services
        orderConfirmation={{ ...baseOrder, servicesTab: { services: [] }, passenger: {} }}
        isManageOrderFlow
        retrieveOrderDetails={{
          response: {
            id: 'OID-1',
            passengers: [
              { id: 'INF-1', passengerTypeCode: 'INF', identityDetails: { title: 'MSTR', firstName: 'Baby', lastName: 'Doe' } },
              { id: 'INF-2', passengerTypeCode: 'INF', identityDetails: { title: 'MSTR', firstName: 'Baby2', lastName: 'Doe' } },
            ],
            dataList: { flights: {} },
            connections: [],
          },
        } as any}
      />,
    )

    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({ initialPassengerOptions: [] }),
    )
  })

  it('produces empty passenger list when all order-confirmation passengers are INF', () => {
    render(
      <Services
        orderConfirmation={{
          ...baseOrder,
          servicesTab: { services: [] },
          passenger: {
            'INF-1': { id: 'INF-1', firstName: 'Baby', lastName: 'Doe', type: 'INF' },
            'INF-2': { id: 'INF-2', firstName: 'Baby2', lastName: 'Doe', type: 'INF' },
          },
        }}
        isManageOrderFlow
        retrieveOrderDetails={{ response: { id: 'OID-1', passengers: [], dataList: { flights: {} }, connections: [] } } as any}
      />,
    )

    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({ initialPassengerOptions: [] }),
    )
  })

  it('assigns typeIndex sequentially after filtering INF from retrieve-order passengers', () => {
    render(
      <Services
        orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }}
        isManageOrderFlow
        retrieveOrderDetails={{
          response: {
            id: 'OID-1',
            passengers: [
              { id: 'INF-1', passengerTypeCode: 'INF', identityDetails: { title: 'MSTR', firstName: 'Baby', lastName: 'Doe' } },
              { id: 'ADT-1', passengerTypeCode: 'ADT', identityDetails: { title: 'MR', firstName: 'John', lastName: 'Doe' } },
              { id: 'ADT-2', passengerTypeCode: 'ADT', identityDetails: { title: 'MRS', firstName: 'Jane', lastName: 'Doe' } },
            ],
            dataList: { flights: {} },
            connections: [],
          },
        } as any}
      />,
    )

    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({
        initialPassengerOptions: [
          expect.objectContaining({ id: 'ADT-1', typeIndex: 1 }),
          expect.objectContaining({ id: 'ADT-2', typeIndex: 2 }),
        ],
      }),
    )
  })

  it('preserves typeIndex from order-confirmation passenger data when available', () => {
    render(
      <Services
        orderConfirmation={{
          ...baseOrder,
          servicesTab: { services: [] },
          passenger: {
            'INF-1': { id: 'INF-1', firstName: 'Baby', lastName: 'Doe', type: 'INF', typeIndex: 1 },
            'ADT-1': { id: 'ADT-1', firstName: 'John', lastName: 'Doe', type: 'ADT', typeIndex: 3 },
          },
        }}
        isManageOrderFlow
        retrieveOrderDetails={{ response: { id: 'OID-1', passengers: [], dataList: { flights: {} }, connections: [] } } as any}
      />,
    )

    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({
        initialPassengerOptions: [
          expect.objectContaining({ id: 'ADT-1', typeIndex: 3 }),
        ],
      }),
    )
  })

  it('does not include INF passenger in selectedPassengers even when selectedPassengerId points to one', () => {
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({
        retrieveOrderDetails: { response: { id: 'OID-1', passengers: [{ identityDetails: { lastName: 'Doe' } }] } },
        orderConfirmationSeatSelection: { serviceMode: null, selectedPassengerId: 'INF-1', flightId: null, boundIndex: null },
        selectedServices: [],
      })
    )

    render(
      <Services
        orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }}
        isManageOrderFlow
        retrieveOrderDetails={{
          response: {
            id: 'OID-1',
            passengers: [
              { id: 'INF-1', passengerTypeCode: 'INF', identityDetails: { title: 'MSTR', firstName: 'Baby', lastName: 'Doe' } },
              { id: 'ADT-1', passengerTypeCode: 'ADT', identityDetails: { title: 'MR', firstName: 'John', lastName: 'Doe' } },
            ],
            dataList: { flights: {} },
            connections: [],
          },
        } as any}
      />,
    )

    const lastCall = mockAncillary.mock.calls[mockAncillary.mock.calls.length - 1][0]
    const allPassengerIds = lastCall.initialPassengerOptions.map((p: any) => p.id)
    expect(allPassengerIds).not.toContain('INF-1')
  })

  it('shows toaster when catalogueError is set in manage order flow', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      error: 'Catalogue failed',
    }
    render(<Services orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }} isManageOrderFlow />)
    expect(screen.getByTestId('toaster')).toBeInTheDocument()
  })

  it('renders manage order container with Ancillary when no pre-selectable services', () => {
    render(
      <Services
        orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }}
        isManageOrderFlow
        retrieveOrderDetails={{ response: { id: 'OID-1', passengers: [], dataList: { flights: {} }, connections: [] } } as any}
      />,
    )
    expect(screen.getByTestId('ancillary')).toBeInTheDocument()
  })

  it('shows loading screen in manage order when catalogue is loading and there are pre-selectable services', () => {
    mockAncillaryStoreState = { ...mockAncillaryStoreState, isLoading: true }
    render(
      <Services
        orderConfirmation={baseOrder}
        isManageOrderFlow
        retrieveOrderDetails={{ response: { id: 'OID-1', passengers: [], dataList: { flights: {} }, connections: [] } } as any}
      />,
    )
    expect(screen.getByTestId('services-loading')).toBeInTheDocument()
  })

  it('calls initializeManageOrderServiceCatalogue with orderId in manage order flow', () => {
    render(
      <Services
        orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }}
        isManageOrderFlow
        retrieveOrderDetails={{ response: { id: 'OID-1', passengers: [{ identityDetails: { lastName: 'Smith' } }] }, connections: [], dataList: { flights: {} } } as any}
      />,
    )
    expect(mockInitializeCatalogue).toHaveBeenCalledWith('SC-12345', 'Smith', expect.anything())
  })

  it('calls setManageOrderFlightDetailsToLevelMap when catalogue is loaded with connections', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Meal'],
        serviceTypeLevelMap: { Meal: 'Segment' },
        serviceInventory: [],
      },
    }
    render(
      <Services
        orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }}
        isManageOrderFlow
        retrieveOrderDetails={{
          connections: [{ flights: [{ id: 'FL1' }] }],
          dataList: { flights: { FL1: { departure: { locationCode: 'NYC' }, arrival: { locationCode: 'LAX' }, marketingAirlineCode: 'AA' } } },
          response: { id: 'OID-1', passengers: [], dataList: { flights: {} } },
        } as any}
      />,
    )
    expect(mockSetManageOrderFlightDetailsToLevelMap).toHaveBeenCalled()
  })

  it('resolves serviceType to Meal when serviceMode is meals', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Meal', 'Baggage'],
        serviceTypeLevelMap: { Meal: 'Segment', Baggage: 'Bound' },
        serviceInventory: [],
      },
    }
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({
        retrieveOrderDetails: { response: { id: 'OID-1', passengers: [] } },
        orderConfirmationSeatSelection: { serviceMode: 'meals', selectedPassengerId: null, flightId: null, boundIndex: null },
        selectedServices: [],
      })
    )
    render(<Services orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }} isManageOrderFlow />)
    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({ initialFilters: expect.objectContaining({ serviceType: 'Meal' }) }),
    )
  })

  it('resolves serviceType to Baggage when serviceMode is baggage', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Meal', 'Baggage'],
        serviceTypeLevelMap: { Meal: 'Segment', Baggage: 'Bound' },
        serviceInventory: [],
      },
    }
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({
        retrieveOrderDetails: { response: { id: 'OID-1', passengers: [] } },
        orderConfirmationSeatSelection: { serviceMode: 'baggage', selectedPassengerId: null, flightId: null, boundIndex: null },
        selectedServices: [],
      })
    )
    render(<Services orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }} isManageOrderFlow />)
    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({ initialFilters: expect.objectContaining({ serviceType: 'Baggage' }) }),
    )
  })

  it('resolves serviceType to extras (non-meal/baggage) when serviceMode is extras', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Meal', 'Baggage', 'WiFi'],
        serviceTypeLevelMap: { Meal: 'Segment', Baggage: 'Bound', WiFi: 'Segment' },
        serviceInventory: [],
      },
    }
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({
        retrieveOrderDetails: { response: { id: 'OID-1', passengers: [] } },
        orderConfirmationSeatSelection: { serviceMode: 'extras', selectedPassengerId: null, flightId: null, boundIndex: null },
        selectedServices: [],
      })
    )
    render(<Services orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }} isManageOrderFlow />)
    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({ initialFilters: expect.objectContaining({ serviceType: 'WiFi' }) }),
    )
  })

  it('clears autoSelectedServiceMode when serviceMode is explicitly set', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Meal'],
        serviceTypeLevelMap: { Meal: 'Segment' },
        serviceInventory: [],
      },
    }
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({
        retrieveOrderDetails: { response: { id: 'OID-1', passengers: [] } },
        orderConfirmationSeatSelection: { serviceMode: 'meals', selectedPassengerId: null, flightId: null, boundIndex: null },
        selectedServices: [],
      })
    )
    render(<Services orderConfirmation={baseOrder} isManageOrderFlow />)
    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({ initialFilters: expect.objectContaining({ serviceType: 'Meal' }) }),
    )
  })

  it('auto-selects meal service type when no serviceMode and services contain Meal category', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Meal', 'Baggage'],
        serviceTypeLevelMap: { Meal: 'Segment', Baggage: 'Bound' },
        serviceInventory: [],
      },
    }
    render(
      <Services
        orderConfirmation={{
          ...baseOrder,
          servicesTab: { services: [{ categoryType: 'Meal', travelerId: 'PAX-001', flightIds: ['FL123'], code: 'MEAL1' }] },
        }}
        isManageOrderFlow
        retrieveOrderDetails={{ response: { id: 'OID-1', passengers: [], dataList: { flights: {} }, connections: [] } } as any}
      />,
    )
    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({ initialFilters: expect.objectContaining({ serviceType: 'Meal' }) }),
    )
  })

  it('auto-selects first non-meal/baggage service type when no meal or baggage in services', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Meal', 'Baggage', 'WiFi'],
        serviceTypeLevelMap: { Meal: 'Segment', Baggage: 'Bound', WiFi: 'Segment' },
        serviceInventory: [],
      },
    }
    render(
      <Services
        orderConfirmation={{
          ...baseOrder,
          servicesTab: { services: [{ categoryType: 'WiFi', travelerId: 'PAX-001', flightIds: ['FL123'], code: 'WIFI1' }] },
        }}
        isManageOrderFlow
        retrieveOrderDetails={{ response: { id: 'OID-1', passengers: [], dataList: { flights: {} }, connections: [] } } as any}
      />,
    )
    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({ initialFilters: expect.objectContaining({ serviceType: 'WiFi' }) }),
    )
  })

  it('pre-populates storedServices for manage order with segment-level catalogue match', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Meal'],
        serviceTypeLevelMap: { Meal: 'Segment' },
        serviceInventory: [
          { id: 'CAT-1', code: 'MEAL1', passengerId: 'PAX-001', flightId: 'FL123', type: 'Meal', boundIndex: 0, quantity: 1 },
        ],
      },
    }
    render(
      <Services
        orderConfirmation={{
          ...baseOrder,
          servicesTab: { services: [{ categoryType: 'Meal', travelerId: 'PAX-001', flightIds: ['FL123'], code: 'MEAL1', count: 2 }] },
        }}
        isManageOrderFlow
        retrieveOrderDetails={{ response: { id: 'OID-1', passengers: [], dataList: { flights: {} }, connections: [] } } as any}
      />,
    )
    expect(mockSetStoredServices).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ code: 'MEAL1', quantity: 2 })]),
    )
  })

  it('pre-populates storedServices for manage order with bound-level catalogue match', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Baggage'],
        serviceTypeLevelMap: { Baggage: 'Bound' },
        serviceInventory: [
          { id: 'CAT-2', code: 'BAG1', passengerId: 'PAX-001', flightId: '*', type: 'Baggage', boundIndex: 0, quantity: 1 },
        ],
      },
    }
    render(
      <Services
        orderConfirmation={{
          ...baseOrder,
          servicesTab: { services: [{ categoryType: 'Baggage', travelerId: 'PAX-001', flightIds: ['FL123'], code: 'BAG1', count: 1 }] },
        }}
        isManageOrderFlow
        retrieveOrderDetails={{
          connections: [{ flights: [{ id: 'FL123' }] }],
          dataList: { flights: { FL123: { departure: { locationCode: 'NYC' }, arrival: { locationCode: 'LAX' }, marketingAirlineCode: 'AA' } } },
          response: { id: 'OID-1', passengers: [], dataList: { flights: {} } },
        } as any}
      />,
    )
    expect(mockSetStoredServices).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ code: 'BAG1' })]),
    )
  })

  it('pre-populates storedServices in create-order flow for segment-level service', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Meal'],
        serviceTypeLevelMap: { Meal: 'Segment' },
        serviceInventory: [],
      },
    }
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({
        retrieveOrderDetails: null,
        orderConfirmationSeatSelection: { serviceMode: 'meals', selectedPassengerId: 'PAX-001', flightId: 'FL123', boundIndex: 0 },
        selectedServices: [
          { id: 'S1', passengerId: 'PAX-001', flightId: 'FL123', type: 'Meal', boundIndex: 0, code: 'MEAL1', quantity: 1 },
        ],
      })
    )
    render(<Services orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }} />)
    expect(mockSetStoredServices).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ passengerId: 'PAX-001', flightId: 'FL123' })]),
    )
  })

  it('pre-populates storedServices in create-order flow for bound-level service', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Baggage'],
        serviceTypeLevelMap: { Baggage: 'Bound' },
        serviceInventory: [],
      },
    }
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({
        retrieveOrderDetails: null,
        orderConfirmationSeatSelection: { serviceMode: 'baggage', selectedPassengerId: 'PAX-001', flightId: 'FL123', boundIndex: 0 },
        selectedServices: [
          { id: 'S2', passengerId: 'PAX-001', flightId: '*', type: 'Baggage', boundIndex: 0, code: 'BAG1', quantity: 1 },
        ],
      })
    )
    render(<Services orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }} />)
    expect(mockSetStoredServices).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ boundIndex: 0 })]),
    )
  })

  it('uses mapOrderConfirmationToDisplayRows when no retrieveOrderDetails', () => {
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({
        retrieveOrderDetails: null,
        orderConfirmationSeatSelection: { serviceMode: null, selectedPassengerId: null, flightId: null, boundIndex: null },
        selectedServices: [],
      })
    )
    render(<Services orderConfirmation={baseOrder} />)
    expect(mapOrderConfirmationToDisplayRows).toHaveBeenCalled()
  })

  it('filters summaryRows by flightId when flightId prop is provided', () => {
    const mockRows = [
      { flightId: 'FL123', label: 'row1' },
      { flightId: 'FL999', label: 'row2' },
    ]
    ;(mapRetrieveOrderToDisplayRows as jest.Mock).mockReturnValue(mockRows)
    render(<Services orderConfirmation={baseOrder} flightId="FL123" />)
    expect(screen.getByTestId('summary-list')).toBeInTheDocument()
  })

  it('passes Bound-level flightDetails with flightId=* in manage order flow', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Baggage'],
        serviceTypeLevelMap: { Baggage: 'Bound' },
        serviceInventory: [],
      },
    }
    mockUseGlobalStore.mockImplementation((selector: any) =>
      selector({
        retrieveOrderDetails: { response: { id: 'OID-1', passengers: [] } },
        orderConfirmationSeatSelection: { serviceMode: 'baggage', selectedPassengerId: null, flightId: 'FL123', boundIndex: 0 },
        selectedServices: [],
      })
    )
    render(
      <Services
        orderConfirmation={{ ...baseOrder, servicesTab: { services: [] } }}
        isManageOrderFlow
        retrieveOrderDetails={{
          connections: [{ flights: [{ id: 'FL123' }] }],
          dataList: { flights: { FL123: { departure: { locationCode: 'NYC' }, arrival: { locationCode: 'LAX' }, marketingAirlineCode: 'AA' } } },
          response: { id: 'OID-1', passengers: [], dataList: { flights: {} } },
        } as any}
      />,
    )
    expect(mockAncillary).toHaveBeenLastCalledWith(
      expect.objectContaining({
        initialFilters: expect.objectContaining({
          flightDetails: expect.arrayContaining([expect.objectContaining({ flightId: '*' })]),
        }),
      }),
    )
  })

  it('builds manageOrderFlightDetailsToLevelMap from orderConfirmation connections when no retrieveConnections', () => {
    mockAncillaryStoreState = {
      ...mockAncillaryStoreState,
      serviceCatalogue: {
        serviceTypes: ['Meal'],
        serviceTypeLevelMap: { Meal: 'Segment' },
        serviceInventory: [],
      },
    }
    render(
      <Services
        orderConfirmation={baseOrder}
        isManageOrderFlow
        retrieveOrderDetails={{ response: { id: 'OID-1', passengers: [], dataList: { flights: {} } }, connections: [], dataList: { flights: {} } } as any}
      />,
    )
    expect(mockSetManageOrderFlightDetailsToLevelMap).toHaveBeenCalledWith(
      expect.objectContaining({
        Segment: expect.arrayContaining([expect.objectContaining({ flightId: 'FL123' })]),
      }),
    )
  })
})

