import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ManageOrder } from '@/modules/manage-booking/ManageOrder';

// Mock design system
jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: ({ label, value, onChange, onKeyPress, onBlur, error, testId }: any) => (
    <div>
      <label>{label}</label>
      <input
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyPress={onKeyPress}
        onBlur={onBlur}
      />
      {error?.[0]?.condition && <span data-testid={`${testId}-error`}>{error[0].message}</span>}
    </div>
  ),
}));

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (_key: string, fallback: string) => fallback,
  }),
}));

jest.mock('@/modules/manage-booking/models/apiMapper', () => ({
  mapManageOrderToConfirmation: jest.fn((data) => data),
}));

jest.mock('@/shared/services/manage-order', () => ({
  manageOrderRetrieveClient: jest.fn(),
}));

jest.mock('@/modules/manage-booking/ManageOrder.css', () => ({
  container: 'container',
  content: 'content',
  title: 'title',
  formGroup: 'formGroup',
  inputWrapper: 'inputWrapper',
  searchButton: 'searchButton',
  divider: 'divider',
}));

import { manageOrderRetrieveClient } from '@/shared/services/manage-order';
import { mapManageOrderToConfirmation } from '@/modules/manage-booking/models/apiMapper';

const mockRetrieveClient = manageOrderRetrieveClient as jest.MockedFunction<typeof manageOrderRetrieveClient>;
const mockMapper = mapManageOrderToConfirmation as jest.MockedFunction<typeof mapManageOrderToConfirmation>;

