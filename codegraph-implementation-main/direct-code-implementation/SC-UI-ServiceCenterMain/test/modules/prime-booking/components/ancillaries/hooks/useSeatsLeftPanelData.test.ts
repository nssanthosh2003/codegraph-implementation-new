import { renderHook } from '@testing-library/react'
import { useSeatsLeftPanelData } from '@/modules/prime-booking/components/ancillaries/hooks/useSeatsLeftPanelData'
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'
import { buildSeatsLeftPanelModel } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/buildSeatsLeftPanelModel'

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/buildSeatsLeftPanelModel', () => ({
  buildSeatsLeftPanelModel: jest.fn(),
}))

const mockSeatMappingStore = UseSeatMappingStore as jest.MockedFunction<typeof UseSeatMappingStore>
const mockBuildSeatsLeftPanelModel = buildSeatsLeftPanelModel as jest.MockedFunction<typeof buildSeatsLeftPanelModel>

describe('useSeatsLeftPanelData', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockSeatMappingStore.mockReturnValue({
      SeatMappingData: { data: { cabins: [] } },
      SelectedSeats: {},
      getSelectedSeatsByFlight: jest.fn(() => ({ P1: { seatNumber: '12A' } })),
    } as any)
    mockBuildSeatsLeftPanelModel.mockReturnValue({ rows: ['row-1'] } as any)
  })

  it('returns undefined when there is no selected flight id', () => {
    const { result } = renderHook(() =>
      useSeatsLeftPanelData({
        flightDetails: {} as any,
        passengers: [] as any,
        cartPassengers: [] as any,
      }),
    )

    expect(result.current).toBeUndefined()
  })

  it('returns undefined for the bound wildcard flight id', () => {
    const { result } = renderHook(() =>
      useSeatsLeftPanelData({
        flightDetails: { flightId: '*', label: 'All Segments' } as any,
        passengers: [] as any,
        cartPassengers: [] as any,
      }),
    )

    expect(result.current).toBeUndefined()
  })

  it('returns undefined when there are no selected seats for the chosen flight', () => {
    mockSeatMappingStore.mockReturnValue({
      SeatMappingData: { data: { cabins: [] } },
      SelectedSeats: {},
      getSelectedSeatsByFlight: jest.fn(() => ({})),
    } as any)

    const { result } = renderHook(() =>
      useSeatsLeftPanelData({
        flightDetails: { flightId: 'F1', label: 'NYC-LAX' } as any,
        passengers: [] as any,
        cartPassengers: [] as any,
      }),
    )

    expect(result.current).toBeUndefined()
  })

  it('builds the left panel model when a flight and selected seats exist', () => {
    const passengers = [{ id: 'P1' }]
    const cartPassengers = [{ travelerId: 'P1' }]

    const { result } = renderHook(() =>
      useSeatsLeftPanelData({
        flightDetails: { flightId: 'F1', label: 'NYC-LAX' } as any,
        passengers: passengers as any,
        cartPassengers: cartPassengers as any,
      }),
    )

    expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledWith({
      routeLabel: 'NYC-LAX',
      flightId: 'F1',
      selectedSeatsByPassenger: { P1: { seatNumber: '12A' } },
      passengers,
      seatMapData: { cabins: [] },
      cartPassengers,
    })
    expect(result.current).toEqual({ rows: ['row-1'] })
  })
})