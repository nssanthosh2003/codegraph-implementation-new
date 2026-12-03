import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { SeatMaps } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/AncillarySeats'
import { handleSeatClick } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleSeatSelection'
import { SeatMapService } from '@/shared/services/seatMap/seatMapService'
import { PostSeatmapService } from '@/shared/services/postSeatmap'

const mockHandleAddSeat = jest.fn()
const mockHandleUpdateSeat = jest.fn()
const mockRemoveSelectedSeatByFlight = jest.fn()
const mockSetSeatMapData = jest.fn()
const mockSetError = jest.fn()
const mockSetUiLocked = jest.fn()
const mockAppendConfirmedSeat = jest.fn()

let mockSeatStore: any
let globalState: any

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/common/components/ui/loading-spinner', () => ({
  LoadingSpinner: ({ text }: any) => <div data-testid="loading-spinner">{text}</div>,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/noseatselection', () => ({
  NoSeatSelection: ({ operatingName }: any) => <div data-testid="no-seat-selection">{operatingName}</div>,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/legend', () => ({
  Legend: () => <div data-testid="legend" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/SeatTooltip', () => ({
  SeatTooltip: () => <div data-testid="seat-tooltip" />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/SeatsLeftPanel/SeatsLeftPanel', () => ({
  SeatsLeftPanel: () => <div data-testid="seats-left-panel" />,
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'feature-id',
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_k: string, fallback: string) => fallback }),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: () => ({ flightDataLabelMapping: [] }),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useSeatsLeftPanelData', () => ({
  useSeatsLeftPanelData: () => undefined,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: jest.fn(() => mockSeatStore),
}))

jest.mock('@/common/store/store/globalStore', () => {
  const fn: any = jest.fn((selector: any) => (typeof selector === 'function' ? selector(globalState) : globalState))
  fn.getState = jest.fn(() => globalState)
  return {
    useGlobalStore: fn,
    usePassengers: jest.fn(() => globalState.passengers),
    useSetUiLocked: jest.fn(() => mockSetUiLocked),
    useUiLocked: jest.fn(() => globalState.uiLocked),
  }
})

jest.mock('@/shared/services/seatMap/seatMapService', () => ({
  SeatMapService: {
    fetchSeatMap: jest.fn(() => Promise.resolve({ data: { seatmaps: [] } })),
  },
}))

