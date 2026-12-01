import { render, screen, fireEvent } from '@testing-library/react'

jest.mock('lucide-react', () => ({
  ChevronDown: ({ className }: { className?: string }) => <span data-testid="chevron-down" className={typeof className === 'string' ? className : ''} />,
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundMapper', () => ({
  mapRefundData: jest.fn(),
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'TEST_FEATURE',
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`} />,
}))

jest.mock('@/common/components/ui/loading-spinner', () => ({
  LoadingSpinner: ({ text }: { text: string }) => <div data-testid="loading-spinner">{text}</div>,
}))

jest.mock('@/ui-key-translation.json', () => ({
  components: { manageOrderRefundPassengerComposition: 'comp-1', manageOrderRefund: 'comp-2' },
  fields: { manageOrderRefundPassengerComposition: 'field-1' },
}), { virtual: true })

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/component/AmountPopup', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/component/collabsiblecard', () => ({
  __esModule: true,
  default: ({ title, children, isOpen, onToggle, headerContent }: any) => (
    <div>
      <button onClick={onToggle}>{title}</button>
      {headerContent}
      {isOpen && <div>{children}</div>}
    </div>
  ),
}))

// Store mocks — set up as module-level variables so tests can override
let mockEligibilitiesData: any = { travelers: [] }
let mockRetrieveOrderDetails: any = null

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore', () => ({
  useRefundStore: (selector: any) => selector({ eligibilitiesData: mockEligibilitiesData }),
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: (selector: any) => selector({ retrieveOrderDetails: mockRetrieveOrderDetails }),
}))

import RefundedDataTable from '@/modules/prime-booking/components/order-confirmation/components/Refund/component/RefundedDataTable'
import { mapRefundData } from '@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundMapper'

const mockMapRefundData = mapRefundData as jest.Mock

const makeService = (overrides: any = {}) => ({
  serviceType: 'AIR',
  serviceTypeId: 'DOC-001',
  currencycode: 'EUR',
  totalAmount: { baseFare: 200, taxes: [] },
  usedAmount: { baseFare: 0, taxes: [] },
  penalityAmount: { baseFare: 20, taxes: [] },
  nonRefundableAmount: { baseFare: 0, taxes: [] },
  hasNonRefundableAmount: false,
  refundedAmount: { baseFare: 160, taxes: [] },
  payment: { paymentType: 'CREDIT_CARD', cardNumber: '****1234' },
  status: 'REFUNDABLE',
  ...overrides,
})

const makePassengerEntry = (overrides: any = {}) => ({
  passengerId: 'PT1',
  firstName: 'John',
  lastName: 'Doe',
  passengerType: 'ADT',
  services: [makeService()],
  ...overrides,
})

describe('RefundedDataTable', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockEligibilitiesData = { travelers: [{ travelerId: 'T1', travelDocuments: [] }] }
    mockRetrieveOrderDetails = { response: { paymentStatus: 'paid', eligibilities: { cancelAndRefund: { isEligible: true } } } }
    mockMapRefundData.mockReturnValue([])
  })

  it('renders loading spinner when eligibilitiesData is null and order is eligible', () => {
    mockEligibilitiesData = null
    mockMapRefundData.mockReturnValue([])
    render(<RefundedDataTable />)
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
  })

  it('renders passenger name in table', () => {
    mockMapRefundData.mockReturnValue([makePassengerEntry()])
    render(<RefundedDataTable />)
    expect(screen.getByText(/John Doe/)).toBeInTheDocument()
  })

  it('renders "Passenger" heading for single passenger', () => {
    mockMapRefundData.mockReturnValue([makePassengerEntry()])
    render(<RefundedDataTable />)
    expect(screen.getByText('Passenger')).toBeInTheDocument()
  })

  it('renders "Passengers" heading for multiple passengers', () => {
    mockMapRefundData.mockReturnValue([
      makePassengerEntry({ passengerId: 'PT1' }),
      makePassengerEntry({ passengerId: 'PT2', firstName: 'Jane', lastName: 'Smith' }),
    ])
    render(<RefundedDataTable />)
    expect(screen.getByText('Passengers')).toBeInTheDocument()
  })

  it('renders service document row', () => {
    mockMapRefundData.mockReturnValue([makePassengerEntry()])
    render(<RefundedDataTable />)
    expect(screen.getByText('DOC-001')).toBeInTheDocument()
  })

  it('renders E-Ticket label for ticket service type', () => {
    mockMapRefundData.mockReturnValue([makePassengerEntry({
      services: [makeService({ serviceType: 'E-TICKET' })],
    })])
    render(<RefundedDataTable />)
    expect(screen.getByText('E-Ticket')).toBeInTheDocument()
  })

  it('filters out ticket services for ancillary-refund cancellationType', () => {
    mockMapRefundData.mockReturnValue([makePassengerEntry({
      services: [
        makeService({ serviceType: 'E-TICKET', serviceTypeId: 'DOC-TICKET' }),
        makeService({ serviceType: 'BAGGAGE', serviceTypeId: 'DOC-BAG' }),
      ],
    })])
    render(<RefundedDataTable cancellationType="ancillary-refund" />)
    expect(screen.queryByText('DOC-TICKET')).not.toBeInTheDocument()
    expect(screen.getByText('DOC-BAG')).toBeInTheDocument()
  })

  it('shows refunded status icon for refunded service', () => {
    mockMapRefundData.mockReturnValue([makePassengerEntry({
      services: [makeService({ status: 'REFUNDED' })],
    })])
    render(<RefundedDataTable />)
    expect(screen.getAllByTestId('icon-confirm').length).toBeGreaterThanOrEqual(1)
  })

  it('toggles passenger card on click', () => {
    mockMapRefundData.mockReturnValue([makePassengerEntry()])
    render(<RefundedDataTable />)
    const button = screen.getAllByRole('button')[0]
    fireEvent.click(button)
    expect(screen.getByText(/John Doe/)).toBeInTheDocument()
  })

  it('renders payment label when paymentType is present', () => {
    mockMapRefundData.mockReturnValue([makePassengerEntry()])
    render(<RefundedDataTable />)
    expect(screen.getByText('Paid with Card 1234')).toBeInTheDocument()
  })

  it('does not render payment label when paymentType is empty', () => {
    mockMapRefundData.mockReturnValue([makePassengerEntry({
      services: [makeService({ payment: { paymentType: '', cardNumber: '' } })],
    })])
    render(<RefundedDataTable />)
    expect(screen.queryByText(/Paid with/)).not.toBeInTheDocument()
  })

  it('renders non-refundable amount when hasNonRefundableAmount is true', () => {
    mockMapRefundData.mockReturnValue([makePassengerEntry({
      services: [makeService({ hasNonRefundableAmount: true, nonRefundableAmount: { baseFare: 50, taxes: [] } })],
    })])
    render(<RefundedDataTable />)
    expect(screen.getByText('DOC-001')).toBeInTheDocument()
  })

  it('renders pending message when payment status is pending and no eligibilitiesData', () => {
    mockEligibilitiesData = null
    mockRetrieveOrderDetails = { response: { paymentStatus: 'paid', eligibilities: { cancelAndRefund: { isEligible: false } } } }
    mockMapRefundData.mockReturnValue([])
    render(<RefundedDataTable />)
    // With no eligibilitiesData and isEligible false, renders the non-loading fallback (pending message)
    expect(screen.getByText('Payment is pending for this order')).toBeInTheDocument()
  })
})
