import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import SummaryList from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/SummaryList'
import type { DisplayRow } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryUtils'

var mockUseGlobalStore: any
const mockSetUpdateSeatFlightId = jest.fn()
const mockSetActiveStep = jest.fn()
const mockEditAncillaryFromSummary = jest.fn()
const mockSummaryFilter = jest.fn(() => null)

// ── Mocks ──────────────────────────────────────────────────────────────────
// Override setup.ts mock with a jest.fn() so we can call mockImplementation
jest.mock('@/common/store/store/globalStore', () => {
  mockUseGlobalStore = jest.fn()
  mockUseGlobalStore.getState = jest.fn(() => ({
    setActiveStep: jest.fn(),
  }))
  mockUseGlobalStore.subscribe = jest.fn(() => () => {})

  return {
    useGlobalStore: mockUseGlobalStore,
    BookingStep: {
      Seats: 'seats',
      ManageOrder: 'manage-order',
    },
  }
})

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryDtoMapper', () => ({
  mapSummaryDto: jest.fn(() => ({ passengers: [], segments: [], seatsummaryList: [], servicesummaryList: [] })),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryUtils', () => ({
  mapSummaryDtoToDisplayRows: jest.fn(() => []),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/SummaryFilter', () => ({
  __esModule: true,
  default: (props: any) => mockSummaryFilter(props),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow', () => ({
  useIsManageOrderFlow: jest.fn(() => false),
}))

jest.mock('@/modules/prime-booking/components/cart/hooks/useCart', () => ({
  useCart: jest.fn(() => ({
    handleServicesEdit: jest.fn(),
    handleServicesDelete: jest.fn(),
  })),
}))

// useSeatServiceStore is called WITHOUT a selector: useSeatServiceStore()
jest.mock('@/modules/prime-booking/components/services/store/seat-service-store', () => ({
  useSeatServiceStore: jest.fn(() => ({ setActiveTab: jest.fn() })),
}))

