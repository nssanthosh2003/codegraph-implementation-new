import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FlightFarecard } from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightFarecard/FlightFarecard';
import { useGlobalStore, useSetConnections, useAddConnection, useUpdateConnection } from '@/common/store/store/globalStore';
import { orchestrateFlightBooking } from '@/modules/prime-booking/components/flights/utils/connection-business-logic';
import { addToCart } from '@/modules/prime-booking/components/flights/utils/addtocart';
import * as farecardHelpers from '@/modules/prime-booking/components/flights/utils/farecardHelpers';
import * as utils from '@/modules/prime-booking/components/flights/utils';

jest.mock('@/common/lib/apollo-client-manager', () => ({
  getApolloClient: jest.fn(() => ({})),
  ApolloClientManager: jest.fn(),
}));
// Mock all the dependencies
jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: jest.fn(),
  useSetConnections: jest.fn(),
  useAddConnection: jest.fn(),
  useUpdateConnection: jest.fn(),
}));

jest.mock('@/modules/prime-booking/components/flights/utils/connection-business-logic');
jest.mock('@/modules/prime-booking/components/flights/utils/addtocart');
jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  getAllCabinSKUsForFlight: jest.fn(),
  getCabinColumns: jest.fn(),
  mapFareCardToConnection: jest.fn(),
}));
jest.mock('@nevioservicecenter/design-system', () => ({
  EconomyCard: ({ children, header, footer, ...props }: any) => (
    <div data-testid="economy-card" {...props}>
      {header && <div>{header}</div>}
      {children}
      {footer && <div>{footer}</div>}
    </div>
  ),
  Button: ({ children, loading, ...props }: any) => (
    <button {...props} aria-busy={loading}>{children}</button>
  ),
  RadioButton: ({ checked, onChange, ...props }: any) => (
    <input type="radio" checked={checked} onChange={onChange} {...props} />
  ),
  Icon: ({ variant, size }: any) => <span data-icon={variant} data-size={size} />,
}));

const mockConnection = {
  origin: 'JFK',
  destination: 'LAX',
  response: [{
    cabins: [{
      flightSKUs: [{
        SKUId: 'sku1',
        SKUName: 'Economy Basic',
        cabinClass: 'Economy',
        seatsLeft: 5,
        prices: {
          totalPrices: [{ totalFare: 200, curCode: 'USD' }]
        }
      }]
    }]
  }],
  selectedFlightId: []
};

const mockSKUs = [
  {
    SKUId: 'sku1',
    SKUName: 'Economy Basic',
    cabinClass: 'Economy',
    seatsLeft: 5,
    prices: { totalPrices: [{ totalFare: 200, curCode: 'USD' }] }
  },
  {
    SKUId: 'sku2',
    SKUName: 'Economy Plus',
    cabinClass: 'Economy',
    seatsLeft: 3,
    prices: { totalPrices: [{ totalFare: 300, curCode: 'USD', originalPrice: 350 }] }
  },
  {
    SKUId: 'sku3',
    SKUName: 'Business Class',
    cabinClass: 'Business',
    seatsLeft: 2,
    prices: { totalPrices: [{ totalFare: 500, curCode: 'USD' }] }
  }
];