jest.mock('@/shared/services/postSeatmap', () => ({
  PostSeatmapService: {
    fetchSeatMapByOrderId: jest.fn(() => Promise.resolve({ data: { seatmaps: [] } })),
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatMappingUtils', () => ({
  isExitRowPosition: () => false,
  getWingAreaRowStyle: ({ baseRowClass }: any) => baseRowClass,
  getColumnLabelForPosition: () => 'A',
  findFacilityByCoordinates: () => undefined,
  findSeatByCoordinates: (seats: any[], x: number, y: number) => seats?.find((s: any) => s.coordinates.x === x && s.coordinates.y === y),
  getFacilityIcon: () => 'star',
  getCurrencySymbol: () => '$',
  transformSeatData: (s: any[]) => s,
  getDynamicColumnLabelsForVisibleArea: () => ['A'],
  hasSeatsInColumnForRowRange: () => true,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatScrollHandling', () => ({
  useScrollHandling: () => ({ currentVisibleRow: 1, visibleRowRange: { startRow: 1, endRow: 1 } }),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTypesutils', () => ({
  getDesignSystemSeatType: () => 'paid',
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatSuggesstion', () => ({
  createseatHighlights: () => jest.fn(),
  getNextPax: () => null,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatHoverUtils', () => ({
  handleSeatHover: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleSeatSelection', () => ({
  handleSeatClick: jest.fn(() => true),
  getSeatText: jest.fn(() => 'JD'),
  getPassengerInitials: jest.fn(() => 'JD'),
  checkSeatAvailabilityForPassenger: jest.fn(() => ({ available: true })),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleAddseatUtils', () => ({
  HandleAddSeat: (...args: any[]) => mockHandleAddSeat(...args),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleUpdateSeatUtils', () => ({
  HandleUpdateSeat: (...args: any[]) => mockHandleUpdateSeat(...args),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Seat: ({ onClick, testId }: any) => (
    <button data-testid={testId || 'seat'} onClick={onClick}>Seat</button>
  ),
  SelectedSeat: ({ onClick, testId, seatText }: any) => (
    <button data-testid={testId || 'selected-seat'} onClick={onClick}>{seatText || 'Selected'}</button>
  ),
  Icon: ({ variant }: any) => <span data-testid={`icon-${variant}`} />,
  Button: ({ children, testId, onClick, disabled }: any) => (
    <button data-testid={testId} onClick={onClick} disabled={disabled}>{children}</button>
  ),
  Toaster: ({ showToaster, content }: any) => (showToaster ? <div data-testid="toaster">{content}</div> : null),
}))

const buildProps = (overrides: any = {}) => ({
  selectedFlight: { flightId: 'F1', origin: 'AAA', destination: 'BBB', operatingAirline: 'XY' },
  flight: [{ flightId: 'F1', origin: 'AAA', destination: 'BBB', operatingAirline: 'XY' }],
  passenger: [{ id: 'P1', type: 'ADT', firstName: 'John', lastName: 'Doe' }],
  completePassengers: [{ id: 'P1', type: 'ADT', firstName: 'John', lastName: 'Doe' }],
  ...overrides,
})

describe('AncillarySeats component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockSeatStore = {
      SeatMappingData: {
        data: {
          seatmaps: [
            {
              decks: [
                {
                  deckDimensions: { length: 1, width: 1, startWingsX: 1, endWingsX: 1, exitRowsX: [] },
                  seats: [
                    {
                      seatNumber: '1A',
                      coordinates: { x: 1, y: 0 },
                      travelers: [{ id: 'P1', prices: [{ total: 10, currencyCode: 'USD' }], seatAvailabilityStatus: 'AVAILABLE' }],
                    },
                  ],
                  facilities: [],
                },
              ],
            },
          ],
        },
      },
      error: null,
      getSelectedSeatByPassenger: jest.fn(() => ({ seatData: [{ seatnumber: '1A' }] })),
      getSelectedSeatsByFlight: jest.fn(() => ({ P1: { seatNumber: '1A', passengerId: 'P1' } })),
      setError: mockSetError,
      setSeatMapData: mockSetSeatMapData,
      removeSelectedSeatByFlight: mockRemoveSelectedSeatByFlight,
      UpdatedSelectedSeat: {},
      SelectedSeats: {},
    }

    globalState = {
      retrieveOrderDetails: null,
      checkoutId: 'CHK1',
      UpdateSeatFlightId: null,
      getConfirmedSeatsByFlightId: jest.fn(() => []),
      ConfirmedSeats: { Seat: [] },
      setConfirmedSeats: jest.fn(),
      appendConfirmedSeat: mockAppendConfirmedSeat,
      updateConfirmedSeat: jest.fn(),
      removePendingSeats: jest.fn(),
      setUpdateSeatFlightId: jest.fn(),
      passengers: [{ id: 'P1', type: 'ADT', firstName: 'John', lastName: 'Doe' }],
      uiLocked: false,
    }
  })

  it('renders no-flight message when selected flight is not provided', async () => {
    render(<SeatMaps {...buildProps({ selectedFlight: null })} />)

    expect(screen.getByText('Please select a flight.')).toBeInTheDocument()
  })

  it('renders loading state when seat-map data is empty', async () => {
    mockSeatStore.error = 'Failed'
    mockSeatStore.SeatMappingData = { data: { seatmaps: [] } }

    render(<SeatMaps {...buildProps()} />)

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
  })

  it('renders seat map and calls add-seat handler', async () => {
    render(<SeatMaps {...buildProps()} />)

    await waitFor(() => expect(screen.getByTestId('seat1A')).toBeInTheDocument())

    fireEvent.click(screen.getByTestId('Add Seats'))

    expect(mockHandleAddSeat).toHaveBeenCalled()
  })

  it('cancels selected seats for current flight', async () => {
    render(<SeatMaps {...buildProps()} />)

    await waitFor(() => expect(screen.getByTestId('Cancel Flight')).toBeInTheDocument())
    fireEvent.click(screen.getByTestId('Cancel Flight'))

    expect(mockRemoveSelectedSeatByFlight).toHaveBeenCalledWith('F1')
  })

  it('shows update service button and calls update seat handler when in update mode', async () => {
    globalState.UpdateSeatFlightId = 'F1'
    globalState.getConfirmedSeatsByFlightId = jest.fn(() => [{ noSelection: false, seat: [{ seatID: 'SID1' }] }])
    mockSeatStore.UpdatedSelectedSeat = { P1: { seatNumber: '1A' } }

    render(<SeatMaps {...buildProps()} />)

    await waitFor(() => expect(screen.getByTestId('UpdateSeat')).toBeInTheDocument())
    fireEvent.click(screen.getByTestId('UpdateSeat'))

    expect(mockHandleUpdateSeat).toHaveBeenCalled()
  })

  it('renders no-seat selection state when fetch completed with no seats', async () => {
    mockSeatStore.SeatMappingData = { data: { seatmaps: [] } }
    mockSeatStore.error = null

    render(<SeatMaps {...buildProps()} />)

    await waitFor(() => expect(screen.getByTestId('no-seat-selection')).toBeInTheDocument())
  })

  it('renders next-flight action for no-selection non-last segment branch', async () => {
    globalState.getConfirmedSeatsByFlightId = jest.fn(() => [{ noSelection: true, seat: [] }])
    globalState.ConfirmedSeats = { Seat: [{ flightID: 'F1', seat: [], noSelection: true }] }

    render(
      <SeatMaps
        {...buildProps({
          flight: [
            { flightId: 'F1', origin: 'AAA', destination: 'BBB', operatingAirline: 'XY' },
            { flightId: 'F2', origin: 'BBB', destination: 'CCC', operatingAirline: 'XY' },
          ],
        })}
      />,
    )

    await waitFor(() => expect(screen.getByTestId('Next Flight')).toBeInTheDocument())
  })

  it('renders next-flight action for post-seatmap flow on non-last segment', async () => {
    globalState.getConfirmedSeatsByFlightId = jest.fn(() => [])
    globalState.ConfirmedSeats = { Seat: [] }

    render(
      <SeatMaps
        {...buildProps({
          usePostSeatMap: true,
          flight: [
            { flightId: 'F1', origin: 'AAA', destination: 'BBB', operatingAirline: 'XY' },
            { flightId: 'F2', origin: 'BBB', destination: 'CCC', operatingAirline: 'XY' },
          ],
        })}
      />,
    )

    await waitFor(() => expect(screen.getByTestId('Next Flight')).toBeInTheDocument())
  })

  it('renders add-service as disabled when ui is locked', async () => {
    globalState.uiLocked = true

    render(<SeatMaps {...buildProps()} />)

    const addButton = await screen.findByTestId('Add Seats')
    expect(addButton).toBeDisabled()
  })

  it('disables add-service when no seat selected and no proceed condition', async () => {
    mockSeatStore.getSelectedSeatsByFlight = jest.fn(() => ({}))
    mockSeatStore.SelectedSeats = { v: 1 }
    mockSeatStore.error = null

    render(<SeatMaps {...buildProps()} />)

    const addButton = await screen.findByTestId('Add Seats')
    expect(addButton).toBeDisabled()
  })

  it('allows add-service when last segment has fetch error', async () => {
    mockSeatStore.getSelectedSeatsByFlight = jest.fn(() => ({}))
    mockSeatStore.SelectedSeats = { v: 1 }
    mockSeatStore.error = 'Fetch failed'
    mockSeatStore.SeatMappingData = { data: { seatmaps: [] } }

    render(<SeatMaps {...buildProps()} />)

    const addButton = await screen.findByTestId('Add Seats')
    expect(addButton).not.toBeDisabled()
  })

  it('handles local manage-order update flow when usePostSeatMap is true', async () => {
    globalState.UpdateSeatFlightId = 'F1'
    globalState.getConfirmedSeatsByFlightId = jest.fn(() => [{ noSelection: false, seat: [{ seatID: 'SID1' }] }])
    globalState.ConfirmedSeats = { Seat: [{ flightID: 'F1', seat: [{ seatID: 'SID1' }], noSelection: false }] }
    mockSeatStore.UpdatedSelectedSeat = { P1: { seatNumber: '1A' } }

    render(<SeatMaps {...buildProps({ usePostSeatMap: true })} />)

    const updateButton = await screen.findByTestId('UpdateSeat')
    fireEvent.click(updateButton)

    expect(globalState.removePendingSeats).toHaveBeenCalledWith(['F1'])
    expect(globalState.setConfirmedSeats).toHaveBeenCalledWith([])
    expect(globalState.setUpdateSeatFlightId).toHaveBeenCalledWith(null)
    expect(mockHandleAddSeat).toHaveBeenCalled()
  })

  it('shows toaster when cancel-flight action throws error', async () => {
    mockRemoveSelectedSeatByFlight.mockImplementationOnce(() => {
      throw new Error('cancel failed')
    })

    render(<SeatMaps {...buildProps()} />)

    const cancelButton = await screen.findByTestId('Cancel Flight')
    fireEvent.click(cancelButton)

    expect(await screen.findByTestId('toaster')).toBeInTheDocument()
  })

  it('does not trigger seat click handler when only infant passengers exist', async () => {
    const seatClickMock = handleSeatClick as jest.Mock

    render(
      <SeatMaps
        {...buildProps({
          passenger: [{ id: 'PINF', type: 'INF', firstName: 'Inf', lastName: 'Pax' }],
          completePassengers: [{ id: 'PINF', type: 'INF', firstName: 'Inf', lastName: 'Pax' }],
        })}
      />,
    )

    const seatButton = await screen.findByTestId('seat1A')
    fireEvent.click(seatButton)

    expect(seatClickMock).not.toHaveBeenCalled()
  })

  it('uses occupied passenger id when clicking occupied seat by another passenger', async () => {
    const seatClickMock = handleSeatClick as jest.Mock
    const { checkSeatAvailabilityForPassenger } = require('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleSeatSelection')
    checkSeatAvailabilityForPassenger.mockReturnValue({ available: false, occupiedBy: 'P2' })

    render(
      <SeatMaps
        {...buildProps({
          passenger: [
            { id: 'P1', type: 'ADT', firstName: 'John', lastName: 'Doe' },
            { id: 'P2', type: 'ADT', firstName: 'Jane', lastName: 'Roe' },
          ],
          completePassengers: [
            { id: 'P1', type: 'ADT', firstName: 'John', lastName: 'Doe' },
            { id: 'P2', type: 'ADT', firstName: 'Jane', lastName: 'Roe' },
          ],
        })}
      />,
    )

    const seatButton = await screen.findByTestId('seat1A')
    fireEvent.click(seatButton)

    expect(seatClickMock).toHaveBeenCalledWith(
      expect.anything(),
      '1A',
      expect.objectContaining({ flightId: 'F1' }),
      'P2',
      expect.anything(),
      expect.anything(),
    )

    checkSeatAvailabilityForPassenger.mockReturnValue({ available: true })
  })

  it('calls create-order seat map API when checkout id exists', async () => {
    const fetchSeatMapMock = SeatMapService.fetchSeatMap as jest.Mock

    render(<SeatMaps {...buildProps()} />)

    await waitFor(() => {
      expect(fetchSeatMapMock).toHaveBeenCalledWith('CHK1', 'F1')
    })
  })

  it('does not call create-order seat map API when checkout id is missing', async () => {
    const fetchSeatMapMock = SeatMapService.fetchSeatMap as jest.Mock
    globalState.checkoutId = ''

    render(<SeatMaps {...buildProps()} />)

    await waitFor(() => {
      expect(fetchSeatMapMock).not.toHaveBeenCalled()
    })
  })

  it('calls post-order seat map API when usePostSeatMap is true with order id', async () => {
    const fetchPostSeatMapMock = PostSeatmapService.fetchSeatMapByOrderId as jest.Mock
    globalState.retrieveOrderDetails = {
      response: {
        id: 'ORD1',
        passengers: [{ identityDetails: { lastName: 'Doe' } }],
      },
    }

    render(<SeatMaps {...buildProps({ usePostSeatMap: true })} />)

    await waitFor(() => {
      expect(fetchPostSeatMapMock).toHaveBeenCalledWith('ORD1', 'F1', 'Doe')
    })
  })

  it('does not call post-order seat map API when order id is missing', async () => {
    const fetchPostSeatMapMock = PostSeatmapService.fetchSeatMapByOrderId as jest.Mock
    globalState.retrieveOrderDetails = {
      response: {
        id: '',
        passengers: [{ identityDetails: { lastName: 'Doe' } }],
      },
    }

    render(<SeatMaps {...buildProps({ usePostSeatMap: true })} />)

    await waitFor(() => {
      expect(fetchPostSeatMapMock).not.toHaveBeenCalled()
    })
  })

  it('appends no-selection entry when seat-map fetch fails and no confirmed seats exist', async () => {
    const fetchSeatMapMock = SeatMapService.fetchSeatMap as jest.Mock
    fetchSeatMapMock.mockRejectedValueOnce(new Error('seatmap failed'))
    globalState.getConfirmedSeatsByFlightId = jest.fn(() => [])

    render(<SeatMaps {...buildProps()} />)

    await waitFor(() => {
      expect(mockSetError).toHaveBeenCalled()
      expect(mockAppendConfirmedSeat).toHaveBeenCalledWith(
        expect.objectContaining({ flightID: 'F1', noSelection: true }),
      )
    })
  })

  it('does not append no-selection when confirmed seats already exist on fetch failure', async () => {
    const fetchSeatMapMock = SeatMapService.fetchSeatMap as jest.Mock
    fetchSeatMapMock.mockRejectedValueOnce(new Error('seatmap failed'))
    globalState.getConfirmedSeatsByFlightId = jest.fn(() => [{ flightID: 'F1', seat: [{ seatID: 'S1' }], noSelection: false }])

    render(<SeatMaps {...buildProps()} />)

    await waitFor(() => {
      expect(mockSetError).toHaveBeenCalled()
    })
    expect(mockAppendConfirmedSeat).not.toHaveBeenCalled()
  })

  it('disables cancel button when all flights are already confirmed', async () => {
    globalState.ConfirmedSeats = { Seat: [{ flightID: 'F1', seat: [{ seatID: 'S1' }], noSelection: false }] }

    render(<SeatMaps {...buildProps()} />)

    const cancelButton = await screen.findByTestId('Cancel Flight')
    expect(cancelButton).toBeDisabled()
  })

  it('disables update button when update mode has no updated selection', async () => {
    globalState.UpdateSeatFlightId = 'F1'
    globalState.getConfirmedSeatsByFlightId = jest.fn(() => [{ noSelection: false, seat: [{ seatID: 'SID1' }] }])
    mockSeatStore.UpdatedSelectedSeat = {}

    render(<SeatMaps {...buildProps()} />)

    const updateButton = await screen.findByTestId('UpdateSeat')
    expect(updateButton).toBeDisabled()
  })
})