// useAncillaryStore is called WITHOUT a selector: useAncillaryStore()
jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: jest.fn(() => ({
    serviceCatalogue: {
      flightLabelDetailsMap: {},
      serviceTypeLevelMap: { Seats: 'Segment', Meals: 'Segment' },
      serviceTypeCategoryMap: { Seats: ['Seat'], Meals: ['Hot Meals'] },
    },
    editAncillaryFromSummary: mockEditAncillaryFromSummary,
    passengers: [{ id: 'PAX001', firstName: 'John', lastName: 'Doe', type: 'ADT', typeIndex: 1 }],
    flightDetailsToLevelMap: { Segment: [{ flightId: 'FLT001', boundIndex: 0, label: 'LHR-HEL' }] },
    flightDetailsMap: {},
    hasInitialized: false,
  })),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteSeat', () => ({
  handleDeleteSeat: jest.fn(),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`} />,
  Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}))

// ── Helpers ────────────────────────────────────────────────────────────────
const makeRow = (overrides: Partial<DisplayRow> = {}): DisplayRow => ({
  id: 'r1',
  passengerName: 'John Doe',
  passengerType: 'ADT',
  serviceCategory: 'Meals',
  serviceName: 'Hot Meal',
  code: 'MEAL',
  type: 'meal',
  boundSegment: 'LHR-HEL',
  flight: 'AY237',
  price: 50,
  quantity: 1,
  currency: 'EUR',
  rowType: 'service',
  flightId: 'FLT001',
  passengerId: 'PAX001',
  ...overrides,
})

const rows: DisplayRow[] = [
  makeRow({ id: 'r1', passengerName: 'John Doe', price: 50 }),
  makeRow({ id: 'r2', passengerName: 'Jane Smith', serviceCategory: 'Baggage', code: 'ABAG', price: 70, passengerId: 'PAX002' }),
]

const globalStoreState = {
  passengers: [],
  flightData: [],
  ConfirmedSeats: { Seat: [] },
  selectedServices: [],
  pendingAdditionServices: [],
  pendingAdditionSeats: [],
  retrieveOrderDetails: null,
  connections: [],
  setUpdateSeatFlightId: mockSetUpdateSeatFlightId,
  setActiveStep: mockSetActiveStep,
}

describe('SummaryList', () => {
  beforeEach(() => {
    const { useIsManageOrderFlow } = require('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow')
    ;(useIsManageOrderFlow as jest.Mock).mockReturnValue(false)

    // setup.ts mocks @/common/store/store/globalStore — override with selector-aware impl
    const { useGlobalStore } = require('@/common/store/store/globalStore')
    ;(useGlobalStore as jest.Mock).mockImplementation((selector: any) => selector(globalStoreState))
    ;(useGlobalStore.getState as jest.Mock).mockReturnValue({
      setActiveStep: mockSetActiveStep,
    })
    mockSummaryFilter.mockImplementation(() => null)
  })

  afterEach(() => {
    jest.clearAllMocks()
    // Re-apply after clearAllMocks
    const { useGlobalStore } = require('@/common/store/store/globalStore')
    ;(useGlobalStore as jest.Mock).mockImplementation((selector: any) => selector(globalStoreState))
  })

  it('renders table headers', () => {
    render(<SummaryList rows={rows} />)
    // Use getAllByText since filter row also has these labels
    expect(screen.getAllByText('Name').length).toBeGreaterThanOrEqual(1)
    // 'Service' header th contains the text 'Service' alongside a sort button
    const serviceHeaders = screen.getAllByRole('columnheader', { name: /Service/ })
    expect(serviceHeaders.length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText(/^Type$/).length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Bound/Segment').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText(/^Flight$/).length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText(/^Price$/).length).toBeGreaterThanOrEqual(1)
  })

  it('renders row data', () => {
    render(<SummaryList rows={rows} />)
    expect(screen.getAllByText('John Doe').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Jane Smith').length).toBeGreaterThanOrEqual(1)
  })

  it('renders action column when showActions is true', () => {
    render(<SummaryList rows={rows} showActions={true} />)
    expect(screen.getByText('Action')).toBeInTheDocument()
  })

  it('hides action column when showActions is false', () => {
    render(<SummaryList rows={rows} showActions={false} />)
    expect(screen.queryByText('Action')).not.toBeInTheDocument()
  })

  it('renders checkboxes when showCheckbox is true', () => {
    render(<SummaryList rows={rows} showCheckbox={true} selectedIds={[]} onSelectionChange={jest.fn()} />)
    expect(screen.getAllByRole('checkbox').length).toBeGreaterThanOrEqual(2)
  })

  it('hides checkboxes when showCheckbox is false', () => {
    render(<SummaryList rows={rows} showCheckbox={false} />)
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('calls onSelectionChange when a row checkbox is clicked', () => {
    const onSelectionChange = jest.fn()
    render(<SummaryList rows={rows} showCheckbox={true} selectedIds={[]} onSelectionChange={onSelectionChange} />)
    fireEvent.click(screen.getAllByRole('checkbox')[1])
    expect(onSelectionChange).toHaveBeenCalled()
  })

  it('deselects an already selected row when its checkbox is clicked', () => {
    const onSelectionChange = jest.fn()
    render(<SummaryList rows={rows} showCheckbox={true} selectedIds={['r1']} onSelectionChange={onSelectionChange} />)

    fireEvent.click(screen.getByLabelText('Select John Doe'))

    expect(onSelectionChange).toHaveBeenCalledWith([])
  })

  it('selects all rows when header checkbox is clicked', () => {
    const onSelectionChange = jest.fn()
    render(<SummaryList rows={rows} showCheckbox={true} selectedIds={[]} onSelectionChange={onSelectionChange} />)
    fireEvent.click(screen.getByLabelText('Select all rows'))
    expect(onSelectionChange).toHaveBeenCalledWith(['r1', 'r2'])
  })

  it('deselects all when all are selected and header checkbox is clicked', () => {
    const onSelectionChange = jest.fn()
    render(<SummaryList rows={rows} showCheckbox={true} selectedIds={['r1', 'r2']} onSelectionChange={onSelectionChange} />)
    fireEvent.click(screen.getByLabelText('Select all rows'))
    expect(onSelectionChange).toHaveBeenCalledWith([])
  })

  it('renders spinner for deleting rows', () => {
    render(<SummaryList rows={rows} showCheckbox={true} selectedIds={[]} deletingIds={['r1']} onSelectionChange={jest.fn()} />)
    expect(screen.getByLabelText('Deleting…')).toBeInTheDocument()
  })

  it('sorts rows ascending by passengerName on header click', () => {
    render(<SummaryList rows={rows} />)
    fireEvent.click(screen.getByLabelText('Sort by passengerName ascending'))
    // Jane Smith < John Doe alphabetically (a < o)
    expect(screen.getAllByText(/Doe|Smith/)[0].textContent).toBe('Jane Smith')
  })

  it('sorts rows descending on second click of same column', () => {
    render(<SummaryList rows={rows} />)
    const btn = screen.getByLabelText('Sort by passengerName ascending')
    fireEvent.click(btn)
    fireEvent.click(btn)
    expect(screen.getByLabelText('Sort by passengerName ascending')).toBeInTheDocument()
  })

  it('renders price with currency', () => {
    render(<SummaryList rows={[makeRow({ price: 99.5, currency: 'USD' })]} />)
    expect(screen.getByText('USD 99.50')).toBeInTheDocument()
  })

  it('renders quantity prefix when quantity > 1', () => {
    render(<SummaryList rows={[makeRow({ quantity: 3, serviceName: 'Bag' })]} />)
    expect(screen.getByText('3x Bag')).toBeInTheDocument()
  })

  it('preserves seat designators when title-casing service names', () => {
    render(<SummaryList rows={[makeRow({ serviceName: 'seat 12a upgrade' })]} />)

    expect(screen.getByText('Seat 12A Upgrade')).toBeInTheDocument()
  })

  it('renders bound segment as pill', () => {
    render(<SummaryList rows={[makeRow({ boundSegment: 'LHR-HEL' })]} />)
    expect(screen.getAllByText('LHR-HEL').length).toBeGreaterThanOrEqual(1)
  })

  it('renders code as link when codeHref is provided', () => {
    render(<SummaryList rows={[makeRow({ code: 'MEAL', codeHref: 'https://example.com' })]} />)
    expect(screen.getByRole('link', { name: 'Meal' })).toHaveAttribute('href', 'https://example.com')
  })

  it('renders code as span when no codeHref', () => {
    render(<SummaryList rows={[makeRow({ code: 'MEAL', codeHref: undefined })]} />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getAllByText('Meal').length).toBeGreaterThanOrEqual(1)
  })

  it('renders empty table body when rows is empty', () => {
    render(<SummaryList rows={[]} />)
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument()
  })


  it('sorts by price (numeric comparison branch)', () => {
    const r1 = makeRow({ id: 'r1', price: 100 })
    const r2 = makeRow({ id: 'r2', price: 20, passengerName: 'Jane Smith' })
    render(<SummaryList rows={[r1, r2]} />)
    fireEvent.click(screen.getByLabelText('Sort by price ascending'))
    const prices = screen.getAllByText(/EUR \d+\.00/)
    expect(prices[0].textContent).toBe('EUR 20.00')
  })

  it('opens delete popup and confirms single delete', async () => {
    const onDelete = jest.fn().mockResolvedValue(undefined)
    render(<SummaryList rows={rows} onDelete={onDelete} />)

    fireEvent.click(screen.getByLabelText('Delete John Doe'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Delete'))

    await act(async () => {
      await Promise.resolve()
    })

    expect(onDelete).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }))
  })

  it('closes delete popup on Escape key', () => {
    render(<SummaryList rows={rows} onDelete={jest.fn()} />)

    fireEvent.click(screen.getByLabelText('Delete John Doe'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens bulk delete popup and confirms bulk delete', async () => {
    const onBulkDelete = jest.fn().mockResolvedValue(undefined)
    render(
      <SummaryList
        rows={rows}
        selectedIds={['r1', 'r2']}
        onSelectionChange={jest.fn()}
        onBulkDelete={onBulkDelete}
        bulkDeleteRequestToken={1}
      />,
    )

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Delete'))

    await act(async () => {
      await Promise.resolve()
    })

    expect(onBulkDelete).toHaveBeenCalled()
  })

  it('disables delete action for paid rows', () => {
    render(
      <SummaryList
        rows={[makeRow({ id: 'rPaid', paymentStatus: 'paid' as any })]}
      />,
    )

    expect(screen.getByLabelText('Delete John Doe')).toBeDisabled()
  })

  it('disables actions for non-local rows in manage-order flow', () => {
    const { useIsManageOrderFlow } = require('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow')
    ;(useIsManageOrderFlow as jest.Mock).mockReturnValue(true)

    render(<SummaryList rows={[makeRow({ id: 'normal-service' })]} />)

    expect(screen.getByLabelText('Edit John Doe')).toBeDisabled()
    expect(screen.getByLabelText('Delete John Doe')).toBeDisabled()
  })

  it('calls provided onEdit callback and onEditScroll when edit icon is clicked', () => {
    const onEdit = jest.fn()
    const onEditScroll = jest.fn()

    render(<SummaryList rows={rows} onEdit={onEdit} onEditScroll={onEditScroll} />)

    fireEvent.click(screen.getByLabelText('Edit John Doe'))

    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }))
    expect(onEditScroll).toHaveBeenCalled()
  })

  it('handles seat row edit through store path when onEdit is not provided', () => {
    const onEditScroll = jest.fn()
    const seatRow = makeRow({
      id: 'seat-1',
      rowType: 'seat',
      serviceCategory: 'Seat',
      serviceName: 'Paid Seat (12A)',
      code: 'RQST',
      type: 'seat',
    })

    render(<SummaryList rows={[seatRow]} onEditScroll={onEditScroll} />)

    fireEvent.click(screen.getByLabelText('Edit John Doe'))

    expect(mockSetActiveStep).toHaveBeenCalled()
    expect(mockSetUpdateSeatFlightId).toHaveBeenCalledWith('FLT001')
    expect(mockEditAncillaryFromSummary).toHaveBeenCalled()
    expect(onEditScroll).toHaveBeenCalled()
  })

  it('uses retrieve-order passenger fallback when editing a seat in manage-order flow', () => {
    const { useIsManageOrderFlow } = require('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow')
    const { useGlobalStore } = require('@/common/store/store/globalStore')
    const { useAncillaryStore } = require('@/modules/prime-booking/components/ancillaries/store/ancillary.store')
    ;(useIsManageOrderFlow as jest.Mock).mockReturnValue(true)
    ;(useGlobalStore as jest.Mock).mockImplementation((selector: any) =>
      selector({
        ...globalStoreState,
        retrieveOrderDetails: {
          response: {
            passengers: [
              {
                id: 'PAX001',
                passengerTypeCode: 'ADT',
                identityDetails: { title: 'Mr', firstName: 'John', lastName: 'Doe' },
              },
            ],
          },
        },
      }),
    )
    ;(useAncillaryStore as jest.Mock).mockReturnValue({
      serviceCatalogue: { serviceTypeLevelMap: {} },
      editAncillaryFromSummary: mockEditAncillaryFromSummary,
      passengers: [],
      flightDetailsToLevelMap: {},
      flightDetailsMap: { FLT001: { flightId: 'FLT001', boundIndex: 0, label: 'LHR-HEL' } },
      hasInitialized: false,
    })

    render(
      <SummaryList
        rows={[makeRow({ id: 'seat-mo', rowType: 'seat', type: 'seat', serviceCategory: 'Seat', code: 'RQST' })]}
      />,
    )

    fireEvent.click(screen.getByLabelText('Edit John Doe'))

    expect(mockEditAncillaryFromSummary).toHaveBeenCalledWith(
      expect.objectContaining({
        passengers: [expect.objectContaining({ id: 'PAX001', firstName: 'John', lastName: 'Doe' })],
        flightDetails: [expect.objectContaining({ flightId: 'FLT001' })],
      }),
    )
    expect(mockSetActiveStep).not.toHaveBeenCalled()
  })

  it('edits bound-level services using the bound flight and retrieve-order passenger fallback', () => {
    const { useGlobalStore } = require('@/common/store/store/globalStore')
    const { useAncillaryStore } = require('@/modules/prime-booking/components/ancillaries/store/ancillary.store')
    ;(useGlobalStore as jest.Mock).mockImplementation((selector: any) =>
      selector({
        ...globalStoreState,
        retrieveOrderDetails: {
          response: {
            passengers: [
              {
                id: 'PAX009',
                passengerTypeCode: 'ADT',
                identityDetails: { firstName: 'Alex', lastName: 'Stone' },
              },
            ],
          },
        },
      }),
    )
    ;(useAncillaryStore as jest.Mock).mockReturnValue({
      serviceCatalogue: {
        serviceTypeLevelMap: { Baggage: 'Bound' },
        serviceTypeCategoryMap: { Baggage: ['Checked Bag'] },
      },
      editAncillaryFromSummary: mockEditAncillaryFromSummary,
      passengers: [],
      flightDetailsToLevelMap: {
        Bound: [
          { flightId: '*', boundIndex: 0, origin: 'LHR', destination: 'HEL', label: 'LHR-HEL' },
        ],
      },
      flightDetailsMap: {},
      hasInitialized: false,
    })

    render(
      <SummaryList
        rows={[
          makeRow({
            id: 'svc-bound',
            passengerName: 'Fallback',
            passengerId: 'PAX009',
            flightId: '*',
            type: 'Baggage',
            serviceCategory: 'Baggage',
            originalService: {
              id: 'B1',
              passengerId: 'PAX009',
              flightId: '*',
              boundIndex: 0,
              type: 'Baggage',
              serviceCategory: '',
            } as any,
          }),
        ]}
      />,
    )

    fireEvent.click(screen.getByLabelText('Edit Fallback'))

    expect(mockEditAncillaryFromSummary).toHaveBeenCalledWith(
      expect.objectContaining({
        serviceType: 'Baggage',
        serviceCategory: 'Checked Bag',
        passengers: [expect.objectContaining({ id: 'PAX009', firstName: 'Alex', lastName: 'Stone' })],
        flightDetails: [expect.objectContaining({ boundIndex: 0 })],
      }),
    )
  })

  it('falls back to a minimal flight object when no mapped service flight exists', () => {
    const { useAncillaryStore } = require('@/modules/prime-booking/components/ancillaries/store/ancillary.store')
    ;(useAncillaryStore as jest.Mock).mockReturnValue({
      serviceCatalogue: {
        serviceTypeLevelMap: { Meal: 'Segment' },
        serviceTypeCategoryMap: {},
      },
      editAncillaryFromSummary: mockEditAncillaryFromSummary,
      passengers: [],
      flightDetailsToLevelMap: { Segment: [] },
      flightDetailsMap: {},
      hasInitialized: false,
    })

    render(
      <SummaryList
        rows={[
          makeRow({
            id: 'svc-fallback-flight',
            passengerName: 'Fallback User',
            passengerId: 'PAX404',
            flightId: 'FLT404',
            type: 'Meal',
            originalService: {
              id: 'M404',
              passengerId: 'PAX404',
              flightId: 'FLT404',
              boundIndex: 3,
              type: 'Meal',
              serviceCategory: '',
            } as any,
          }),
        ]}
      />,
    )

    fireEvent.click(screen.getByLabelText('Edit Fallback User'))

    expect(mockEditAncillaryFromSummary).toHaveBeenCalledWith(
      expect.objectContaining({
        serviceCategory: '',
        passengers: [expect.objectContaining({ id: 'PAX404', firstName: '', lastName: '' })],
        flightDetails: [expect.objectContaining({ flightId: 'FLT404', boundIndex: 3 })],
      }),
    )
  })

  it('enables actions for local pending service rows in manage-order flow', () => {
    const { useIsManageOrderFlow } = require('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow')
    ;(useIsManageOrderFlow as jest.Mock).mockReturnValue(true)

    const { useGlobalStore } = require('@/common/store/store/globalStore')
    ;(useGlobalStore as jest.Mock).mockImplementation((selector: any) =>
      selector({
        ...globalStoreState,
        pendingAdditionServices: [{ id: 'SVC_LOCAL_2', passengerId: 'PAX001', flightId: 'FLT001' }],
      }),
    )

    const localPending = makeRow({
      id: 'pending-SVC_LOCAL_2__PAX001__FLT001',
      rowType: 'service',
      originalService: {
        id: 'SVC_LOCAL_2',
        passengerId: 'PAX001',
        flightId: 'FLT001',
        boundIndex: 0,
        serviceCategory: 'Meals',
        name: 'Hot Meal',
        unitCapping: 0,
        serviceCapping: 0,
        oncePerPassengerPerFlight: false,
        quantity: 1,
        price: 10,
        quota: null,
        type: 'meal',
      } as any,
    })

    render(<SummaryList rows={[localPending]} />)

    expect(screen.getByLabelText('Edit John Doe')).not.toBeDisabled()
    expect(screen.getByLabelText('Delete John Doe')).not.toBeDisabled()
  })

  it('disables both edit and delete actions when disableActions is true', () => {
    render(<SummaryList rows={rows} disableActions />)

    expect(screen.getByLabelText('Edit John Doe')).toBeDisabled()
    expect(screen.getByLabelText('Delete John Doe')).toBeDisabled()
  })

  it('does not call onEdit in manage-order flow for non-local row', () => {
    const { useIsManageOrderFlow } = require('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow')
    ;(useIsManageOrderFlow as jest.Mock).mockReturnValue(true)
    const onEdit = jest.fn()

    render(<SummaryList rows={[makeRow({ id: 'non-local' })]} onEdit={onEdit} />)

    fireEvent.click(screen.getByLabelText('Edit John Doe'))

    expect(onEdit).not.toHaveBeenCalled()
  })

  it('enables actions for local pending seat rows in manage-order flow', () => {
    const { useIsManageOrderFlow } = require('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow')
    ;(useIsManageOrderFlow as jest.Mock).mockReturnValue(true)

    const { useGlobalStore } = require('@/common/store/store/globalStore')
    ;(useGlobalStore as jest.Mock).mockImplementation((selector: any) =>
      selector({
        ...globalStoreState,
        pendingAdditionSeats: [{ flightID: 'FLT001', seat: [] }],
      }),
    )

    const localSeat = makeRow({
      id: 'seat-local',
      rowType: 'seat',
      seatId: '',
      serviceCategory: 'Seat',
      type: 'seat',
    })

    render(<SummaryList rows={[localSeat]} />)

    expect(screen.getByLabelText('Edit John Doe')).not.toBeDisabled()
    expect(screen.getByLabelText('Delete John Doe')).not.toBeDisabled()
  })

  it('shows paid delete tooltip text for paid rows', () => {
    render(<SummaryList rows={[makeRow({ id: 'rPaid', paymentStatus: 'paid' as any })]} />)

    expect(screen.getByLabelText('Delete John Doe')).toHaveAttribute('title', 'Cannot delete purchased services')
  })

  it('shows manage-order restriction tooltip for non-local rows', () => {
    const { useIsManageOrderFlow } = require('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow')
    ;(useIsManageOrderFlow as jest.Mock).mockReturnValue(true)

    render(<SummaryList rows={[makeRow({ id: 'non-local-restricted' })]} />)

    expect(screen.getByLabelText('Delete John Doe')).toHaveAttribute(
      'title',
      'Only locally added services can be edited or deleted in Manage Order',
    )
  })

  it('renders bulk delete confirmation copy for multiple selected rows', () => {
    render(
      <SummaryList
        rows={rows}
        selectedIds={['r1', 'r2']}
        onSelectionChange={jest.fn()}
        onBulkDelete={jest.fn()}
        bulkDeleteRequestToken={1}
      />,
    )

    expect(screen.getByText(/all the items\s*\?/i)).toBeInTheDocument()
  })

  it('keeps bulk delete dialog open when onBulkDelete is not provided', async () => {
    render(
      <SummaryList
        rows={rows}
        selectedIds={['r1', 'r2']}
        onSelectionChange={jest.fn()}
        bulkDeleteRequestToken={1}
      />,
    )

    fireEvent.click(screen.getByText('Delete'))

    await act(async () => {
      await Promise.resolve()
    })

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('closes the delete popup when cancel is clicked', () => {
    render(<SummaryList rows={rows} onDelete={jest.fn()} />)

    fireEvent.click(screen.getByLabelText('Delete John Doe'))
    fireEvent.click(screen.getByText('Cancel'))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps the delete popup open while a delete is still confirming', async () => {
    let resolveDelete: (() => void) | undefined
    const onDelete = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveDelete = resolve
        }),
    )

    render(<SummaryList rows={rows} onDelete={onDelete} />)

    fireEvent.click(screen.getByLabelText('Delete John Doe'))
    fireEvent.click(screen.getByText('Delete'))

    expect(screen.getByText('Deleting...')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Cancel'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await act(async () => {
      resolveDelete?.()
      await Promise.resolve()
    })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders the empty filtered-state message when filters remove all rows', () => {
    mockSummaryFilter.mockImplementationOnce(({ onFilteredRowsChange }: any) => {
      React.useEffect(() => {
        onFilteredRowsChange([])
      }, [onFilteredRowsChange])

      return null
    })

    render(<SummaryList rows={rows} />)

    expect(screen.getByText('No records found for the selected filters.')).toBeInTheDocument()
  })

  it('does not open bulk delete popup when no rows are selected', () => {
    render(
      <SummaryList
        rows={rows}
        selectedIds={[]}
        onSelectionChange={jest.fn()}
        onBulkDelete={jest.fn()}
        bulkDeleteRequestToken={1}
      />,
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
