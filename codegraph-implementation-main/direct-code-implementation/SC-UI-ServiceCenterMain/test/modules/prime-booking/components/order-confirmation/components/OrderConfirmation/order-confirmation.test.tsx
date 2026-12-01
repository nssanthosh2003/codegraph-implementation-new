import React from 'react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import OrderConfirmation from '@/modules/prime-booking/components/order-confirmation/components/OrderConfirmation/order-confirmation'

const mockUseOrderNavigation = jest.fn()
const mockUseCurrentFeatureUIID = jest.fn()
const mockUseGlobalStore = jest.fn()
const mockRetrieveOrderClient = jest.fn()

jest.mock('@/modules/prime-booking/components/order-confirmation/hooks/useOrderNavigation', () => ({
  useOrderNavigation: (...args: any[]) => mockUseOrderNavigation(...args),
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => mockUseCurrentFeatureUIID(),
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: (selector?: any) => mockUseGlobalStore(selector),
}))

jest.mock('@/shared/services/order-retrieve', () => ({
  retrieveOrderClient: (...args: any[]) => mockRetrieveOrderClient(...args),
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <div data-testid="visibility-wrapper">{children}</div>,
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/OrderHeader/OrderHeaderSection', () => {
  return function MockOrderHeaderSection(props: any) {
    return <div data-testid="order-header-section" data-has-onrefresh={String(typeof props.onRefresh === 'function')} />
  }
})

jest.mock('@/modules/prime-booking/components/order-confirmation/components/MainContent/MainContentSection', () => {
  return function MockMainContentSection(props: any) {
    return (
      <div
        data-testid="main-content-section"
        data-navbar-tab={String(props.navbarTab)}
        data-has-ontabchange={String(typeof props.onTabChange === 'function')}
      />
    )
  }
})

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Sidebar/sidebarSection', () => {
  return function MockSidebarSection(props: any) {
    return <div data-testid="sidebar-section" data-navbar-tab={String(props.navbarTab)} />
  }
})

describe('OrderConfirmation', () => {
  const mockOrderConfirmation: any = {
    orderId: 'ORD123',
    paymentInfo: [],
    warnings: [],
  }

  const mockNavigation = {
    activeTab: 'Overview',
    handleTabChange: jest.fn(),
    isTabVisible: jest.fn(),
    canNavigateToTab: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockUseOrderNavigation.mockReturnValue(mockNavigation)
    mockUseCurrentFeatureUIID.mockReturnValue('feature-id')
    mockUseGlobalStore.mockImplementation((selector?: any) => {
      const state = {
        retrieveOrderDetails: { response: { passengers: [{ identityDetails: { lastName: 'Doe' } }], paymentInfo: [] } },
        setRetrieveOrderDetails: jest.fn(),
      }
      return selector ? selector(state) : state
    })
  })

  it('renders container and data attributes', () => {
    render(<OrderConfirmation orderConfirmation={mockOrderConfirmation} />)
    const root = screen.getByTestId('order-confirmation')
    expect(root).toBeInTheDocument()
    expect(root).toHaveAttribute('data-section', 'order-confirmation')
  })

  it('renders header main and sidebar when order is present', () => {
    render(<OrderConfirmation orderConfirmation={mockOrderConfirmation} />)
    expect(screen.getByTestId('order-header-section')).toBeInTheDocument()
    expect(screen.getByTestId('main-content-section')).toBeInTheDocument()
    expect(screen.getByTestId('sidebar-section')).toBeInTheDocument()
  })

  it('renders only sidebar when order is null', () => {
    render(<OrderConfirmation orderConfirmation={null as any} />)
    expect(screen.queryByTestId('order-header-section')).not.toBeInTheDocument()
    expect(screen.queryByTestId('main-content-section')).not.toBeInTheDocument()
    expect(screen.getByTestId('sidebar-section')).toBeInTheDocument()
  })

  it('wires useOrderNavigation with Overview default', () => {
    render(<OrderConfirmation orderConfirmation={mockOrderConfirmation} />)
    expect(mockUseOrderNavigation).toHaveBeenCalledWith('Overview')
  })

  it('passes active tab to main content and sidebar', () => {
    mockUseOrderNavigation.mockReturnValue({ ...mockNavigation, activeTab: 'Payment' })
    render(<OrderConfirmation orderConfirmation={mockOrderConfirmation} />)

    expect(screen.getByTestId('main-content-section')).toHaveAttribute('data-navbar-tab', 'Payment')
    expect(screen.getByTestId('sidebar-section')).toHaveAttribute('data-navbar-tab', 'Payment')
  })

  it('passes onTabChange function to MainContentSection', () => {
    render(<OrderConfirmation orderConfirmation={mockOrderConfirmation} />)
    expect(screen.getByTestId('main-content-section')).toHaveAttribute('data-has-ontabchange', 'true')
  })

  it('passes onRefresh function to OrderHeaderSection', () => {
    render(<OrderConfirmation orderConfirmation={mockOrderConfirmation} />)
    expect(screen.getByTestId('order-header-section')).toHaveAttribute('data-has-onrefresh', 'true')
  })

  it('renders semantic complementary aside for sidebar', () => {
    render(<OrderConfirmation orderConfirmation={mockOrderConfirmation} />)
    expect(screen.getByRole('complementary')).toBeInTheDocument()
  })

  it('renders three visibility wrappers when order exists', () => {
    render(<OrderConfirmation orderConfirmation={mockOrderConfirmation} />)
    expect(screen.getAllByTestId('visibility-wrapper')).toHaveLength(3)
  })

  it('renders sidebar visibility wrapper even when order is missing', () => {
    render(<OrderConfirmation orderConfirmation={undefined as any} />)
    expect(screen.getAllByTestId('visibility-wrapper').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByTestId('sidebar-section')).toBeInTheDocument()
  })
})
