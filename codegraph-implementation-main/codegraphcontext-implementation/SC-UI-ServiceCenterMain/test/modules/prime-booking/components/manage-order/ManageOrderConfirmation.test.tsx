import React from 'react';
import { render, screen } from '@testing-library/react';
import ManageOrderConfirmation from '@/modules/manage-booking/ManageOrderConfirmation';
import type { ManageOrderConfirmationModel } from '@/modules/manage-booking/models/manageOrder-model';

let mockActiveTab = 'Overview';

// Mock hooks
jest.mock('@/shared/hooks/useRefundFlow', () => ({
  useRefundFlow: jest.fn(() => ({ loading: false, error: null, refundResult: null })),
}));

jest.mock('@/modules/prime-booking/components/order-confirmation/hooks/useOrderNavigation', () => ({
  useOrderNavigation: jest.fn(() => ({
    activeTab: mockActiveTab,
    handleTabChange: jest.fn(),
    setActiveTab: jest.fn(),
  })),
}));

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: jest.fn(() => 'manage-order-feature'),
}));

jest.mock('@/common/store/store/globalStore', () => {
  const state = {
    retrieveOrderDetails: null,
    setRetrieveOrderDetails: jest.fn(),
  };
  const useGlobalStore = Object.assign(
    jest.fn((selector?: (store: typeof state) => unknown) => selector ? selector(state) : state),
    { getState: jest.fn(() => state) }
  );

  return {
    useGlobalStore,
    useCartServiceData: jest.fn(() => ({})),
    useConfirmedSeats: jest.fn(() => ({ Seat: [] })),
  };
});

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore', () => ({
  useRefundStore: jest.fn((selector: (state: { isRefundCompleted: boolean }) => unknown) =>
    selector({ isRefundCompleted: false })
  ),
}));

jest.mock('@/shared/services/manage-order', () => ({
  manageOrderRetrieveClient: jest.fn(),
}));

jest.mock('@/modules/manage-booking/models/apiMapper', () => ({
  mapManageOrderToConfirmation: jest.fn(),
}));

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: () => <span data-testid="icon" />,
}));

// Mock child components
jest.mock('@/modules/prime-booking/components/visibility-wrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}));

jest.mock('@/modules/prime-booking/components/order-confirmation/components/OrderHeader/OrderHeaderSection', () =>
  ({ orderConfirmation }: any) => (
    <div data-testid="order-header-section" data-order-id={orderConfirmation?.orderId} />
  )
);

jest.mock('@/modules/prime-booking/components/order-confirmation/components/MainContent/MainContentSection', () =>
  ({ navbarTab }: any) => (
    <div data-testid="main-content-section" data-tab={navbarTab} />
  )
);

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Sidebar/sidebarSection', () =>
  () => <div data-testid="sidebar-section" />
);

jest.mock('@/modules/prime-booking/components/cart', () => ({
  Cart: () => <div data-testid="cart" />,
}));

jest.mock('@/modules/manage-booking/ManageOrderConfirmation.css', () => ({
  container: 'container',
  responsiveLayout: 'responsiveLayout',
  contentWrapper: 'contentWrapper',
  stickyHeader: 'stickyHeader',
  headerContent: 'headerContent',
  scrollableContent: 'scrollableContent',
  hideScrollbar: 'hideScrollbar',
  sidebarWrapper: 'sidebarWrapper',
}));

const mockOrderConfirmation: ManageOrderConfirmationModel = {
  orderId: 'ORDER123',
  pnrId: 'PNR456',
  agentId: 'API-Agent',
  createdChannel: 'Finnair Channel',
  createdTime: '2026-05-01T10:00:00Z',
  updatedTime: '2026-05-01T10:00:00Z',
  overviewTab: { connections: [] },
  servicesTab: { passenger: { title: '', firstName: 'John', lastName: 'Doe', type: 'ADT' }, services: [] },
  paymentStatus: 'Pending',
  paymentDeadline: '2026-06-01T12:00:00Z',
  primaryContact: null,
  fareSummary: {
    total: 300,
    flightFare: 200,
    seats: 30,
    services: 20,
    fareTaxes: 30,
    servicesTaxes: 5,
    seatsTaxes: 5,
    additionalCharges: 10,
    currencyCode: 'EUR',
  },
  passenger: {},
  warnings: [],
  sidebarData: {
    priceData: { FlightFare: 200, Seats: 30, Services: 20, Total: 300, ToPay: 300, FareTaxesAndSurcharges: 30, ServicesTaxesAndSurcharges: 5, SeatsTaxesAndSurcharges: 5, FeesAndAdditionalCharges: 10 },
    currencyInfo: { actualCurrency: 'EUR', decimalPlaces: 2 },
    flightSegments: [],
    locations: { from: 'HEL', to: 'LHR' },
    paymentDeadlineFormatted: 'Jun 01, 2026',
    contactInfo: { name: 'John Doe', address: '', email: '', phone: '' },
  },
  priceBreakdownPerPassenger: [],
};

describe('ManageOrderConfirmation component', () => {
  beforeEach(() => {
    mockActiveTab = 'Overview';
  });

  it('renders the container', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByTestId('manage-order-confirmation')).toBeInTheDocument();
  });

  it('renders OrderHeaderSection when orderConfirmation is provided', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByTestId('order-header-section')).toBeInTheDocument();
  });

  it('passes orderId to OrderHeaderSection', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByTestId('order-header-section')).toHaveAttribute('data-order-id', 'ORDER123');
  });

  it('renders MainContentSection with active tab', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByTestId('main-content-section')).toBeInTheDocument();
    expect(screen.getByTestId('main-content-section')).toHaveAttribute('data-tab', 'Overview');
  });

  it('renders SidebarSection', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByTestId('sidebar-section')).toBeInTheDocument();
  });

  it.each(['Overview', 'Passengers', 'SeatsServices', 'Payment', 'Refund', 'Communications'])(
    'does not render SidebarSection on the %s tab when payment is refunded',
    (activeTab) => {
      mockActiveTab = activeTab;
      const refundedOrder = { ...mockOrderConfirmation, paymentStatus: ' ReFuNdEd ' };

      render(<ManageOrderConfirmation orderConfirmation={refundedOrder} />);

      expect(screen.queryByTestId('sidebar-section')).not.toBeInTheDocument();
      expect(screen.queryByTestId('cart')).not.toBeInTheDocument();
    }
  );

  it('does not render OrderHeaderSection when orderConfirmation is null', () => {
    render(<ManageOrderConfirmation orderConfirmation={null} />);
    expect(screen.queryByTestId('order-header-section')).not.toBeInTheDocument();
  });

  it('does not render MainContentSection when orderConfirmation is null', () => {
    render(<ManageOrderConfirmation orderConfirmation={null} />);
    expect(screen.queryByTestId('main-content-section')).not.toBeInTheDocument();
  });

  it('renders without crashing when no props passed', () => {
    expect(() => render(<ManageOrderConfirmation />)).not.toThrow();
  });

  it('handles orderConfirmation with empty warnings array', () => {
    const model = { ...mockOrderConfirmation, warnings: [] };
    render(<ManageOrderConfirmation orderConfirmation={model} />);
    expect(screen.queryByTestId('warning-banner')).not.toBeInTheDocument();
  });

  it('has data-section attribute set to manage-order-confirmation', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByTestId('manage-order-confirmation')).toHaveAttribute('data-section', 'manage-order-confirmation');
  });
});
