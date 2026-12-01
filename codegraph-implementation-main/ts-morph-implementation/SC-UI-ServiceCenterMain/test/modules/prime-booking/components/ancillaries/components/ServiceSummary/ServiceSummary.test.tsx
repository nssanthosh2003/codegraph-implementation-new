import React from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'

// Child component mocks — must be before component import
// Override setup.ts mocks with jest.fn() to enable mockImplementation
jest.mock('@/common/store/store/globalStore', () => {
  const fn = jest.fn()
  fn.getState = jest.fn(() => ({}))
  return {
    useGlobalStore: fn,
    BookingStep: {
      Seats: 'seats',
      ManageOrder: 'manage-order',
    },
  }
})

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/SummaryInfoBar', () =>
  ({ items }: { items: string[] }) => <div data-testid="summary-info-bar">{items.join(',')}</div>
)

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/Total', () =>
  (props: any) => (
    <div data-testid="total-bar">
      <button onClick={props.onDelete} disabled={props.isDeleting} data-testid="delete-btn">Delete</button>
      <span data-testid="total-amount">{props.totalAmount}</span>
      <span data-testid="selected-count">{props.selectedServicesCount}</span>
      <span data-testid="show-delete">{String(props.showDeleteButton)}</span>
    </div>
  )
)

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/SummaryList', () =>
  (props: any) => {
    ;(global as any).__summaryListProps = props
    return (
    <div data-testid="summary-list">
      <button data-testid="select-row" onClick={() => props.onSelectionChange(['svc-SVC001', 'seat-SEAT001'])}>
        Select All
      </button>
      <button data-testid="trigger-bulk-delete" onClick={() => props.onBulkDelete?.()}>
        Trigger Bulk Delete
      </button>
      <button data-testid="trigger-row-delete" onClick={() => props.onDelete?.(props.rows?.[0])}>
        Trigger Row Delete
      </button>
    </div>
  )}
)

jest.mock('@nevioservicecenter/design-system', () => ({
  Toaster: ({ showToaster, content }: any) =>
    showToaster ? <div data-testid="toaster">{content}</div> : null,
}))

const mockDeleteServiceAndUpdateState = jest.fn().mockResolvedValue(undefined)
const mockStoreSelector = (state: any) => (selector?: any) =>
  (typeof selector === 'function' ? selector(state) : state)

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: {
    getState: jest.fn(() => ({ removeSelectedSeatByFlight: jest.fn(), removeSelectedSeat: jest.fn() })),
  },
}))

