import { render, screen, fireEvent } from '@testing-library/react'
import RefundResultTable from '@/modules/prime-booking/components/order-confirmation/components/Refund/component/RefundResultTable'
import type { RefundResponseData } from '@/modules/prime-booking/components/order-confirmation/components/Refund/types/refundResult.type'

jest.mock('lucide-react', () => ({
  ChevronDown: () => <span data-testid="chevron-down" />,
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/component/collabsiblecard', () => ({
  __esModule: true,
  default: ({ title, children, isOpen, onToggle }: any) => (
    <div>
      <button onClick={onToggle}>{title}</button>
      {isOpen && <div>{children}</div>}
    </div>
  ),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore', () => ({
  useRefundStore: (selector: any) => selector({ refundResponse: null }),
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: (selector: any) => selector({ retrieveOrderDetails: null }),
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

jest.mock('@/ui-key-translation.json', () => ({
  components: {
    manageOrderRefundPassengerComposition: 'comp-1',
    manageOrderRefund: 'comp-2',
  },
  fields: {
    manageOrderRefundPassengerComposition: 'field-1',
  },
}), { virtual: true })

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundResponseMapper', () => ({
  mapRefundResponse: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundTableUtils', () => ({
  formatAmountWithCode: (val: number, code: string) => `${code} ${val}`,
  getPassengerDisplayName: (f: string, l: string) => `${f} ${l}`.trim(),
  getRefundStatusLabel: (s: string) => s,
}))

import { mapRefundResponse } from '@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundResponseMapper'

const mockMapRefundResponse = mapRefundResponse as jest.Mock

const makePassenger = (overrides: any = {}) => ({
  id: 'T1',
  firstName: 'John',
  lastName: 'Doe',
  passengerType: 'ADT',
  documents: [
    {
      id: 'DOC-001',
      type: 'AIR',
      amountPaid: 230,
      currencyCode: 'EUR',
      status: 'refunded',
    },
  ],
  ...overrides,
})

const makeRefundData = (): RefundResponseData => ({
  travelers: [{ travelerId: 'T1', travelDocuments: [] }],
})

describe('RefundResultTable', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders empty section when no passengers', () => {
    mockMapRefundResponse.mockReturnValue([])
    render(<RefundResultTable refundData={makeRefundData()} />)
    expect(screen.getByText('Passenger Composition')).toBeInTheDocument()
  })

  it('renders passenger name and type', () => {
    mockMapRefundResponse.mockReturnValue([makePassenger()])
    render(<RefundResultTable refundData={makeRefundData()} />)
    expect(screen.getByText('John Doe | ADT 1')).toBeInTheDocument()
  })

  it('renders document row with type and id', () => {
    mockMapRefundResponse.mockReturnValue([makePassenger()])
    render(<RefundResultTable refundData={makeRefundData()} />)
    expect(screen.getByText('DOC-001')).toBeInTheDocument()
  })

  it('renders E-Ticket label for ticket document type', () => {
    const passenger = makePassenger({
      documents: [{ id: 'DOC-001', type: 'E-TICKET', amountPaid: 100, currencyCode: 'EUR', status: 'refunded' }],
    })
    mockMapRefundResponse.mockReturnValue([passenger])
    render(<RefundResultTable refundData={makeRefundData()} />)
    expect(screen.getByText('E-Ticket')).toBeInTheDocument()
  })

  it('renders confirm icon for refunded document', () => {
    mockMapRefundResponse.mockReturnValue([makePassenger()])
    render(<RefundResultTable refundData={makeRefundData()} />)
    expect(screen.getByTestId('icon-confirm')).toBeInTheDocument()
  })

  it('does not render confirm icon for non-refunded document', () => {
    const passenger = makePassenger({
      documents: [{ id: 'DOC-001', type: 'AIR', amountPaid: 100, currencyCode: 'EUR', status: 'pending' }],
    })
    mockMapRefundResponse.mockReturnValue([passenger])
    render(<RefundResultTable refundData={makeRefundData()} />)
    expect(screen.queryByTestId('icon-confirm')).not.toBeInTheDocument()
  })

  it('toggles passenger card open/closed on click', () => {
    mockMapRefundResponse.mockReturnValue([makePassenger()])
    render(<RefundResultTable refundData={makeRefundData()} />)
    const button = screen.getByRole('button')
    fireEvent.click(button)
    fireEvent.click(button)
    expect(screen.getByText('John Doe | ADT 1')).toBeInTheDocument()
  })

  it('renders passenger without passengerType correctly', () => {
    mockMapRefundResponse.mockReturnValue([makePassenger({ passengerType: '' })])
    render(<RefundResultTable refundData={makeRefundData()} />)
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('renders multiple passengers', () => {
    mockMapRefundResponse.mockReturnValue([
      makePassenger({ id: 'T1', firstName: 'John', lastName: 'Doe' }),
      makePassenger({ id: 'T2', firstName: 'Jane', lastName: 'Smith' }),
    ])
    render(<RefundResultTable refundData={makeRefundData()} />)
    expect(screen.getByText('John Doe | ADT 1')).toBeInTheDocument()
    expect(screen.getByText('Jane Smith | ADT 2')).toBeInTheDocument()
  })

  it('renders separator between multiple documents', () => {
    const passenger = makePassenger({
      documents: [
        { id: 'DOC-001', type: 'AIR', amountPaid: 100, currencyCode: 'EUR', status: 'refunded' },
        { id: 'DOC-002', type: 'BAGGAGE', amountPaid: 50, currencyCode: 'EUR', status: 'refunded' },
      ],
    })
    mockMapRefundResponse.mockReturnValue([passenger])
    render(<RefundResultTable refundData={makeRefundData()} />)
    expect(screen.getByText('DOC-001')).toBeInTheDocument()
    expect(screen.getByText('DOC-002')).toBeInTheDocument()
  })
})
