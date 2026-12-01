import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import Sidebar from '@/common/components/Sidebar/Sidebar';
import { useGlobalStore } from '@/common/store/globalStore';

const mockStartNewSearch = jest.fn();
const mockSetBookingStep = jest.fn();
const mockHandleNewSearchClick = jest.fn();
const mockSetActiveStep = jest.fn();
const mockGetHomeLabel = jest.fn((key: string, fallback?: string) => fallback || key);

const defaultSidebarItems = [
  { id: 'create-order', label: 'Create Order', shortcut: 'F1', icon: 'create' },
  { id: 'group-order', label: 'Group Order', shortcut: 'F2', icon: 'group' },
  { id: 'manage-order', label: 'Manage Order', shortcut: 'F3', icon: 'manage' },
  { id: 'tools', label: 'Tools', shortcut: 'F4', icon: 'tools' },
  { id: 'flight-status', label: 'Flight Status', shortcut: 'F5', icon: 'flight' },
  { id: 'ai-mode', label: 'AI Mode', shortcut: 'F6', icon: 'ai' },
];

jest.mock('../../../src/common/components/Sidebar/Sidebar.css', () => ({
  mobileMenuButton: 'mobileMenuButton',
  mobileOverlay: 'mobileOverlay',
  sidebarContent: 'sidebarContent',
  menuItemContent: 'menuItemContent',
  divider: 'divider',
  collapseButton: 'collapseButton',
  menuIconVariants: {
    createOrder: 'menuIconVariants_createOrder',
    groupOrder: 'menuIconVariants_groupOrder',
    flightStatus: 'menuIconVariants_flightStatus',
    tools: 'menuIconVariants_tools',
    aiMode: 'menuIconVariants_aiMode',
  },
  sidebar: () => 'sidebar',
  menuButton: () => 'menuButton',
  menuLabel: () => 'menuLabel',
  menuShortcut: () => 'menuShortcut',
  collapseIcon: () => 'collapseIcon',
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: jest.fn(),
}));

jest.mock('@/common/store/store/globalStore', () => ({
  __esModule: true,
  BookingStep: {
    Flights: 'flights',
    ManageOrder: 'manage-order',
  },
  useGlobalStore: jest.fn(() => ({
    handleNewSearchClick: mockHandleNewSearchClick,
    setActiveStep: mockSetActiveStep,
    activeStep: 'flights',
  })),
}));

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: () => ({
    handleNewSearchClick: mockHandleNewSearchClick,
  }),
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: mockGetHomeLabel }),
}));

jest.mock('@/modules/prime-booking/components/flight-result/stores/store', () => ({
  useFlightResultStore: () => ({}),
}));

jest.mock('@/modules/prime-booking/components/cart/stores/cartStore', () => ({
  useCartStore: () => ({}),
}));

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/stores/store', () => ({
jest.mock('@/modules/prime-booking/components/flights/components/flight-search/stores/store', () => ({
  useFlightSearchStore: () => ({}),
}));

jest.mock('@/common/lib/utils', () => ({
  cn: (...args: unknown[]) => args.filter(Boolean).join(' '),
}));

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant, ...props }: any) => <span data-testid={`icon-${variant}`} {...props} />,
}));

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}));

jest.mock('@/common/components/cart-component/custom-icons', () => ({
  CreateOrderIcon: (props: any) => <span data-testid="create-order-icon" {...props} />,
  GroupOrderIcon: (props: any) => <span data-testid="group-order-icon" {...props} />,
  FlightStatusIcon: (props: any) => <span data-testid="flight-status-icon" {...props} />,
  SparklesIcon: (props: any) => <span data-testid="sparkles-icon" {...props} />,
}));

jest.mock('lucide-react', () => ({
  Menu: () => <span data-testid="menu-icon" />,
}));

jest.mock('react-icons/md', () => ({
  MdKeyboardTab: ({ className }: any) => <span data-testid="collapse-icon" className={className} />,
}));

jest.mock('react-icons/ri', () => ({
  RiToolsFill: ({ className }: any) => <span data-testid="tools-icon" className={className} />,
}));

jest.mock('../../../src/common/components/Sidebar/Sidebar.css.ts', () => ({
  sidebar: jest.fn(() => 'sidebar'),
  sidebarContent: 'sidebarContent',
  mobileMenuButton: 'mobileMenuButton',
  mobileOverlay: 'mobileOverlay',
  menuButton: jest.fn(() => 'menuButton'),
  menuItemContent: 'menuItemContent',
  menuLabel: jest.fn(() => 'menuLabel'),
  menuShortcut: jest.fn(() => 'menuShortcut'),
  menuIconVariants: {
    createOrder: 'createOrder',
    groupOrder: 'groupOrder',
    flightStatus: 'flightStatus',
    tools: 'tools',
    aiMode: 'aiMode',
  },
  divider: 'divider',
  collapseButton: 'collapseButton',
  collapseIcon: jest.fn(() => 'collapseIcon'),
  confirmOverlay: 'confirmOverlay',
  confirmCard: 'confirmCard',
  confirmTitle: 'confirmTitle',
  confirmMessage: 'confirmMessage',
  confirmActions: 'confirmActions',
  confirmPrimaryButton: 'confirmPrimaryButton',
  confirmSecondaryButton: 'confirmSecondaryButton',
}));