describe('ManageOrder component', () => {
  const mockOnSearchOrder = jest.fn();
  const mockOnOrderFound = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders title', () => {
    render(<ManageOrder />);
    expect(screen.getByText('Manage Order')).toBeInTheDocument();
  });

  it('renders PNR input', () => {
    render(<ManageOrder />);
    expect(screen.getByTestId('manage-order-pnr-input')).toBeInTheDocument();
  });

  it('renders Last Name input', () => {
    render(<ManageOrder />);
    expect(screen.getByTestId('manage-order-lastname-input')).toBeInTheDocument();
  });

  it('renders Search Order button', () => {
    render(<ManageOrder />);
    expect(screen.getByRole('button', { name: /search order/i })).toBeInTheDocument();
  });

  it('shows validation error when submitting empty PNR', async () => {
    render(<ManageOrder />);
    fireEvent.click(screen.getByRole('button', { name: /search order/i }));
    await waitFor(() => {
      expect(screen.getByTestId('manage-order-pnr-input-error')).toBeInTheDocument();
    });
  });

  it('does not call API when PNR is empty', async () => {
    render(<ManageOrder />);
    fireEvent.click(screen.getByRole('button', { name: /search order/i }));
    await waitFor(() => {
      expect(mockRetrieveClient).not.toHaveBeenCalled();
    });
  });

  it('calls onSearchOrder callback when PNR is valid', async () => {
    mockRetrieveClient.mockResolvedValueOnce({ response: {}, warnings: [] });
    mockMapper.mockReturnValueOnce({ orderId: 'ORD1' } as any);

    render(<ManageOrder onSearchOrder={mockOnSearchOrder} onOrderFound={mockOnOrderFound} />);
    fireEvent.change(screen.getByTestId('manage-order-pnr-input'), { target: { value: 'ABC123' } });
    fireEvent.change(screen.getByTestId('manage-order-lastname-input'), { target: { value: 'Doe' } });
    fireEvent.click(screen.getByRole('button', { name: /search order/i }));

    await waitFor(() => {
      expect(mockOnSearchOrder).toHaveBeenCalledWith('ABC123', 'Doe');
    });
  });

  it('calls manageOrderRetrieveClient with trimmed PNR', async () => {
    mockRetrieveClient.mockResolvedValueOnce({ response: {}, warnings: [] });
    mockMapper.mockReturnValueOnce({ orderId: 'ORD1' } as any);

    render(<ManageOrder />);
    fireEvent.change(screen.getByTestId('manage-order-pnr-input'), { target: { value: '  PNR999  ' } });
    fireEvent.change(screen.getByTestId('manage-order-lastname-input'), { target: { value: '  Smith  ' } });
    fireEvent.click(screen.getByRole('button', { name: /search order/i }));

    await waitFor(() => {
      expect(mockRetrieveClient).toHaveBeenCalledWith('PNR999', 'Smith');
    });
  });

  it('calls onOrderFound with mapped result on success', async () => {
    const fakeApiData = { response: { id: 'ORD1' }, warnings: [] };
    const fakeMapped = { orderId: 'ORD1' } as any;
    mockRetrieveClient.mockResolvedValueOnce(fakeApiData);
    mockMapper.mockReturnValueOnce(fakeMapped);

    render(<ManageOrder onOrderFound={mockOnOrderFound} />);
    fireEvent.change(screen.getByTestId('manage-order-pnr-input'), { target: { value: 'PNR123' } });
    fireEvent.change(screen.getByTestId('manage-order-lastname-input'), { target: { value: 'Doe' } });
    fireEvent.click(screen.getByRole('button', { name: /search order/i }));

    await waitFor(() => {
      expect(mockOnOrderFound).toHaveBeenCalledWith(fakeMapped);
    });
  });

  it('shows error message when API call fails', async () => {
    mockRetrieveClient.mockRejectedValueOnce(new Error('Network error'));

    render(<ManageOrder />);
    fireEvent.change(screen.getByTestId('manage-order-pnr-input'), { target: { value: 'PNR123' } });
    fireEvent.change(screen.getByTestId('manage-order-lastname-input'), { target: { value: 'Doe' } });
    fireEvent.click(screen.getByRole('button', { name: /search order/i }));

    await waitFor(() => {
      expect(screen.getByText('An unexpected error occurred. Please try again.')).toBeInTheDocument();
    });
  });

  it('button shows Searching... while loading', async () => {
    let resolvePromise!: (v: any) => void;
    mockRetrieveClient.mockReturnValueOnce(new Promise((res) => { resolvePromise = res; }));

    render(<ManageOrder />);
    fireEvent.change(screen.getByTestId('manage-order-pnr-input'), { target: { value: 'PNR123' } });
    fireEvent.change(screen.getByTestId('manage-order-lastname-input'), { target: { value: 'Doe' } });
    fireEvent.click(screen.getByRole('button', { name: /search order/i }));

    expect(screen.getByRole('button')).toHaveTextContent('Searching...');
    resolvePromise({ response: {}, warnings: [] });
  });

  it('triggers search on Enter key press in PNR input', async () => {
    mockRetrieveClient.mockResolvedValueOnce({ response: {}, warnings: [] });
    mockMapper.mockReturnValueOnce({ orderId: 'ORD1' } as any);

    render(<ManageOrder onSearchOrder={mockOnSearchOrder} />);
    fireEvent.change(screen.getByTestId('manage-order-pnr-input'), { target: { value: 'PNR123' } });
    fireEvent.change(screen.getByTestId('manage-order-lastname-input'), { target: { value: 'Doe' } });
    fireEvent.keyPress(screen.getByTestId('manage-order-pnr-input'), { key: 'Enter', charCode: 13 });

    await waitFor(() => {
      expect(mockOnSearchOrder).toHaveBeenCalled();
    });
  });

  it('keeps search button disabled when only PNR is entered', () => {
    render(<ManageOrder />);
    fireEvent.change(screen.getByTestId('manage-order-pnr-input'), { target: { value: 'PNR123' } });
    expect(screen.getByRole('button', { name: /search order/i })).toBeDisabled();
  });

  it('enables search button when both PNR and Last Name are entered', () => {
    render(<ManageOrder />);
    fireEvent.change(screen.getByTestId('manage-order-pnr-input'), { target: { value: 'PNR123' } });
    fireEvent.change(screen.getByTestId('manage-order-lastname-input'), { target: { value: 'Doe' } });
    expect(screen.getByRole('button', { name: /search order/i })).toBeEnabled();
  });

  it('does not trigger search on Enter when Last Name is missing', async () => {
    render(<ManageOrder onSearchOrder={mockOnSearchOrder} />);
    fireEvent.change(screen.getByTestId('manage-order-pnr-input'), { target: { value: 'PNR123' } });
    fireEvent.keyPress(screen.getByTestId('manage-order-pnr-input'), { key: 'Enter', charCode: 13 });

    await waitFor(() => {
      expect(mockOnSearchOrder).not.toHaveBeenCalled();
    });
  });

  it('does not trigger search on non-Enter key press', async () => {
    render(<ManageOrder onSearchOrder={mockOnSearchOrder} />);
    fireEvent.change(screen.getByTestId('manage-order-pnr-input'), { target: { value: 'PNR123' } });
    fireEvent.keyPress(screen.getByTestId('manage-order-pnr-input'), { key: 'A', charCode: 65 });

    expect(mockOnSearchOrder).not.toHaveBeenCalled();
  });

  it('updates last name state on change', () => {
    render(<ManageOrder />);
    const lastNameInput = screen.getByTestId('manage-order-lastname-input');
    fireEvent.change(lastNameInput, { target: { value: 'Smith' } });
    expect(lastNameInput).toHaveValue('Smith');
  });

  it('marks PNR as touched on blur', async () => {
    render(<ManageOrder />);
    const pnrInput = screen.getByTestId('manage-order-pnr-input');
    fireEvent.blur(pnrInput);
    // After blur with empty value, error should show
    expect(screen.getByTestId('manage-order-pnr-input-error')).toBeInTheDocument();
  });

  it('clears error when PNR is typed after blur', async () => {
    render(<ManageOrder />);
    const pnrInput = screen.getByTestId('manage-order-pnr-input');
    fireEvent.blur(pnrInput); // shows error
    fireEvent.change(pnrInput, { target: { value: 'PNR' } }); // type value
    expect(screen.queryByTestId('manage-order-pnr-input-error')).not.toBeInTheDocument();
  });

  it('renders without optional props', () => {
    expect(() => render(<ManageOrder />)).not.toThrow();
  });
});
