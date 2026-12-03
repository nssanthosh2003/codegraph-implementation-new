import { render, screen } from '@testing-library/react'

import Space from '@/common/components/Space/Space'

const mockStore = {
  isCartOpen: false,
  setCartOpen: jest.fn(),
  isRecommendationOpen: false,
  setRecommendationOpen: jest.fn(),
  isSmartpadOpen: false,
  setSmartpadOpen: jest.fn(),
  retrieveOrderDetails: undefined as unknown,
  bounds: [],
}

const mockNewStore = {
  activeStep: 'flights',
  retrieveOrderDetails: undefined as unknown,
}

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: () => mockStore,
}))

jest.mock('@/common/store/store/globalStore', () => ({
  BookingStep: { ManageOrder: 'manage-order' },
  useGlobalStore: (selector: (state: typeof mockNewStore) => unknown) => selector(mockNewStore),
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (_key: string, fallback: string) => fallback,
  }),
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}))

jest.mock('@/common/components/cart-component/custom-icons', () => ({
  ShoppingCartIcon: () => <span data-testid="cart-icon" />,
  CloseWhiteIcon: () => <span data-testid="close-icon" />,
  SplitSceneIcon: () => <span data-testid="split-icon" />,
  SmartPadIcon: () => <span data-testid="smartpad-icon" />,
}))

describe('Space', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockStore.retrieveOrderDetails = undefined
    mockNewStore.activeStep = 'flights'
    mockNewStore.retrieveOrderDetails = undefined
  })

  it('shows the create-order PNR from the wrapped retrieve response', () => {
    mockStore.retrieveOrderDetails = { response: { pnrId: 'CREATE1' } }

    render(<Space />)

    expect(screen.getByText('CREATE1')).toBeInTheDocument()
  })

  it('shows the manage-order PNR from the direct retrieve response', () => {
    mockStore.retrieveOrderDetails = { response: { pnrId: 'STALECREATE' } }
    mockNewStore.activeStep = 'manage-order'
    mockNewStore.retrieveOrderDetails = { pnrId: 'MANAGE1' }

    render(<Space />)

    expect(screen.getByText('MANAGE1')).toBeInTheDocument()
    expect(screen.queryByText('STALECREATE')).not.toBeInTheDocument()
  })

  it('shows the localized fallback before an order is retrieved', () => {
    render(<Space />)

    expect(screen.getByText('Order 1')).toBeInTheDocument()
  })

  it('updates the label when retrieve-order data arrives', () => {
    mockNewStore.activeStep = 'manage-order'
    const { rerender } = render(<Space />)

    mockNewStore.retrieveOrderDetails = { pnrId: 'LATEPNR' }
    rerender(<Space />)

    expect(screen.getByText('LATEPNR')).toBeInTheDocument()
    expect(screen.queryByText('Order 1')).not.toBeInTheDocument()
  })
})