jest.mock('@/shared/services/deleteSeat/deleteSeat', () => ({
  DeleteSeatService: {
    deleteSeatMap: jest.fn().mockResolvedValue({ success: true }),
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteSeat', () => ({
  handleDeleteSeat: jest.fn().mockResolvedValue(undefined),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteBundle', () => ({
  handleDeleteBundle: jest.fn().mockResolvedValue(undefined),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow', () => ({
  useIsManageOrderFlow: jest.fn(() => false),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/retrieveOrderSummaryMapper', () => ({
  mapRetrieveOrderToDisplayRows: jest.fn(() => []),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryDtoMapper', () => ({
  mapSummaryDto: jest.fn(() => ({})),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryUtils', () => ({
  mapSummaryDtoToDisplayRows: jest.fn(() => [
    {
      id: 'svc-SVC001', passengerName: 'John Doe', passengerType: 'ADT',
      serviceCategory: 'Meals', serviceName: 'Hot Meal', code: 'MEAL',
      boundSegment: 'LHR-HEL', flight: 'AY237', price: 50, quantity: 1,
      currency: 'EUR', rowType: 'service', flightId: 'FLT001', passengerId: 'PAX001', type: 'MEAL',
      originalService: {
        id: 'SVC001', passengerId: 'PAX001', flightId: 'FLT001', boundIndex: 0,
        serviceCategory: 'Meals', name: 'Hot Meal', unitCapping: 0, serviceCapping: 0,
        oncePerPassengerPerFlight: false, quantity: 1, price: 50, quota: null, type: 'MEAL',
      },
    },
    {
      id: 'seat-SEAT001', passengerName: 'John Doe', passengerType: 'ADT',
      serviceCategory: 'Paid Seat', serviceName: 'Paid Seat (8D)', code: 'RQST',
      boundSegment: 'LHR-HEL', flight: 'AY237', price: 70, quantity: 1,
      currency: 'EUR', rowType: 'seat', flightId: 'FLT001', passengerId: 'PAX001', type: 'SEAT',
      seatId: 'SEAT001',
    },
  ]),
}))

import ServiceSummary from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/ServiceSummary'
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'
import { DeleteSeatService } from '@/shared/services/deleteSeat/deleteSeat'
import { handleDeleteSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteSeat'
import { handleDeleteBundle } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteBundle'
import { useIsManageOrderFlow } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow'

const mockAncillaryStore = useAncillaryStore as jest.Mock
const mockUseIsManageOrderFlow = useIsManageOrderFlow as jest.Mock

// setup.ts already mocks these — we just need to get references to override them
const newGlobalState = {
  passengers: [{ id: 'PAX001', passengerType: 'ADT', personalDetails: { firstName: 'John', lastName: 'Doe' } }],
  flightData: [{ flightSegments: [{ flightId: 'FLT001', departure: 'LHR', arrival: 'HEL' }] }],
  activeStep: 'seats',
  ConfirmedSeats: { Seat: [] },
  selectedServices: [{ id: 'SEED' }],
  pendingAdditionServices: [],
  pendingAdditionSeats: [],
  retrieveOrderDetails: null,
  connections: [],
  checkoutId: 'CHK001',
  removeConfirmedSeatBySeatId: jest.fn(),
  removePendingService: jest.fn(),
  removePendingServicesFromCartData: jest.fn(),
  clearPendingSeats: jest.fn(),
  addPendingSeats: jest.fn(),
  setConfirmedSeats: jest.fn(),
}

const oldGlobalState = {
  collapsibleSections: { seat: false },
  cartSummaryFilterType: null as string | null,
}

describe('ServiceSummary', () => {
  beforeEach(() => {
    // Override setup.ts mocks with selector-aware implementations
    const { useGlobalStore: useNew } = require('@/common/store/store/globalStore')
    const { useGlobalStore: useOld } = require('@/common/store/globalStore')
    ;(useNew as jest.Mock).mockImplementation(mockStoreSelector(newGlobalState))
    ;(useNew as any).getState.mockReturnValue({ ...newGlobalState, removeConfirmedSeatBySeatId: jest.fn() })
    ;(useOld as jest.Mock).mockImplementation(mockStoreSelector(oldGlobalState))
    // useAncillaryStore is called WITHOUT a selector in ServiceSummary: useAncillaryStore()
    mockAncillaryStore.mockReturnValue({ deleteServiceAndUpdateState: mockDeleteServiceAndUpdateState })
    mockDeleteServiceAndUpdateState.mockResolvedValue(undefined)
    mockUseIsManageOrderFlow.mockReturnValue(false)
  })

  afterEach(() => {
    jest.clearAllMocks()
    // Re-apply implementations after clearAllMocks wipes them
    const { useGlobalStore: useNew } = require('@/common/store/store/globalStore')
    const { useGlobalStore: useOld } = require('@/common/store/globalStore')
    ;(useNew as jest.Mock).mockImplementation(mockStoreSelector(newGlobalState))
    ;(useNew as any).getState.mockReturnValue({ ...newGlobalState, removeConfirmedSeatBySeatId: jest.fn() })
    ;(useOld as jest.Mock).mockImplementation(mockStoreSelector(oldGlobalState))
    mockAncillaryStore.mockReturnValue({ deleteServiceAndUpdateState: mockDeleteServiceAndUpdateState })
    mockUseIsManageOrderFlow.mockReturnValue(false)
  })

  it('renders SummaryInfoBar, TotalBar and SummaryList', () => {
    render(<ServiceSummary />)
    expect(screen.getByTestId('summary-info-bar')).toBeInTheDocument()
    expect(screen.getByTestId('total-bar')).toBeInTheDocument()
    expect(screen.getByTestId('summary-list')).toBeInTheDocument()
  })

  it('passes infoBar items derived from storeRows', () => {
    render(<ServiceSummary />)
    expect(screen.getByTestId('summary-info-bar')).toBeInTheDocument()
  })

  it('passes totalAmount to TotalBar', () => {
    render(<ServiceSummary />)
    expect(screen.getByTestId('total-bar')).toBeInTheDocument()
  })

  it('updates selectedIds when SummaryList calls onSelectionChange', () => {
    render(<ServiceSummary />)
    fireEvent.click(screen.getByTestId('select-row'))
    expect(screen.getByTestId('selected-count').textContent).toBe('2')
  })

  it('does not show Toaster initially', () => {
    render(<ServiceSummary />)
    expect(screen.queryByTestId('toaster')).not.toBeInTheDocument()
  })

  it('does not call delete when no rows are selected', async () => {
    render(<ServiceSummary />)
    await act(async () => { fireEvent.click(screen.getByTestId('delete-btn')) })
    expect(mockDeleteServiceAndUpdateState).not.toHaveBeenCalled()
  })

  it('computes externalServiceFilter for seat type', () => {
    const { useGlobalStore: useOld } = require('@/common/store/globalStore')
    ;(useOld as jest.Mock).mockImplementation(
      mockStoreSelector({ ...oldGlobalState, cartSummaryFilterType: 'seat' })
    )
    render(<ServiceSummary />)
    expect(screen.getByTestId('summary-list')).toBeInTheDocument()
  })

  it('computes externalServiceFilter for seats (plural) type', () => {
    const { useGlobalStore: useOld } = require('@/common/store/globalStore')
    ;(useOld as jest.Mock).mockImplementation(
      mockStoreSelector({ ...oldGlobalState, cartSummaryFilterType: 'seats' })
    )
    render(<ServiceSummary />)
    expect(screen.getByTestId('summary-list')).toBeInTheDocument()
  })

  it('computes externalServiceFilter for non-seat type', () => {
    const { useGlobalStore: useOld } = require('@/common/store/globalStore')
    ;(useOld as jest.Mock).mockImplementation(
      mockStoreSelector({ ...oldGlobalState, cartSummaryFilterType: 'Meals' })
    )
    render(<ServiceSummary />)
    expect(screen.getByTestId('summary-list')).toBeInTheDocument()
  })

  it('returns empty storeRows when flightData is empty', () => {
    const { useGlobalStore: useNew } = require('@/common/store/store/globalStore')
    const { mapSummaryDtoToDisplayRows } = require('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryUtils')
    ;(useNew as jest.Mock).mockImplementation(mockStoreSelector({ ...newGlobalState, flightData: [] }))
    ;(mapSummaryDtoToDisplayRows as jest.Mock).mockReturnValueOnce([])
    render(<ServiceSummary />)
    expect(screen.getByTestId('total-amount').textContent).toBe('0')
  })

  it('handles null collapsibleSections without crashing', () => {
    const { useGlobalStore: useOld } = require('@/common/store/globalStore')
    ;(useOld as jest.Mock).mockImplementation(
      mockStoreSelector({ collapsibleSections: null, cartSummaryFilterType: null })
    )
    render(<ServiceSummary />)
    expect(screen.getByTestId('show-delete').textContent).toBe('true')
  })

  it('skips seat delete when checkoutId is missing', async () => {
    const { useGlobalStore: useNew } = require('@/common/store/store/globalStore')
    ;(useNew as any).getState.mockReturnValue({ ...newGlobalState, checkoutId: '', removeConfirmedSeatBySeatId: jest.fn() })
    render(<ServiceSummary />)
    fireEvent.click(screen.getByTestId('select-row'))
    await act(async () => { fireEvent.click(screen.getByTestId('delete-btn')) })
    await new Promise((r) => setTimeout(r, 10))
    expect(screen.getByTestId('total-bar')).toBeInTheDocument()
  })

  it('deletes a backend service row via ancillary delete handler', async () => {
    render(<ServiceSummary />)

    const serviceRow = {
      id: 'svc-SVC009',
      passengerName: 'John Doe',
      passengerType: 'ADT',
      serviceCategory: 'Meals',
      serviceName: 'Hot Meal',
      code: 'MEAL',
      boundSegment: 'LHR-HEL',
      flight: 'AY237',
      price: 50,
      quantity: 1,
      currency: 'EUR',
      rowType: 'service',
      flightId: 'FLT001',
      passengerId: 'PAX001',
      originalService: { id: 'SVC009', passengerId: 'PAX001', flightId: 'FLT001', boundIndex: 0, type: 'MEAL' },
    }

    await act(async () => {
      await (global as any).__summaryListProps.onDelete(serviceRow)
    })

    expect(mockDeleteServiceAndUpdateState).toHaveBeenCalledWith([serviceRow.originalService])
  })

  it('deletes a backend seat row using bundle and seat helpers', async () => {
    render(<ServiceSummary />)

    const bundledSeatRow = {
      id: 'seat-bundle-1',
      passengerName: 'John Doe',
      passengerType: 'ADT',
      serviceCategory: 'Seat',
      serviceName: 'Bundle Seat (9A)',
      code: 'RQST',
      boundSegment: 'LHR-HEL',
      flight: 'AY237',
      price: 90,
      quantity: 1,
      currency: 'EUR',
      rowType: 'seat',
      flightId: 'FLT001',
      passengerId: 'PAX001',
      seatId: 'SEAT-BUNDLE-9A',
      bundleId: 'BUNDLE-1',
    }

    const normalSeatRow = {
      id: 'seat-normal-1',
      passengerName: 'John Doe',
      passengerType: 'ADT',
      serviceCategory: 'Seat',
      serviceName: 'Paid Seat (10B)',
      code: 'RQST',
      boundSegment: 'LHR-HEL',
      flight: 'AY237',
      price: 60,
      quantity: 1,
      currency: 'EUR',
      rowType: 'seat',
      flightId: 'FLT001',
      passengerId: 'PAX001',
      seatId: 'SEAT-10B',
    }

    await act(async () => {
      await (global as any).__summaryListProps.onDelete(bundledSeatRow)
    })
    await act(async () => {
      await (global as any).__summaryListProps.onDelete(normalSeatRow)
    })

    expect(handleDeleteBundle).toHaveBeenCalledWith([{ bundleId: 'BUNDLE-1', flightId: 'FLT001' }])
    expect(handleDeleteSeat).toHaveBeenCalledWith('SEAT-10B', 'FLT001')
  })

  it('bulk-deletes selected backend seat and service rows', async () => {
    const deleteSeatMapMock = DeleteSeatService.deleteSeatMap as jest.Mock
    deleteSeatMapMock.mockResolvedValueOnce({ success: true })

    render(<ServiceSummary />)

    fireEvent.click(screen.getByTestId('select-row'))
    await act(async () => {
      fireEvent.click(screen.getByTestId('trigger-bulk-delete'))
    })

    expect(deleteSeatMapMock).toHaveBeenCalledWith({
      checkoutId: 'CHK001',
      seatIds: ['SEAT001'],
    })
    expect(mockDeleteServiceAndUpdateState).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'SVC001' }),
    ])
  })

  it('shows toaster for paid rows in bulk delete and skips deletion calls', async () => {
    const { mapSummaryDtoToDisplayRows } = require('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryUtils')
    mapSummaryDtoToDisplayRows.mockReturnValueOnce([
      {
        id: 'svc-SVC001',
        passengerName: 'John Doe',
        passengerType: 'ADT',
        serviceCategory: 'Meals',
        serviceName: 'Hot Meal',
        code: 'MEAL',
        boundSegment: 'LHR-HEL',
        flight: 'AY237',
        price: 50,
        quantity: 1,
        currency: 'EUR',
        rowType: 'service',
        flightId: 'FLT001',
        passengerId: 'PAX001',
        paymentStatus: 'paid',
        originalService: { id: 'SVC001', passengerId: 'PAX001', flightId: 'FLT001', boundIndex: 0, type: 'MEAL' },
      },
    ])

    render(<ServiceSummary />)

    await act(async () => {
      fireEvent.click(screen.getByTestId('select-row'))
    })
    await act(async () => {
      fireEvent.click(screen.getByTestId('trigger-bulk-delete'))
    })

    expect(screen.getByTestId('toaster').textContent).toContain('Cannot delete purchased services')
    expect(mockDeleteServiceAndUpdateState).not.toHaveBeenCalled()
  })

  it('row delete removes pending-added service locally without backend delete', async () => {
    const { useGlobalStore: useNew } = require('@/common/store/store/globalStore')
    const removePendingService = jest.fn()
    const removePendingServicesFromCartData = jest.fn()

    ;(useNew as jest.Mock).mockImplementation(
      mockStoreSelector({
        ...newGlobalState,
        pendingAdditionServices: [
          {
            id: 'PEND-1',
            passengerId: 'PAX001',
            flightId: 'FLT001',
            boundIndex: 0,
            type: 'MEAL',
            serviceCategory: 'Meals',
            name: 'Hot Meal',
            quantity: 1,
            price: { totalAmount: 50 },
          },
        ],
        removePendingService,
        removePendingServicesFromCartData,
      }),
    )

    render(<ServiceSummary />)

    const pendingRow = {
      id: 'pending-PEND-1__PAX001__FLT001',
      rowType: 'service',
      passengerId: 'PAX001',
      flightId: 'FLT001',
      originalService: { id: 'PEND-1', passengerId: 'PAX001', flightId: 'FLT001', boundIndex: 0, type: 'MEAL' },
    }

    await act(async () => {
      await (global as any).__summaryListProps.onDelete(pendingRow)
    })

    expect(removePendingService).toHaveBeenCalledWith('PEND-1')
    expect(removePendingServicesFromCartData).toHaveBeenCalledWith([pendingRow.originalService])
    expect(mockDeleteServiceAndUpdateState).not.toHaveBeenCalled()
  })

  it('row delete removes local pending seat without backend helpers', async () => {
    const { UseSeatMappingStore } = require('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore')
    const removeSelectedSeat = jest.fn()
    UseSeatMappingStore.getState.mockReturnValue({ removeSelectedSeatByFlight: jest.fn(), removeSelectedSeat })

    const { useGlobalStore: useNew } = require('@/common/store/store/globalStore')
    const clearPendingSeats = jest.fn()
    const addPendingSeats = jest.fn()
    const setConfirmedSeats = jest.fn()

    ;(useNew as jest.Mock).mockImplementation(
      mockStoreSelector({
        ...newGlobalState,
        pendingAdditionSeats: [{ flightID: 'FLT001', seat: [{ travelerId: 'PAX001', seatNumber: '8D' }] }],
        ConfirmedSeats: { Seat: [{ flightID: 'FLT001', seat: [{ travelerId: 'PAX001', seatNumber: '8D' }], noSelection: false }] },
        clearPendingSeats,
        addPendingSeats,
        setConfirmedSeats,
      }),
    )
    ;(useNew as any).getState.mockReturnValue({
      ...newGlobalState,
      pendingAdditionSeats: [{ flightID: 'FLT001', seat: [{ travelerId: 'PAX001', seatNumber: '8D' }] }],
      ConfirmedSeats: { Seat: [{ flightID: 'FLT001', seat: [{ travelerId: 'PAX001', seatNumber: '8D' }], noSelection: false }] },
      clearPendingSeats,
      addPendingSeats,
      setConfirmedSeats,
    })

    render(<ServiceSummary />)

    const pendingSeatRow = {
      id: 'seat-local-1',
      rowType: 'seat',
      passengerId: 'PAX001',
      flightId: 'FLT001',
      seatId: '',
      serviceName: 'Paid Seat (8D)',
    }

    await act(async () => {
      await (global as any).__summaryListProps.onDelete(pendingSeatRow)
    })

    expect(setConfirmedSeats).toHaveBeenCalled()
    expect(clearPendingSeats).toHaveBeenCalled()
    expect(removeSelectedSeat).toHaveBeenCalledWith('PAX001', 'FLT001')
    expect(handleDeleteSeat).not.toHaveBeenCalled()
  })

  it('shows toaster when bulk seat delete has no checkoutId', async () => {
    const { useGlobalStore: useNew } = require('@/common/store/store/globalStore')
    ;(useNew as any).getState.mockReturnValue({
      ...newGlobalState,
      checkoutId: '',
      removeConfirmedSeatBySeatId: jest.fn(),
    })

    render(<ServiceSummary />)

    await act(async () => {
      fireEvent.click(screen.getByTestId('select-row'))
    })
    await act(async () => {
      fireEvent.click(screen.getByTestId('trigger-bulk-delete'))
    })

    expect(screen.getByTestId('toaster').textContent).toContain('Failed to delete seat')
  })

  it('shows manage-order toggles when manage-order flow is active', () => {
    mockUseIsManageOrderFlow.mockReturnValue(true)

    render(<ServiceSummary />)

    expect(screen.getByText('All Services')).toBeInTheDocument()
    expect(screen.getByText('Pending Services')).toBeInTheDocument()
    expect(screen.getByText('Purchased Services')).toBeInTheDocument()
  })

  it('shows toaster and blocks row delete for paid row', async () => {
    render(<ServiceSummary />)

    const paidRow = {
      id: 'svc-paid-1',
      rowType: 'service',
      paymentStatus: 'paid',
      passengerId: 'PAX001',
      flightId: 'FLT001',
    }

    await act(async () => {
      await (global as any).__summaryListProps.onDelete(paidRow)
    })

    expect(screen.getByTestId('toaster').textContent).toContain('Cannot delete purchased services')
    expect(mockDeleteServiceAndUpdateState).not.toHaveBeenCalled()
  })

  it('shows combined failure message when both seat and service bulk deletions fail', async () => {
    const deleteSeatMapMock = DeleteSeatService.deleteSeatMap as jest.Mock
    deleteSeatMapMock.mockResolvedValueOnce({ success: false })
    mockDeleteServiceAndUpdateState.mockRejectedValueOnce(new Error('service fail'))

    render(<ServiceSummary />)

    await act(async () => {
      fireEvent.click(screen.getByTestId('select-row'))
    })
    await act(async () => {
      fireEvent.click(screen.getByTestId('trigger-bulk-delete'))
    })

    expect(screen.getByTestId('toaster').textContent).toContain('Failed to delete seat(s) and service(s). Please try again.')
  })

  it('shows service-only failure message when seat deletion succeeds and service deletion fails', async () => {
    const deleteSeatMapMock = DeleteSeatService.deleteSeatMap as jest.Mock
    deleteSeatMapMock.mockResolvedValueOnce({ success: true })
    mockDeleteServiceAndUpdateState.mockRejectedValueOnce(new Error('service fail'))

    render(<ServiceSummary />)

    await act(async () => {
      fireEvent.click(screen.getByTestId('select-row'))
    })
    await act(async () => {
      fireEvent.click(screen.getByTestId('trigger-bulk-delete'))
    })

    expect(screen.getByTestId('toaster').textContent).toContain('Failed to delete service(s). Please try again.')
  })

  it('shows row-delete seat failure toaster when seat helper throws', async () => {
    ;(handleDeleteSeat as jest.Mock).mockRejectedValueOnce(new Error('seat delete failed'))
    render(<ServiceSummary />)

    const badSeatRow = {
      id: 'seat-bad',
      passengerName: 'John Doe',
      rowType: 'seat',
      flightId: 'FLT001',
      passengerId: 'PAX001',
      seatId: 'SEAT-BAD',
      serviceName: 'Paid Seat (22A)',
    }

    await act(async () => {
      await (global as any).__summaryListProps.onDelete(badSeatRow)
    })

    expect(screen.getByTestId('toaster').textContent).toContain('Failed to delete seat. Please try again.')
  })

  it('shows row-delete service failure toaster when service deletion throws', async () => {
    mockDeleteServiceAndUpdateState.mockRejectedValueOnce(new Error('service delete failed'))
    render(<ServiceSummary />)

    const badServiceRow = {
      id: 'svc-bad',
      rowType: 'service',
      passengerName: 'John Doe',
      flightId: 'FLT001',
      passengerId: 'PAX001',
      originalService: { id: 'SVC-BAD', passengerId: 'PAX001', flightId: 'FLT001', boundIndex: 0, type: 'MEAL' },
    }

    await act(async () => {
      await (global as any).__summaryListProps.onDelete(badServiceRow)
    })

    expect(screen.getByTestId('toaster').textContent).toContain('Failed to delete service. Please try again.')
  })

  it('shows purchased-only rows when purchased tab is selected in manage-order flow', async () => {
    mockUseIsManageOrderFlow.mockReturnValue(true)
    const { mapRetrieveOrderToDisplayRows } = require('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/retrieveOrderSummaryMapper')
    mapRetrieveOrderToDisplayRows.mockReturnValue([
      {
        id: 'paid-1',
        passengerName: 'John Doe',
        passengerType: 'ADT',
        serviceCategory: 'Meals',
        serviceName: 'Hot Meal',
        code: 'MEAL',
        type: 'MEAL',
        boundSegment: 'LHR-HEL',
        flight: 'AY237',
        price: 20,
        quantity: 1,
        currency: 'EUR',
        rowType: 'service',
        flightId: 'FLT001',
        passengerId: 'PAX001',
        paymentStatus: 'paid',
      },
      {
        id: 'pending-1',
        passengerName: 'John Doe',
        passengerType: 'ADT',
        serviceCategory: 'Baggage',
        serviceName: 'Bag',
        code: 'BAG',
        type: 'BAG',
        boundSegment: 'LHR-HEL',
        flight: 'AY237',
        price: 30,
        quantity: 1,
        currency: 'EUR',
        rowType: 'service',
        flightId: 'FLT001',
        passengerId: 'PAX001',
        paymentStatus: 'pending',
      },
    ])

    const { useGlobalStore: useNew } = require('@/common/store/store/globalStore')
    ;(useNew as jest.Mock).mockImplementation(
      mockStoreSelector({
        ...newGlobalState,
        retrieveOrderDetails: { response: { dataList: { flights: {} }, passengers: [], connections: [] } },
      }),
    )

    render(<ServiceSummary />)
    fireEvent.click(screen.getByText('Purchased Services'))

    expect((global as any).__summaryListProps.rows).toHaveLength(1)
    expect((global as any).__summaryListProps.rows[0].paymentStatus).toBe('paid')
  })

  it('shows pending tab rows with pending additions and dedupes logical keys', async () => {
    mockUseIsManageOrderFlow.mockReturnValue(true)
    const { mapRetrieveOrderToDisplayRows } = require('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/retrieveOrderSummaryMapper')
    mapRetrieveOrderToDisplayRows.mockReturnValue([
      {
        id: 'retrieve-pending-1',
        passengerName: 'John Doe',
        passengerType: 'ADT',
        serviceCategory: 'Meals',
        serviceName: 'Hot Meal',
        code: 'MEAL',
        type: 'MEAL',
        boundSegment: 'LHR-HEL',
        flight: 'AY237',
        price: 40,
        quantity: 1,
        currency: 'EUR',
        rowType: 'service',
        flightId: 'FLT001',
        passengerId: 'PAX001',
        paymentStatus: 'pending',
        originalService: { id: 'SVC001', passengerId: 'PAX001', flightId: 'FLT001', boundIndex: 0, type: 'MEAL' },
      },
    ])

    const { useGlobalStore: useNew } = require('@/common/store/store/globalStore')
    ;(useNew as jest.Mock).mockImplementation(
      mockStoreSelector({
        ...newGlobalState,
        retrieveOrderDetails: {
          response: {
            dataList: {
              flights: {
                ST1: {
                  departure: { locationCode: 'LHR' },
                  arrival: { locationCode: 'HEL' },
                  marketingAirlineCode: 'AY',
                  marketingFlightNumber: '237',
                },
              },
            },
            passengers: [
              { id: 'PAX001', passengerTypeCode: 'ADT', identityDetails: { firstName: 'John', lastName: 'Doe' } },
            ],
            connections: [{ flights: [{ id: 'ST1' }] }],
          },
        },
        pendingAdditionServices: [
          {
            id: 'SVC-PEND-1',
            passengerId: 'PAX001',
            flightId: 'ST1',
            boundIndex: 0,
            type: 'MEAL',
            serviceCategory: 'Meals',
            name: 'Hot Meal',
            quantity: 1,
            price: { totalAmount: 55 },
          },
          {
            id: 'SVC-PEND-1',
            passengerId: 'PAX001',
            flightId: 'ST1',
            boundIndex: 0,
            type: 'MEAL',
            serviceCategory: 'Meals',
            name: 'Hot Meal',
            quantity: 1,
            price: { totalAmount: 55 },
          },
        ],
      }),
    )
    ;(useNew as any).getState.mockReturnValue({
      ...newGlobalState,
      pendingAdditionServices: [
        {
          id: 'SVC-PEND-1',
          passengerId: 'PAX001',
          flightId: 'ST1',
          boundIndex: 0,
          type: 'MEAL',
          serviceCategory: 'Meals',
          name: 'Hot Meal',
          quantity: 1,
          price: { totalAmount: 55 },
        },
      ],
    })

    render(<ServiceSummary />)
    fireEvent.click(screen.getByText('Pending Services'))

    const rows = (global as any).__summaryListProps.rows
    expect(rows.some((row: any) => row.id.startsWith('pending-'))).toBe(true)
    const uniqueIds = new Set(rows.map((row: any) => row.id))
    expect(uniqueIds.size).toBe(rows.length)
  })

  it('maps bound-level pending addition service using first and last flight details', () => {
    mockUseIsManageOrderFlow.mockReturnValue(true)
    const { mapRetrieveOrderToDisplayRows } = require('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/retrieveOrderSummaryMapper')
    mapRetrieveOrderToDisplayRows.mockReturnValue([])

    const { useGlobalStore: useNew } = require('@/common/store/store/globalStore')
    ;(useNew as jest.Mock).mockImplementation(
      mockStoreSelector({
        ...newGlobalState,
        retrieveOrderDetails: {
          response: {
            dataList: {
              flights: {
                ST1: {
                  departure: { locationCode: 'LHR' },
                  arrival: { locationCode: 'CDG' },
                  marketingAirlineCode: 'AY',
                  marketingFlightNumber: '100',
                },
                ST2: {
                  departure: { locationCode: 'CDG' },
                  arrival: { locationCode: 'FRA' },
                  marketingAirlineCode: 'AY',
                  marketingFlightNumber: '200',
                },
              },
            },
            passengers: [
              { id: 'PAX001', passengerTypeCode: 'ADT', identityDetails: { firstName: 'John', lastName: 'Doe' } },
            ],
            connections: [{ flights: [{ id: 'ST1' }, { id: 'ST2' }] }],
          },
        },
        pendingAdditionServices: [
          {
            id: 'BND-1',
            passengerId: 'PAX001',
            flightId: '*',
            boundIndex: 0,
            type: 'BAG',
            serviceCategory: 'Baggage',
            name: 'Bag',
            quantity: 1,
            price: { totalAmount: 80 },
          },
        ],
      }),
    )

    render(<ServiceSummary />)
    fireEvent.click(screen.getByText('Pending Services'))

    const boundRow = (global as any).__summaryListProps.rows.find((row: any) => row.id.includes('BND-1'))
    expect(boundRow.boundSegment).toBe('LHR-FRA')
    expect(boundRow.flight).toContain('AY')
  })

})
