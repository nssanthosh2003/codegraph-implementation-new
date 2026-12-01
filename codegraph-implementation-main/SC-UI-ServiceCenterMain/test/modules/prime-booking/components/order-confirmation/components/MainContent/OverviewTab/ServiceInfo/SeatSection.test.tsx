import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { SeatSection } from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/SeatSection'

const mockSetOrderConfirmationSeatSelection = jest.fn()
const mockUseIsManageOrderFlow = jest.fn(() => false)

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`}>{variant}</span>,
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: (selector?: (state: { setOrderConfirmationSeatSelection: typeof mockSetOrderConfirmationSeatSelection }) => unknown) => {
    const state = { setOrderConfirmationSeatSelection: mockSetOrderConfirmationSeatSelection }
    return selector ? selector(state) : state
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow', () => ({
  useIsManageOrderFlow: () => mockUseIsManageOrderFlow(),
}))

jest.mock(
  '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/ServiceInfo.css',
  () => ({
    categorySection: 'categorySection',
    categoryHeader: 'categoryHeader',
    categoryTitle: 'categoryTitle',
    categoryContent: 'categoryContent',
    serviceItem: 'serviceItem',
    serviceInfo: 'serviceInfo',
    serviceDetails: 'serviceDetails',
    serviceDescription: 'serviceDescription',
    serviceStatusPending: 'serviceStatusPending',
    serviceStatusPaid: 'serviceStatusPaid',
    serviceStatusIncluded: 'serviceStatusIncluded',
    serviceStatusConfirmed: 'serviceStatusConfirmed',
    unpaidService: 'unpaidService',
    addLink: 'addLink',
    addLinkDisabled: 'addLinkDisabled',
    noSeatText: 'noSeatText',
  }),
  { virtual: true },
)

const defaultProps = {
  seats: [],
  selectedPassengerId: 'p1',
  segmentSeats: [{ passengerId: 'p1', seatNumber: '14A', status: 'Confirmed', statusCode: 'KK', price: 50 }],
  currencyCode: 'EUR',
  locale: 'en',
  flightId: 'flight-1',
  boundIndex: 1,
  onTabChange: jest.fn(),
}

describe('SeatSection', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseIsManageOrderFlow.mockReturnValue(false)
  })

  it('renders the section title, action link and current seat details', () => {
    render(<SeatSection {...defaultProps} />)

    expect(screen.getAllByText('Seat').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: 'plus Seat' })).toHaveAttribute('aria-disabled', 'false')
    expect(screen.getByText('1x Seat (14A)')).toBeInTheDocument()
    expect(screen.getByText('• Confirmed')).toBeInTheDocument()
    expect(screen.getByTestId('icon-seat')).toBeInTheDocument()
  })

  it('renders included, paid and pending statuses from seat data', () => {
    const { rerender } = render(
      <SeatSection {...defaultProps} segmentSeats={[{ passengerId: 'p1', seatNumber: '14A', price: 0 }]} />,
    )
    expect(screen.getByText('• Included in Fare')).toBeInTheDocument()

    rerender(<SeatSection {...defaultProps} segmentSeats={[{ passengerId: 'p1', seatNumber: '14A', paymentStatus: 'Paid', price: 10 }]} />)
    expect(screen.getByText('• Paid')).toBeInTheDocument()

    rerender(<SeatSection {...defaultProps} segmentSeats={[{ passengerId: 'p1', seatNumber: '14A', paymentStatus: 'Pending', price: 10 }]} />)
    expect(screen.getByText('• Pending')).toBeInTheDocument()
  })

  it('renders no-seat state when there is no matching passenger seat', () => {
    render(<SeatSection {...defaultProps} selectedPassengerId="p2" />)

    expect(screen.getByText('No Seat Selected')).toBeInTheDocument()
  })

  it('renders no-seat state when no passenger is selected', () => {
    render(<SeatSection {...defaultProps} selectedPassengerId={null} />)

    expect(screen.getByText('No Seat Selected')).toBeInTheDocument()
  })

  it('navigates to SeatsServices only in create-order flow', () => {
    const onTabChange = jest.fn()
    render(<SeatSection {...defaultProps} onTabChange={onTabChange} />)

    fireEvent.click(screen.getByRole('link', { name: 'plus Seat' }))

    expect(onTabChange).toHaveBeenCalledWith('SeatsServices')
    expect(mockSetOrderConfirmationSeatSelection).not.toHaveBeenCalled()
  })

  it('stores explicit seat selection context in manage-order flow', () => {
    const onTabChange = jest.fn()
    mockUseIsManageOrderFlow.mockReturnValue(true)

    render(<SeatSection {...defaultProps} onTabChange={onTabChange} />)
    fireEvent.click(screen.getByRole('link', { name: 'plus Seat' }))

    expect(mockSetOrderConfirmationSeatSelection).toHaveBeenCalledWith({
      selectedPassengerId: 'p1',
      flightId: 'flight-1',
      boundIndex: 1,
      serviceMode: 'seats',
    })
    expect(onTabChange).toHaveBeenCalledWith('SeatsServices')
  })

  it('prevents navigation and selection changes when the seat link is disabled', () => {
    const onTabChange = jest.fn()
    render(<SeatSection {...defaultProps} onTabChange={onTabChange} isSeatLinkDisabled />)

    const link = screen.getByRole('link', { name: 'plus Seat' })
    expect(link).toHaveAttribute('aria-disabled', 'true')
    expect(link).toHaveAttribute('tabIndex', '-1')

    fireEvent.click(link)

    expect(mockSetOrderConfirmationSeatSelection).not.toHaveBeenCalled()
    expect(onTabChange).not.toHaveBeenCalled()
  })
})
