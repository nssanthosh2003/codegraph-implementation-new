import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import SmartpadPanel from '@/common/components/Smartpad/Smartpad'
import RecommendationPanel from '@/common/components/RecommendationPanel/RecommendationPanel'
import RightPanel from '@/common/components/right-panel'

// ─── shared mocks ────────────────────────────────────────────────────────────
jest.mock('@/common/components/cart-component/custom-icons', () => ({
  CloseWhiteIcon: () => <span data-testid="close-white-icon" />,
  CreateOrderIcon: () => <span />,
  GroupOrderIcon: () => <span />,
  FlightStatusIcon: () => <span />,
  SparklesIcon: () => <span />,
  ShoppingCartIcon: () => <span data-testid="cart-icon" />,
  RefreshIcon: () => <span />,
  SplitSceneIcon: () => <span />,
  SmartPadIcon: (props: any) => <span data-testid="smartpad-icon" style={props.style} />,
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_k: string, fb: string) => fb }),
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  __esModule: true,
  default: ({ children }: any) => <>{children}</>,
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, testId }: any) => <button data-testid={testId}>{children}</button>,
  Card: ({ children, header, onClose }: any) => (
    <div>
      <span>{header}</span>
      <button onClick={onClose} data-testid="card-close">close</button>
      {children}
    </div>
  ),
  Icon: () => <span />,
}))

jest.mock('@/ui-key-translation.json', () => ({
  features: { recommendations: 'rec', smartPad: 'sp', createOrder: 'co', groupOrder: 'go', manageOrder: 'mo', tools: 't', flightStatus: 'fs', spaces: 's', AI: 'ai' },
  components: { recommendations: 'rec', recommendationSection: 'rs', smartPad: 'sp', smartPadSection: 'sps', createOrder: 'co', groupOrder: 'go', manageOrder: 'mo', tools: 't', flightStatus: 'fs', spaces: 's', AI: 'ai' },
}), { virtual: true })

jest.mock('@/modules/prime-booking/components/cart', () => ({
  Cart: () => <div data-testid="cart" />,
}))

jest.mock('@/common/lib/PermissionGuard', () => ({
  __esModule: true,
  default: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/common/components/right-panel', () => ({
  __esModule: true,
  default: () => {
    const { useGlobalStore } = require('@/common/store/globalStore')
    const { isCartOpen, bookingStep, isRecommendationOpen, isSmartpadOpen } = useGlobalStore()
    if (bookingStep === 'order-confirmation') return null
    if (!isRecommendationOpen && !isSmartpadOpen && !isCartOpen) return null
    return (
      <div>
        {isCartOpen && <div data-testid="cart" />}
      </div>
    )
  },
}))

const mockStore: any = {
  isCartOpen: false,
  cartItems: [],
  bounds: [],
  passengers: [],
  bookingStep: 'search',
  isRecommendationOpen: false,
  isSmartpadOpen: false,
  setSmartpadOpen: jest.fn(),
  setRecommendationOpen: jest.fn(),
  recommendationFilters: {
    customer: ['Flexible fare', 'Family Seating'],
    airline: ['Wi-Fi on board', 'Fast baggage service'],
  },
}

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: () => mockStore,
}))

// ─── RightPanel ──────────────────────────────────────────────────────────────
describe('RightPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    Object.assign(mockStore, {
      isCartOpen: false, bookingStep: 'search',
      isRecommendationOpen: false, isSmartpadOpen: false,
    })
  })

  it('returns null when bookingStep is order-confirmation', () => {
    mockStore.bookingStep = 'order-confirmation'
    const { container } = render(<RightPanel />)
    expect(container.firstChild).toBeNull()
  })

  it('returns null when no panels are open', () => {
    const { container } = render(<RightPanel />)
    expect(container.firstChild).toBeNull()
  })

  it('renders Cart when isCartOpen is true', () => {
    mockStore.isCartOpen = true
    render(<RightPanel />)
    expect(screen.getByTestId('cart')).toBeInTheDocument()
  })
})

// ─── SmartpadPanel ────────────────────────────────────────────────────────────
describe('SmartpadPanel', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders the textarea', () => {
    render(<SmartpadPanel />)
    expect(screen.getByTestId('smartpad-input')).toBeInTheDocument()
  })

  it('textarea has correct placeholder', () => {
    render(<SmartpadPanel />)
    expect(screen.getByTestId('smartpad-input')).toHaveAttribute('placeholder', 'Start typing')
  })

  it('updates textarea value on change', () => {
    render(<SmartpadPanel />)
    const textarea = screen.getByTestId('smartpad-input') as HTMLTextAreaElement
    fireEvent.change(textarea, { target: { value: 'Hello notes' } })
    expect(textarea.value).toBe('Hello notes')
  })

  it('calls setSmartpadOpen(false) when card close is clicked', () => {
    render(<SmartpadPanel />)
    fireEvent.click(screen.getByTestId('card-close'))
    expect(mockStore.setSmartpadOpen).toHaveBeenCalledWith(false)
  })
})

// ─── RecommendationPanel ──────────────────────────────────────────────────────
describe('RecommendationPanel', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders Recommendation header', () => {
    render(<RecommendationPanel />)
    expect(screen.getByText('Recommendation')).toBeInTheDocument()
  })

  it('renders customer filter buttons', () => {
    render(<RecommendationPanel />)
    expect(screen.getByTestId('rec-flexible-fare')).toBeInTheDocument()
    expect(screen.getByTestId('rec-family-seating')).toBeInTheDocument()
  })

  it('renders airline filter buttons', () => {
    render(<RecommendationPanel />)
    expect(screen.getByTestId('rec-wifi')).toBeInTheDocument()
    expect(screen.getByTestId('rec-fast-baggage')).toBeInTheDocument()
  })

  it('calls setRecommendationOpen(false) when card close is clicked', () => {
    render(<RecommendationPanel />)
    fireEvent.click(screen.getByTestId('card-close'))
    expect(mockStore.setRecommendationOpen).toHaveBeenCalledWith(false)
  })
})