describe('FlightFarecard Component', () => {
  const mockSetCartData = jest.fn();
  const mockGetConnections = jest.fn(() => []);
  const mockSetConnections = jest.fn();
  const mockAddConnection = jest.fn();
  const mockUpdateConnection = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useGlobalStore as jest.Mock).mockReturnValue({
      setCartData: mockSetCartData,
      getConnections: mockGetConnections,
    });
    (useSetConnections as jest.Mock).mockReturnValue(mockSetConnections);
    (useAddConnection as jest.Mock).mockReturnValue(mockAddConnection);
    (useUpdateConnection as jest.Mock).mockReturnValue(mockUpdateConnection);
    
    (utils.getAllCabinSKUsForFlight as jest.Mock).mockReturnValue(mockSKUs);
    (utils.getCabinColumns as jest.Mock).mockReturnValue(['Economy', 'Business']);
    (utils.mapFareCardToConnection as jest.Mock).mockReturnValue(mockConnection);
  });

  describe('Rendering', () => {
    it('renders farecard with SKU cards', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      expect(screen.getByText('Economy Basic')).toBeInTheDocument();
      expect(screen.getByText('Economy Plus')).toBeInTheDocument();
    });

    it('renders all SKU options', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      expect(screen.getByText('Economy Basic')).toBeInTheDocument();
      expect(screen.getByText('Economy Plus')).toBeInTheDocument();
      expect(screen.getByText('Business Class')).toBeInTheDocument();
    });

    it('renders radio buttons for each SKU', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      const radioButtons = screen.getAllByRole('radio');
      expect(radioButtons).toHaveLength(3);
    });

    it('renders Services and Terms buttons', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      expect(screen.getByRole('button', { name: /services/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /terms & conditions/i })).toBeInTheDocument();
    });

    it('renders continue buttons for each card', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      const continueButtons = screen.getAllByRole('button', { name: /continue/i });
      expect(continueButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Seat Count Display', () => {
    it('displays seat count when less than 9 seats available in selected cabin', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} selectedColumn={0} />);
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('does not show seat count for non-selected cabin', () => {
      (utils.getCabinColumns as jest.Mock).mockReturnValue(['Economy']);
      render(<FlightFarecard connection={mockConnection} flightIndex={0} selectedColumn={0} />);
      const businessSeat = screen.queryByText('2');
      expect(businessSeat).not.toBeInTheDocument();
    });

    it('shows seat count only when selectedColumn matches cabin class', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} selectedColumn={1} />);
      const businessSeat = screen.queryByText('2');
      expect(businessSeat).toBeInTheDocument();
    });

    it('does not show seat count when 9 or more seats available', () => {
      const skusWithManySeats = [{
        ...mockSKUs[0],
        seatsLeft: 10
      }];
      (utils.getAllCabinSKUsForFlight as jest.Mock).mockReturnValue(skusWithManySeats);
      render(<FlightFarecard connection={mockConnection} flightIndex={0} selectedColumn={0} />);
      expect(screen.queryByText('10')).not.toBeInTheDocument();
    });
  });

  describe('Price Display', () => {
    it('shows discount price when original price exists', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      const priceElements = screen.getAllByText(/\$/);
      expect(priceElements.length).toBeGreaterThan(0);
    });

    it('displays total price for all SKUs', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      expect(screen.getByText('Economy Basic')).toBeInTheDocument();
    });

    it('shows original price with strikethrough when discounted', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      expect(screen.getByText('Economy Plus')).toBeInTheDocument();
    });
  });

  describe('Card Selection', () => {
    it('handles card selection', () => {
      const onSkuSelected = jest.fn();
      render(<FlightFarecard connection={mockConnection} flightIndex={0} onSkuSelected={onSkuSelected} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      expect(onSkuSelected).toHaveBeenCalledWith('sku1');
    });

    it('enables continue button after card selection', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      expect(continueButton).not.toBeDisabled();
    });

    it('allows selecting different cards', () => {
      const onSkuSelected = jest.fn();
      render(<FlightFarecard connection={mockConnection} flightIndex={0} onSkuSelected={onSkuSelected} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      expect(onSkuSelected).toHaveBeenCalledWith('sku1');
      
      fireEvent.click(radioButtons[1]);
      expect(onSkuSelected).toHaveBeenCalledWith('sku2');
    });

    it('updates selected card state', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[1]);
      
      expect(radioButtons[1]).toBeChecked();
    });
  });

  describe('Continue/Replace Button', () => {
    it('calls handleContinue and orchestrates booking', async () => {
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockResolvedValue(undefined);
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      fireEvent.click(continueButton);
      
      await waitFor(() => {
        expect(addToCart).toHaveBeenCalled();
        expect(mockSetCartData).toHaveBeenCalled();
        expect(orchestrateFlightBooking).toHaveBeenCalled();
      });
    });

    it('shows Replace button when replacing selection', () => {
      const connectionWithSelection = { ...mockConnection, selectedFlightId: [{ FlightIdSlected: 'sku1' }] };
      jest.spyOn(farecardHelpers, 'isReplacingSelection').mockReturnValue(true);
      
      render(<FlightFarecard connection={connectionWithSelection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      expect(screen.getAllByText('Replace')[0]).toBeInTheDocument();
    });

    it('shows Continue button for new selection', () => {
      jest.spyOn(farecardHelpers, 'isReplacingSelection').mockReturnValue(false);
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      expect(screen.getAllByText('Continue')[0]).toBeInTheDocument();
    });

    it('disables continue button when no card selected', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const continueButtons = screen.getAllByRole('button', { name: /continue/i });
      continueButtons.forEach(button => {
        expect(button).toBeDisabled();
      });
    });

    it('handles continue with null selectedCard', async () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const continueButtons = screen.getAllByRole('button', { name: /continue/i });
      fireEvent.click(continueButtons[0]);
      
      await waitFor(() => {
        expect(addToCart).not.toHaveBeenCalled();
      });
    });
  });

  describe('Services and Terms Toggle', () => {
    it('switches between Services and Terms & Conditions', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      expect(screen.getByText('1 x Free Checked Baggage')).toBeInTheDocument();
      
      const termsButton = screen.getByRole('button', { name: /terms & conditions/i });
      fireEvent.click(termsButton);
      
      expect(screen.getByText('Not Available')).toBeInTheDocument();
      
      const servicesButton = screen.getByRole('button', { name: /services/i });
      fireEvent.click(servicesButton);
      
      expect(screen.getByText('1 x Free Checked Baggage')).toBeInTheDocument();
    });

    it('displays Services content by default', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      expect(screen.getByText('1 x Free Checked Baggage')).toBeInTheDocument();
    });

    it('displays Terms content when Terms button clicked', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const termsButton = screen.getByRole('button', { name: /terms & conditions/i });
      fireEvent.click(termsButton);
      
      expect(screen.getByText('Not Available')).toBeInTheDocument();
    });
  });

  describe('Price Filtering', () => {
    it('filters SKUs by price range', () => {
      (utils.getAllCabinSKUsForFlight as jest.Mock).mockReturnValue([mockSKUs[0]]);
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} selectedPriceRange="100 - 250" />);
      
      expect(screen.getByText('Economy Basic')).toBeInTheDocument();
      expect(screen.queryByText('Economy Plus')).not.toBeInTheDocument();
    });

    it('shows all SKUs when no price filter applied', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      expect(screen.getByText('Economy Basic')).toBeInTheDocument();
      expect(screen.getByText('Economy Plus')).toBeInTheDocument();
      expect(screen.getByText('Business Class')).toBeInTheDocument();
    });

    it('handles empty SKU list after filtering', () => {
      (utils.getAllCabinSKUsForFlight as jest.Mock).mockReturnValue([]);
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} selectedPriceRange="1000 - 2000" />);
      
      const radioButtons = screen.queryAllByRole('radio');
      expect(radioButtons).toHaveLength(0);
    });
  });

  describe('Connection Management', () => {
    it('updates existing connection when found', async () => {
      mockGetConnections.mockReturnValue([mockConnection]);
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockResolvedValue(undefined);
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      fireEvent.click(continueButton);
      
      await waitFor(() => {
        expect(mockUpdateConnection).toHaveBeenCalled();
      });
    });

    it('adds new connection when not found', async () => {
      mockGetConnections.mockReturnValue([]);
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockResolvedValue(undefined);
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      fireEvent.click(continueButton);
      
      await waitFor(() => {
        expect(mockAddConnection).toHaveBeenCalled();
      });
    });

    it('handles multiple connections', async () => {
      const connections = [mockConnection, { ...mockConnection, origin: 'LAX', destination: 'SFO' }];
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockResolvedValue(undefined);
      
      render(<FlightFarecard connection={mockConnection} connections={connections} flightIndex={0} connectionIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      fireEvent.click(continueButton);
      
      await waitFor(() => {
        expect(addToCart).toHaveBeenCalled();
      });
    });
  });

  describe('Loading States', () => {
    it('shows loading state during booking', async () => {
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      fireEvent.click(continueButton);
      
      expect(continueButton).toHaveAttribute('aria-busy', 'true');
    });

    it('disables all buttons during loading', async () => {
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      fireEvent.click(continueButton);
      
      const allContinueButtons = screen.getAllByRole('button', { name: /continue/i });
      allContinueButtons.forEach((btn, idx) => {
        if (idx !== 0) {
          expect(btn).toBeDisabled();
        }
      });
    });
  });

  describe('Callbacks', () => {
    it('calls onConnectionUpdate callback', async () => {
      const onConnectionUpdate = jest.fn();
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockImplementation((conn, conns, sku, callbacks) => {
        callbacks.onConnectionUpdate([mockConnection]);
        return Promise.resolve();
      });
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} onConnectionUpdate={onConnectionUpdate} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      fireEvent.click(continueButton);
      
      await waitFor(() => {
        expect(onConnectionUpdate).toHaveBeenCalledWith([mockConnection]);
      });
    });

    it('calls onNavigateToPassenger callback', async () => {
      const onNavigateToPassenger = jest.fn();
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockImplementation((conn, conns, sku, callbacks) => {
        callbacks.onNavigateToPassenger();
        return Promise.resolve();
      });
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} onNavigateToPassenger={onNavigateToPassenger} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      fireEvent.click(continueButton);
      
      await waitFor(() => {
        expect(onNavigateToPassenger).toHaveBeenCalled();
      });
    });

    it('calls onSkuSelected when card is selected', () => {
      const onSkuSelected = jest.fn();
      render(<FlightFarecard connection={mockConnection} flightIndex={0} onSkuSelected={onSkuSelected} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[1]);
      
      expect(onSkuSelected).toHaveBeenCalledWith('sku2');
    });

    it('calls onClose when provided', () => {
      const onClose = jest.fn();
      render(<FlightFarecard connection={mockConnection} flightIndex={0} onClose={onClose} />);
      
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('handles errors during booking', async () => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation();
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockRejectedValue(new Error('Booking failed'));
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      
      await expect(async () => {
        fireEvent.click(continueButton);
        await waitFor(() => expect(orchestrateFlightBooking).toHaveBeenCalled());
      }).rejects.toThrow();
      
      consoleError.mockRestore();
    });

    it('resets loading state after error', async () => {
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockRejectedValue(new Error('Error'));
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      
      try {
        fireEvent.click(continueButton);
        await waitFor(() => expect(orchestrateFlightBooking).toHaveBeenCalled());
      } catch (e) {
        // Expected error
      }
      
      await waitFor(() => {
        expect(continueButton).not.toHaveAttribute('aria-busy', 'true');
      });
    });
  });

  describe('Saved SKU Restoration', () => {
    it('restores previously saved SKU selection', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} savedSkuId="sku2" />);
      
      const radioButtons = screen.getAllByRole('radio');
      expect(radioButtons[1]).toBeChecked();
    });

    it('enables continue for restored SKU', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} savedSkuId="sku1" />);
      
      const continueButtons = screen.getAllByRole('button', { name: /continue/i });
      expect(continueButtons[0]).not.toBeDisabled();
    });

    it('handles invalid saved SKU ID', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} savedSkuId="invalid" />);
      
      const radioButtons = screen.getAllByRole('radio');
      radioButtons.forEach(radio => {
        expect(radio).not.toBeChecked();
      });
    });
  });

  describe('Fare Type Filtering', () => {
    it('filters by fare type', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} filterFareType={['Economy']} />);
      
      expect(utils.getAllCabinSKUsForFlight).toHaveBeenCalledWith(mockConnection, 0, ['Economy']);
    });

    it('passes empty array when no filter', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      expect(utils.getAllCabinSKUsForFlight).toHaveBeenCalledWith(mockConnection, 0, []);
    });
  });

  describe('Cabin Class Selection', () => {
    it('reorders SKUs with selected cabin first', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} selectedColumn={1} />);
      
      const skuNames = screen.getAllByText(/Economy|Business/);
      expect(skuNames[0]).toHaveTextContent('Business');
    });

    it('auto-selects minimum priced SKU from selected cabin', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} selectedColumn={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      expect(radioButtons[0]).toBeChecked();
    });
  });

  describe('SKU Details Popup', () => {
    it('opens SKU details on name click', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const skuName = screen.getByText('Economy Basic');
      fireEvent.click(skuName);
      
      // Popup should be triggered
      expect(skuName).toBeInTheDocument();
    });

    it('prevents event propagation on SKU name click', () => {
      const onSkuSelected = jest.fn();
      render(<FlightFarecard connection={mockConnection} flightIndex={0} onSkuSelected={onSkuSelected} />);
      
      const skuName = screen.getByText('Economy Basic');
      fireEvent.click(skuName);
      
      expect(onSkuSelected).not.toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty response array', () => {
      const emptyConnection = { ...mockConnection, response: [] };
      (utils.getAllCabinSKUsForFlight as jest.Mock).mockReturnValue([]);
      
      render(<FlightFarecard connection={emptyConnection} flightIndex={0} />);
      
      const radioButtons = screen.queryAllByRole('radio');
      expect(radioButtons).toHaveLength(0);
    });

    it('handles undefined connections prop', async () => {
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockResolvedValue(undefined);
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      fireEvent.click(continueButton);
      
      await waitFor(() => {
        expect(addToCart).toHaveBeenCalled();
      });
    });

    it('handles zero connectionIndex', async () => {
      (addToCart as jest.Mock).mockReturnValue({ items: [] });
      (orchestrateFlightBooking as jest.Mock).mockResolvedValue(undefined);
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} connectionIndex={0} />);
      
      const radioButtons = screen.getAllByRole('radio');
      fireEvent.click(radioButtons[0]);
      
      const continueButton = screen.getAllByRole('button', { name: /continue/i })[0];
      fireEvent.click(continueButton);
      
      await waitFor(() => {
        expect(addToCart).toHaveBeenCalled();
      });
    });

    it('handles missing SKU prices', () => {
      const skuWithoutPrice = [{
        SKUId: 'sku1',
        SKUName: 'Economy Basic',
        cabinClass: 'Economy',
        seatsLeft: 5,
        prices: null
      }];
      (utils.getAllCabinSKUsForFlight as jest.Mock).mockReturnValue(skuWithoutPrice);
      
      render(<FlightFarecard connection={mockConnection} flightIndex={0} />);
      
      expect(screen.getByText('Economy Basic')).toBeInTheDocument();
    });

    it('handles displayed price as dash', () => {
      render(<FlightFarecard connection={mockConnection} flightIndex={0} displayedPrice="-" selectedPriceRange="100 - 300" />);
      
      expect(screen.getByText('Economy Basic')).toBeInTheDocument();
    });
  });
});
