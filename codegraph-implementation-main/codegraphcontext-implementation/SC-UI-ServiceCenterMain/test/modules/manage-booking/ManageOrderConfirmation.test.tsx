import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ManageOrderConfirmation from '@/modules/manage-booking/ManageOrderConfirmation';
import { MANAGE_ORDER_BREADCRUMB_CONFIG } from '@/modules/manage-booking/models/config/manageOrderConfig';

// ─── Mock heavy dependencies ──────────────────────────────────────────────────

jest.mock('@/modules/prime-booking/components/order-confirmation/hooks/useOrderNavigation', () => ({
  useOrderNavigation: () => ({
    activeTab: 'Overview',
    handleTabChange: jest.fn(),
  }),
}));

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'test-feature-id',
}));

jest.mock('@/modules/prime-booking/components/visibility-wrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

jest.mock(
  '@/modules/prime-booking/components/order-confirmation/components/OrderHeader/OrderHeaderSection',
  () => () => <div data-testid="order-header-section" />
);

jest.mock(
  '@/modules/prime-booking/components/order-confirmation/components/MainContent/MainContentSection',
  () => () => <div data-testid="main-content-section" />
);

jest.mock(
  '@/modules/prime-booking/components/order-confirmation/components/Sidebar/sidebarSection',
  () => () => <div data-testid="sidebar-section" />
);

jest.mock('lucide-react', () => ({
  ChevronRight: ({ size }: { size: number }) => (
    <span data-testid="chevron-right" data-size={size} />
  ),
  ChevronUp: () => <span data-testid="chevron-up" />,
}));

// ─── Fixture ──────────────────────────────────────────────────────────────────

const mockOrderConfirmation: any = {
  orderId: 'CD3E3R3FRU',
  pnrId: 'RXI2WL',
  agentId: 'AGT001',
  createdChannel: 'Finnair Channel',
  createdTime: '2026-10-07T16:23:00',
  updatedTime: '2026-10-07T16:23:00',
  paymentStatus: 'Paid',
  paymentDeadline: '2026-10-08T16:23:00',
  primaryContact: null,
  overviewTab: { connections: [] },
  servicesTab: { services: [] },
  fareSummary: {},
  passenger: {},
  warnings: [],
  sidebarData: {
    priceData: {},
    currencyInfo: { actualCurrency: 'EUR', decimalPlaces: 2 },
    flightSegments: [],
    locations: {},
    paymentDeadlineFormatted: '',
    contactInfo: {},
  },
  priceBreakdownPerPassenger: [],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ManageOrderConfirmation — breadcrumb', () => {
  it('renders the breadcrumb container', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByRole('button', { name: /manage orders/i })).toBeInTheDocument();
  });

  it('renders the label from MANAGE_ORDER_BREADCRUMB_CONFIG, not hardcoded text', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    const button = screen.getByRole('button', { name: /manage orders/i });
    expect(button).toHaveTextContent(MANAGE_ORDER_BREADCRUMB_CONFIG.manageOrdersLabel);
  });

  it('renders the pnrId from orderConfirmation', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByText('RXI2WL')).toBeInTheDocument();
  });

  it('renders no pnrId text when orderConfirmation is null', () => {
    render(<ManageOrderConfirmation orderConfirmation={null} />);
    expect(screen.queryByText('RXI2WL')).not.toBeInTheDocument();
  });

  it('renders no pnrId text when orderConfirmation is undefined', () => {
    render(<ManageOrderConfirmation />);
    // breadcrumb current span should be empty
    const button = screen.getByRole('button', { name: /manage orders/i });
    expect(button).toBeInTheDocument();
    expect(screen.queryByText('RXI2WL')).not.toBeInTheDocument();
  });

  it('calls onBack when the breadcrumb button is clicked', () => {
    const onBack = jest.fn();
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} onBack={onBack} />);
    fireEvent.click(screen.getByRole('button', { name: /manage orders/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('does not throw when button is clicked without onBack prop', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(() =>
      fireEvent.click(screen.getByRole('button', { name: /manage orders/i }))
    ).not.toThrow();
  });

  it('button has correct aria-label referencing config label', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    const button = screen.getByRole('button', {
      name: `Back to ${MANAGE_ORDER_BREADCRUMB_CONFIG.manageOrdersLabel} search`,
    });
    expect(button).toBeInTheDocument();
  });

  it('renders the ChevronRight separator icon', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByTestId('chevron-right')).toBeInTheDocument();
  });
});

describe('ManageOrderConfirmation — layout', () => {
  it('renders root container with correct data-testid and data-section', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    const container = screen.getByTestId('manage-order-confirmation');
    expect(container).toBeInTheDocument();
    expect(container).toHaveAttribute('data-section', 'manage-order-confirmation');
  });

  it('renders OrderHeaderSection when orderConfirmation is provided', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByTestId('order-header-section')).toBeInTheDocument();
  });

  it('does not render OrderHeaderSection when orderConfirmation is null', () => {
    render(<ManageOrderConfirmation orderConfirmation={null} />);
    expect(screen.queryByTestId('order-header-section')).not.toBeInTheDocument();
  });

  it('renders MainContentSection when orderConfirmation is provided', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByTestId('main-content-section')).toBeInTheDocument();
  });

  it('does not render MainContentSection when orderConfirmation is null', () => {
    render(<ManageOrderConfirmation orderConfirmation={null} />);
    expect(screen.queryByTestId('main-content-section')).not.toBeInTheDocument();
  });

  it('renders SidebarSection always', () => {
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} />);
    expect(screen.getByTestId('sidebar-section')).toBeInTheDocument();
  });

  it('renders SidebarSection even when orderConfirmation is null', () => {
    render(<ManageOrderConfirmation orderConfirmation={null} />);
    expect(screen.getByTestId('sidebar-section')).toBeInTheDocument();
  });
});

describe('ManageOrderConfirmation — onBack interaction', () => {
  it('only calls onBack once per click', () => {
    const onBack = jest.fn();
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} onBack={onBack} />);
    const button = screen.getByRole('button', { name: /manage orders/i });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(onBack).toHaveBeenCalledTimes(2);
  });

  it('onBack is not called before the button is clicked', () => {
    const onBack = jest.fn();
    render(<ManageOrderConfirmation orderConfirmation={mockOrderConfirmation} onBack={onBack} />);
    expect(onBack).not.toHaveBeenCalled();
  });
});
