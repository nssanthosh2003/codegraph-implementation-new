import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { ServiceInfo } from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/ServiceInfo'

const mockSetOrderConfirmationSeatSelection = jest.fn()
const mockUseIsManageOrderFlow = jest.fn(() => false)

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: () => ({ locale: 'en-GB' }),
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: (selector?: (state: { setOrderConfirmationSeatSelection: typeof mockSetOrderConfirmationSeatSelection }) => unknown) => {
    const state = { setOrderConfirmationSeatSelection: mockSetOrderConfirmationSeatSelection }
    return selector ? selector(state) : state
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: (selector?: (state: { serviceCatalogue: null }) => unknown) => {
    const state = { serviceCatalogue: null }
    return selector ? selector(state) : state
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow', () => ({
  useIsManageOrderFlow: () => mockUseIsManageOrderFlow(),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`}>{variant}</span>,
  Toaster: ({ content, showToaster }: { content: string; showToaster: boolean }) =>
    showToaster ? <div data-testid="toaster">{content}</div> : null,
}))

jest.mock(
  '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/ServiceInfo.css',
  () => ({
    serviceInfoContainer: 'serviceInfoContainer',
    passengerListPanel: 'passengerListPanel',
    passengerCard: 'passengerCard',
    selectedCard: 'selectedCard',
    passengerInfo: 'passengerInfo',
    passengerName: 'passengerName',
    passengerNameSelected: 'passengerNameSelected',
    passengerTypeBadge: 'passengerTypeBadge',
    frequentFlyerCard: 'frequentFlyerCard',
    fareFamilyCode: 'fareFamilyCode',
    fareFamilyCodeSelected: 'fareFamilyCodeSelected',
    servicesPanel: 'servicesPanel',
    categorySection: 'categorySection',
    categoryHeader: 'categoryHeader',
    categoryTitle: 'categoryTitle',
    categoryContent: 'categoryContent',
    serviceItemsWrapper: 'serviceItemsWrapper',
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

function makeOrderConfirmation(overrides: Record<string, unknown> = {}) {
  return {
    paymentStatus: 'Pending',
    fareSummary: { currencyCode: 'EUR' },
    passenger: {
      p1: { passengerTypeCode: 'ADT', title: 'MR', firstName: 'JOHN', lastName: 'DOE' },
      p2: { passengerTypeCode: 'CHD', title: 'MISS', firstName: 'JANE', lastName: 'DOE' },
    },
    frequentFlyerCards: [{ travelerId: 'p1', companyCode: 'AY', cardNumber: '992003172079000' }],
    servicesTab: {
      services: [
        { categoryType: 'Baggage', serviceName: 'Extra Bag', count: 1, travelerId: 'p1', flightIds: ['flight-1'], status: 'Confirmed', statusCode: 'KK', price: 50 },
        { categoryType: 'Meal', serviceName: 'Vegetarian Meal', count: 1, travelerId: 'p1', flightIds: ['flight-1'], paymentStatus: 'Paid', price: 12 },
        { categoryType: 'Wifi', serviceName: 'Onboard Wifi', count: 1, travelerId: 'p1', flightIds: ['flight-1'], paymentStatus: 'Pending', price: 9 },
        { categoryType: 'Baggage', serviceName: 'Child Bag', count: 1, travelerId: 'p2', flightIds: ['flight-1'], status: 'Confirmed', statusCode: 'KK', price: 20 },
      ],
    },
    ...overrides,
  }
}

function makeSegment(overrides: Record<string, unknown> = {}) {
  return {
    fareFamilyCode: 'EcoFlex',
    seat: [{ passengerId: 'p1', seatNumber: '14A', status: 'Confirmed', statusCode: 'KK', price: 0 }],
    ...overrides,
  }
}

describe('ServiceInfo', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseIsManageOrderFlow.mockReturnValue(false)
  })

  it('renders passengers, badges, fare family and selects the first passenger by default', () => {
    render(<ServiceInfo orderConfirmation={makeOrderConfirmation() as any} flightId="flight-1" segment={makeSegment() as any} />)

    expect(screen.getByRole('button', { name: 'Select passenger Mr. John Doe' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Select passenger Miss. Jane Doe' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('ADT 1')).toBeInTheDocument()
    expect(screen.getByText('CHD 1')).toBeInTheDocument()
    expect(screen.getAllByText('EcoFlex')).toHaveLength(2)
  })

  it('renders frequent flyer data on the selected passenger', () => {
    render(<ServiceInfo orderConfirmation={makeOrderConfirmation() as any} flightId="flight-1" segment={makeSegment() as any} />)

    expect(screen.getByText(/AY992....00/)).toBeInTheDocument()
    expect(screen.getByText('Mr. John Doe').getAttribute('title')).toContain('AY992003172079000')
  })

  it('changes the selected passenger on click and keyboard selection', () => {
    render(<ServiceInfo orderConfirmation={makeOrderConfirmation() as any} flightId="flight-1" segment={makeSegment() as any} />)

    const janeCard = screen.getByRole('button', { name: 'Select passenger Miss. Jane Doe' })
    fireEvent.keyDown(janeCard, { key: 'Enter' })
    expect(janeCard).toHaveAttribute('aria-pressed', 'true')

    const johnCard = screen.getByRole('button', { name: 'Select passenger Mr. John Doe' })
    fireEvent.keyDown(johnCard, { key: ' ' })
    expect(johnCard).toHaveAttribute('aria-pressed', 'true')
  })

  it('renders grouped services and the seat section for the selected passenger only', () => {
    render(<ServiceInfo orderConfirmation={makeOrderConfirmation() as any} flightId="flight-1" segment={makeSegment() as any} />)

    expect(screen.getAllByText('Bags').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Meals').length).toBeGreaterThan(0)
    expect(screen.getByText('Travel Extras')).toBeInTheDocument()
    expect(screen.getByText('1x Extra Bag')).toBeInTheDocument()
    expect(screen.getByText('1x Vegetarian Meal')).toBeInTheDocument()
    expect(screen.getByText('1x Onboard Wifi')).toBeInTheDocument()
    expect(screen.queryByText('1x Child Bag')).not.toBeInTheDocument()
    expect(screen.getByText(/1x Seat \(14A\)/)).toBeInTheDocument()
  })

  it('renders empty category states and no seat selected when the passenger has no matching data', () => {
    render(
      <ServiceInfo
        orderConfirmation={makeOrderConfirmation({ servicesTab: { services: [] } }) as any}
        flightId="flight-1"
        segment={makeSegment({ seat: [] }) as any}
      />,
    )

    expect(screen.getByText('No Bags Selected')).toBeInTheDocument()
    expect(screen.getByText('No Meals Selected')).toBeInTheDocument()
    expect(screen.getByText('No Travel Extras Selected')).toBeInTheDocument()
    expect(screen.getByText('No Seat Selected')).toBeInTheDocument()
  })

  it('navigates to SeatsServices with baggage context when add service is enabled', () => {
    const onTabChange = jest.fn()
    render(
      <ServiceInfo
        orderConfirmation={makeOrderConfirmation() as any}
        flightId="flight-1"
        boundIndex={2}
        segment={makeSegment() as any}
        enableAddService
        onTabChange={onTabChange}
      />,
    )

    fireEvent.click(screen.getAllByRole('link')[0])

    expect(mockSetOrderConfirmationSeatSelection).toHaveBeenCalledWith({
      selectedPassengerId: 'p1',
      flightId: 'flight-1',
      boundIndex: 2,
      serviceMode: 'baggage',
    })
    expect(onTabChange).toHaveBeenCalledWith('SeatsServices')
  })

  it('navigates to SeatsServices with meals and extras modes from the matching actions', () => {
    const onTabChange = jest.fn()
    render(
      <ServiceInfo
        orderConfirmation={makeOrderConfirmation() as any}
        flightId="flight-1"
        segment={makeSegment() as any}
        enableAddService
        onTabChange={onTabChange}
      />,
    )

    const links = screen.getAllByRole('link')
    fireEvent.click(links[1])
    fireEvent.click(links[2])

    expect(mockSetOrderConfirmationSeatSelection).toHaveBeenNthCalledWith(1, expect.objectContaining({ serviceMode: 'meals' }))
    expect(mockSetOrderConfirmationSeatSelection).toHaveBeenNthCalledWith(2, expect.objectContaining({ serviceMode: 'extras' }))
    expect(onTabChange).toHaveBeenCalledTimes(2)
  })

  it('disables add-service actions when enableAddService is false', () => {
    const onTabChange = jest.fn()
    render(
      <ServiceInfo
        orderConfirmation={makeOrderConfirmation() as any}
        flightId="flight-1"
        segment={makeSegment() as any}
        enableAddService={false}
        onTabChange={onTabChange}
      />,
    )

    const links = screen.getAllByRole('link')
    links.forEach((link) => expect(link).toHaveAttribute('aria-disabled', 'true'))
    fireEvent.click(links[0])

    expect(mockSetOrderConfirmationSeatSelection).not.toHaveBeenCalled()
    expect(onTabChange).not.toHaveBeenCalled()
  })

  it('keeps add-service actions disabled for unsupported payment statuses', () => {
    render(
      <ServiceInfo
        orderConfirmation={makeOrderConfirmation({ paymentStatus: 'Created' }) as any}
        flightId="flight-1"
        segment={makeSegment() as any}
        enableAddService
      />,
    )

    expect(screen.getAllByRole('link')[0]).toHaveAttribute('aria-disabled', 'true')
  })

  it('renders safely when there are no passengers', () => {
    render(
      <ServiceInfo
        orderConfirmation={makeOrderConfirmation({ passenger: {} }) as any}
        flightId="flight-1"
        segment={makeSegment() as any}
      />,
    )

    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })
})