jest.mock('@/ui-key-translation.json', () => ({
  features: {
    createOrder: 'feat-create-order',
    groupOrder: 'feat-group-order',
    manageOrder: 'feat-manage-order',
    tools: 'feat-tools',
    flightStatus: 'feat-flight-status',
    spaces: 'feat-spaces',
    AI: 'feat-ai',
  },
  components: {
    createOrder: 'comp-create-order',
    groupOrder: 'comp-group-order',
    manageOrder: 'comp-manage-order',
    tools: 'comp-tools',
    flightStatus: 'comp-flight-status',
    spaces: 'comp-spaces',
    AI: 'comp-ai',
  },
}), { virtual: true });

const mockUseGlobalStore = useGlobalStore as jest.MockedFunction<typeof useGlobalStore>;

function renderSidebar(bookingStep = 'search') {
  mockUseGlobalStore.mockReturnValue({
    sidebarItems: defaultSidebarItems,
    startNewSearch: mockStartNewSearch,
    setBookingStep: mockSetBookingStep,
    bookingStep,
  } as any);

  return render(<Sidebar />);
}

describe('Sidebar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all sidebar items and shortcuts', () => {
    renderSidebar();

    expect(screen.getByLabelText('Create Order - Start new booking')).toBeInTheDocument();
    expect(screen.getByLabelText('Group Order - Coming soon')).toBeInTheDocument();
    expect(screen.getByLabelText('Manage Order - Manage existing order')).toBeInTheDocument();
    expect(screen.getByLabelText('Tools - Coming soon')).toBeInTheDocument();
    expect(screen.getByLabelText('Flight Status - Coming soon')).toBeInTheDocument();
    expect(screen.getByLabelText('AI Mode - Coming soon')).toBeInTheDocument();
    expect(screen.getByText('F1')).toBeInTheDocument();
    expect(screen.getByText('F2')).toBeInTheDocument();
  });

  it('starts a new search when Create Order is clicked', () => {
    renderSidebar();

    fireEvent.click(screen.getByLabelText('Create Order - Start new booking'));
  it('calls startNewSearch when Create Order is clicked', () => {
    render(<Sidebar />)
    fireEvent.click(screen.getByLabelText('Create Order - Start new booking'))
    expect(mockStartNewSearch).toHaveBeenCalledTimes(1)
    expect(mockHandleNewSearchClick).toHaveBeenCalledTimes(1)
  })

  it('calls Create Order actions when F1 is pressed', () => {
    render(<Sidebar />)

    fireEvent.keyDown(window, { key: 'F1' })

    expect(mockStartNewSearch).toHaveBeenCalledTimes(1)
    expect(mockHandleNewSearchClick).toHaveBeenCalledTimes(1)
  })

    expect(mockHandleNewSearchClick).toHaveBeenCalledTimes(1);
    expect(mockStartNewSearch).toHaveBeenCalledTimes(1);
    expect(mockSetActiveStep).toHaveBeenCalledWith('flights');
  });

  it('opens and closes the mobile menu', () => {
    renderSidebar();

    fireEvent.click(screen.getByLabelText('Toggle navigation menu'));
    expect(document.querySelector('.mobileOverlay')).toBeInTheDocument();

    fireEvent.click(document.querySelector('.mobileOverlay') as HTMLElement);
    expect(document.querySelector('.mobileOverlay')).not.toBeInTheDocument();
  });

  it('toggles collapse button state', () => {
    renderSidebar();

    const collapseButton = screen.getByTestId('sidebar-collapse-button');
    expect(collapseButton).toHaveAttribute('title', 'Collapse sidebar');
    expect(collapseButton).toHaveAttribute('aria-label', 'Collapse sidebar');

    fireEvent.click(collapseButton);

    expect(collapseButton).toHaveAttribute('title', 'Expand sidebar');
    expect(collapseButton).toHaveAttribute('aria-label', 'Expand sidebar');
  });

  it('shows manage-order confirmation popup when switching from create flow', () => {
    renderSidebar('search');

    fireEvent.click(screen.getByLabelText('Manage Order - Manage existing order'));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText('Switch to Manage Order?')).toBeInTheDocument();
    expect(screen.getByText(/unsaved progress in Create Order will be reset/i)).toBeInTheDocument();

    const actionButtons = within(dialog).getAllByRole('button');
    expect(actionButtons[0]).toHaveTextContent('Yes continue');
    expect(actionButtons[1]).toHaveTextContent('No');
  });

  it('confirms manage-order switch and resets state', () => {
    renderSidebar('search');

    fireEvent.click(screen.getByLabelText('Manage Order - Manage existing order'));
    fireEvent.click(screen.getByText('Yes continue'));

    expect(mockHandleNewSearchClick).toHaveBeenCalledTimes(1);
    expect(mockStartNewSearch).toHaveBeenCalledTimes(1);
    expect(mockSetActiveStep).toHaveBeenCalledWith('manage-order');
    expect(mockSetBookingStep).toHaveBeenCalledWith('manage-order');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('cancels manage-order switch without resetting state', () => {
    renderSidebar('search');

    fireEvent.click(screen.getByLabelText('Manage Order - Manage existing order'));
    fireEvent.click(screen.getByText('No'));

    expect(mockStartNewSearch).not.toHaveBeenCalled();
    expect(mockSetBookingStep).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('switches directly when already on manage-order', () => {
    renderSidebar('manage-order');

    fireEvent.click(screen.getByLabelText('Manage Order - Manage existing order'));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockSetActiveStep).toHaveBeenCalledWith('manage-order');
  });

  it('renders a divider after Manage Order', () => {
    renderSidebar();
    expect(document.querySelectorAll('hr').length).toBeGreaterThan(0);
  });
});
