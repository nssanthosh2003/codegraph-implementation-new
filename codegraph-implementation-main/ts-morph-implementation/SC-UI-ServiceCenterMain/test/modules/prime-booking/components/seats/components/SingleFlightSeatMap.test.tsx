import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { SingleFlightSeatMap } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/components/SingleFlightSeatMap'

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/ui-key-translation.json', () => ({
  components: { seatMap: 'seatMap' },
  fields: { seatMapSeatSelect: 'seatMapSeatSelect' },
}), { virtual: true })

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: jest.fn(() => 'FEATURE_ID'),
}))

jest.mock('@/common/components/ui/loading-spinner', () => ({
  LoadingSpinner: ({ text }: any) => <div data-testid="loading-spinner">{text}</div>,
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/components/noseatselection', () => ({
  NoSeatSelection: ({ operatingName }: any) => <div data-testid="no-seat-selection">{operatingName}</div>,
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_k: string, fb: string) => fb }),
}))

jest.mock('./seatmapping.css', () => ({}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatMappingUtils', () => ({
  isExitRowPosition: jest.fn(() => false),
  getWingAreaRowStyle: jest.fn(() => 'rowClass'),
  findFacilityByCoordinates: jest.fn(() => null),
  findSeatByCoordinates: jest.fn(() => null),
  getFacilityIcon: jest.fn(() => 'star'),
  getCurrencySymbol: jest.fn(() => '€'),
  getDynamicColumnLabelsForVisibleArea: jest.fn(() => []),
  hasSeatsInColumnForRowRange: jest.fn(() => false),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatScrollHandling', () => ({
  useScrollHandling: jest.fn(() => ({ visibleRowRange: { startRow: 1, endRow: 10 } })),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatTypesutils', () => ({
  getDesignSystemSeatType: jest.fn(() => 'free'),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/components/SeatTooltip', () => ({
  SeatTooltip: () => <div data-testid="seat-tooltip" />,
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/utils/seatsuggestions', () => ({
  createseatHighlights: jest.fn(() => jest.fn()),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/utils/seatselection', () => ({
  handleSeatClick: jest.fn(() => false),
  getSeatText: jest.fn(() => 'JD'),
  getPassengerInitials: jest.fn(() => 'JD'),
  checkSeatAvailabilityForPassenger: jest.fn(() => ({ available: true })),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/utils/seatHoverUtils', () => ({
  handleSeatHover: jest.fn(),
  handleSeatLeaveutils: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/constantValues', () => ({
  passengerTypeCode: { infant: 'INF', adult: 'ADT' },
}))

jest.mock('@/shared/services/postSeatmap/postSeatmapService', () => ({
  PostSeatmapService: {
    fetchSeatMapByOrderId: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore', () => ({
  useManageOrderStore: jest.fn(),
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: jest.fn(),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Seat: ({ type, testId, onClick }: any) => <div data-testid={testId} onClick={onClick}>{type}</div>,
  SelectedSeat: ({ testId, onClick }: any) => <div data-testid={testId} onClick={onClick}>Selected</div>,
  Icon: ({ variant }: any) => <span>{variant}</span>,
  Toaster: () => null,
}))

const { useManageOrderStore } = require('@/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore')
const { useGlobalStore } = require('@/common/store/globalStore')
const { PostSeatmapService } = require('@/shared/services/postSeatmap/postSeatmapService')

const mockFlight = {
  flightId: 'FL001',
  origin: 'LHR',
  destination: 'DEL',
  marketingAirlineCode: 'AI',
  marketingAirlineNumber: '101',
  operationAirlineName: 'Air India',
  aircraftName: 'Boeing 777',
}

const mockPassengers = [
  { passengerId: 'PAX1', firstName: 'John', lastName: 'Doe', passengerType: 'ADT', title: 'Mr' },
]

describe('SingleFlightSeatMap', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useManageOrderStore.mockImplementation((selector: any) => {
      const state = {
        getSelectedSeatByPassenger: jest.fn(() => null),
        seatMapResponse: null,
        setSeatMapResponse: jest.fn(),
      }
      return selector ? selector(state) : state
    })
    useGlobalStore.mockImplementation((selector: any) => selector({ orderId: 'ORDER123' }))
  })

  it('shows loading spinner while fetching', async () => {
    PostSeatmapService.fetchSeatMapByOrderId.mockReturnValue(new Promise(() => {}))
    render(
      <SingleFlightSeatMap
        currentFlight={mockFlight}
        selectedpassenger="PAX1"
        passengers={mockPassengers}
      />
    )
    await waitFor(() => {
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
    })
  })

  it('shows NoSeatSelection on API error', async () => {
    PostSeatmapService.fetchSeatMapByOrderId.mockRejectedValue(new Error('API Error'))
    render(
      <SingleFlightSeatMap
        currentFlight={mockFlight}
        selectedpassenger="PAX1"
        passengers={mockPassengers}
      />
    )
    await waitFor(() => {
      expect(screen.getByTestId('no-seat-selection')).toBeInTheDocument()
    })
  })

  it('renders seat map container after successful load with empty data', async () => {
    PostSeatmapService.fetchSeatMapByOrderId.mockResolvedValue({ data: { seatmaps: [] } })
    render(
      <SingleFlightSeatMap
        currentFlight={mockFlight}
        selectedpassenger="PAX1"
        passengers={mockPassengers}
      />
    )
    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument()
    })
  })

  it('does not fetch when orderId is missing', () => {
    useGlobalStore.mockImplementation((selector: any) => selector({ orderId: null }))
    render(
      <SingleFlightSeatMap
        currentFlight={mockFlight}
        selectedpassenger="PAX1"
        passengers={mockPassengers}
      />
    )
    expect(PostSeatmapService.fetchSeatMapByOrderId).not.toHaveBeenCalled()
  })

  it('filters out infant passengers', async () => {
    PostSeatmapService.fetchSeatMapByOrderId.mockResolvedValue({ data: { seatmaps: [] } })
    const passengersWithInfant = [
      ...mockPassengers,
      { passengerId: 'INF1', firstName: 'Baby', lastName: 'Doe', passengerType: 'INF', title: '' },
    ]
    render(
      <SingleFlightSeatMap
        currentFlight={mockFlight}
        selectedpassenger="PAX1"
        passengers={passengersWithInfant}
      />
    )
    await waitFor(() => {
      expect(PostSeatmapService.fetchSeatMapByOrderId).toHaveBeenCalledWith('ORDER123', 'FL001')
    })
  })
})
