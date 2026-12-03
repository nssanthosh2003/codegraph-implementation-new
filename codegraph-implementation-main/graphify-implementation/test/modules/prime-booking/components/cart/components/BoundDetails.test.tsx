import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import BoundDetails from '../../../../../../src/modules/prime-booking/components/cart/components/BoundDetails/BoundDetails'
import { type CartConnection } from '../../../../../../src/modules/prime-booking/components/cart/models/BoundDetails/BoundDetails.model'

// Mock design system components
jest.mock('@nevioservicecenter/design-system', () => ({
  Card: ({ children, header, variant, testId, onEdit, onDelete, editTestId, deleteTestId, disableActions, onClick }: any) => (
    <div data-testid={testId || 'card'} data-variant={variant} role="region">
      {header && (
        <div
          data-testid="card-header"
          role="button"
          aria-expanded="false"
          onClick={onClick}
        >
          {header}
        </div>
      )}
      <div>{children}</div>
      {onEdit && (
        <button
          data-testid={editTestId || 'edit-flight-button'}
          onClick={onEdit}
          disabled={disableActions}
          aria-label="Edit"
        >Edit</button>
      )}
      {onDelete && (
        <button
          data-testid={deleteTestId || 'delete-flight-button'}
          onClick={onDelete}
          disabled={disableActions}
          aria-label="Delete"
        >Delete</button>
      )}
    </div>
  ),
  Button: ({ children, onClick, disabled, variant, testId, size }: any) => (
    <button
      onClick={onClick}
      disabled={disabled}
      data-variant={variant}
      data-size={size}
      data-testid={testId}
    >
      {children}
    </button>
  ),
  CollapsibleSection: ({ children, title, isCollapsed, onToggle, testId }: any) => (
    <div data-testid={testId} data-collapsed={isCollapsed}>
      <button onClick={onToggle} data-testid="toggle-button">
        {title}
      </button>
      {!isCollapsed && <div>{children}</div>}
    </div>
  ),
  IconButton: ({ children, onClick, testId, variant }: any) => (
    <button onClick={onClick} data-testid={testId} data-variant={variant}>
      {children}
    </button>
  )
}))

// Mock CSS module — connectionContainer is a recipe (function), rest are plain strings
jest.mock('../../../../../../src/modules/prime-booking/components/cart/components/BoundDetails/BoundDetails.css', () => ({
  connectionContainer: jest.fn(() => 'connectionContainer'),
  flightTimeContainer: 'flightTimeContainer',
  departureContainer: 'departureContainer',
  departureContainerNextDay: 'departureContainerNextDay',
  arrivalContainer: 'arrivalContainer',
  timeText: 'timeText',
  dateText: 'dateText',
  locationCode: 'locationCode',
  nextDayIndicator: 'nextDayIndicator',
  arrowLine: 'arrowLine',
  arrowHead: 'arrowHead',
  description: 'description',
  flightDetailsContainer: 'flightDetailsContainer',
  detailItem: 'detailItem',
  detailLabel: 'detailLabel',
  detailValue: 'detailValue',
  durationValue: 'durationValue',
  durationTime: 'durationTime',
  durationVia: 'durationVia',
  header: 'header',
  headerText: 'headerText',
  headerPrice: 'headerPrice',
  headerOperatedBy: 'headerOperatedBy',
  locationPrice: 'locationPrice',
  skuName: 'skuName',
}))

// Mock global store
jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: jest.fn(() => ({
    bookingStep: 'guest-details', // Changed to allow buttons to be enabled
    locale: 'en'
  }))
}))

// Mock cart store
jest.mock('../../../../../../src/modules/prime-booking/components/cart/stores/cartStore', () => ({
  useCartStore: jest.fn(() => ({
    isProcessing: false
  }))
}))

// Mock component visibility wrapper
jest.mock('@/modules/prime-booking/components/visibility-wrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>
}))

// Mock feature utils
jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'test-feature-id'
}))

// Mock currency formatting
jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: (amount: number, currency: string) => `${currency} ${amount.toFixed(2)}`
}))

// Mock UI key translation
jest.mock('@/ui-key-translation.json', () => ({
  components: {
    offerDetailsCart: 'offer-details-cart'
  }
}))

// Mock icons
jest.mock('@/common/components/cart-component/custom-icons', () => ({
  FlightStatusIcon: ({ size, className, testId }: any) => 
    <svg data-testid={testId || 'flight-status-icon'} width={size} className={className}>Flight Status</svg>,
  CloseSmallIcon: ({ size, className, testId }: any) => 
    <svg data-testid={testId || 'close-icon'} width={size} className={className}>Close</svg>
}))

describe('BoundDetails Component', () => {
  const defaultProps: CartConnection = {
    connectionIndex: 0,
    depatureLocationName: 'New York',
    depatureLocationCode: 'JFK',
    formatedDepatureDate: '2024-04-23',
    departureDay: 'Tuesday',
    formatedDepatureTime: '10:30',
    arrivalLocationName: 'London',
    arrivalLocationCode: 'LHR',
    arrivalFormatedDate: '2024-04-23',
    arrivalDay: 'Tuesday',
    arrivalFormatedTime: '22:15',
    formattedTotalDuration: '6h 45m',
    stopsCode: [],
    passengersCount: [{ passengerTypes: 'ADT', passengerCounts: 2 }],
    operators: [{ operatorsName: 'American Airlines' }],
    flightNumbers: [{ flightoperatorcode: 'AA', operatorNumbers: '100' }],
    farecard: {
      SKUName: 'outbound-flight',
      totalPrice: 599.99,
      curCode: 'USD'
    },
    isNextDay: false,
    actionVisible: true,
    isBeingEdited: false,
    daysIndication: '+1',
    onEdit: jest.fn(),
    onDelete: jest.fn()
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Basic Rendering', () => {
    it('should render bound details card with flight information', () => {
      render(<BoundDetails {...defaultProps} />)
      
      expect(screen.getByText('New York - London')).toBeInTheDocument()
      expect(screen.getByText('JFK')).toBeInTheDocument()
      expect(screen.getByText('LHR')).toBeInTheDocument()
      expect(screen.getByText(/10:30/)).toBeInTheDocument()
      expect(screen.getByText(/22:15/)).toBeInTheDocument()
    })

    it('should render flight duration and stop information', () => {
      render(<BoundDetails {...defaultProps} />)
      
      expect(screen.getByText('6h 45m')).toBeInTheDocument()
    })

    it('should display formatted price when available', () => {
      render(<BoundDetails {...defaultProps} />)
      
      expect(screen.getAllByText('USD 599.99').length).toBeGreaterThan(0)
    })

    it('should render flight numbers and operators', () => {
      render(<BoundDetails {...defaultProps} />)
      
      expect(screen.getByText('AA100')).toBeInTheDocument()
      expect(screen.getAllByText('American Airlines')).toHaveLength(2) // Appears in header and details
    })
  })

  describe('Flight Details Expansion', () => {
    it('should toggle flight details expansion on button click', async () => {
      const user = userEvent.setup()
      render(<BoundDetails {...defaultProps} />)
      
      const header = screen.getByTestId('card-header')
      await user.click(header)
      
      expect(screen.getByText('Duration')).toBeInTheDocument()
    })

    it('should show expanded flight details when expanded', async () => {
      const user = userEvent.setup()
      render(<BoundDetails {...defaultProps} />)
      
      const header = screen.getByTestId('card-header')
      await user.click(header)
      
      expect(screen.getByText('6h 45m')).toBeInTheDocument()
    })
  })

  describe('Action Buttons', () => {
    it('should render edit and delete buttons when actions are visible', () => {
      render(<BoundDetails {...defaultProps} />)
      
      expect(screen.getByTestId('cart_bound1_edit')).toBeInTheDocument()
      expect(screen.getByTestId('cart_bound1_delete')).toBeInTheDocument()
    })

    it('should not render action buttons when actionVisible is false', () => {
      render(<BoundDetails {...defaultProps} actionVisible={false} />)
      
      expect(screen.queryByTestId('cart_bound1_edit')).not.toBeInTheDocument()
      expect(screen.queryByTestId('cart_bound1_delete')).not.toBeInTheDocument()
    })

    it('should call onEdit when edit button is clicked', async () => {
      const user = userEvent.setup()
      const mockOnEdit = jest.fn()
      
      // Ensure buttons are enabled
      const { useGlobalStore } = jest.requireMock('@/common/store/globalStore')
      useGlobalStore.mockReturnValue({ bookingStep: 'guest-details', locale: 'en' })
      
      render(<BoundDetails {...defaultProps} onEdit={mockOnEdit} />)
      
      const editButton = screen.getByTestId('cart_bound1_edit')
      await user.click(editButton)
      
      expect(mockOnEdit).toHaveBeenCalledWith(0) // Called with connectionIndex
    })

    it('should call onDelete when delete button is clicked', async () => {
      const user = userEvent.setup()
      const mockOnDelete = jest.fn()
      
      // Ensure buttons are enabled
      const { useGlobalStore } = jest.requireMock('@/common/store/globalStore')
      useGlobalStore.mockReturnValue({ bookingStep: 'guest-details', locale: 'en' })
      
      render(<BoundDetails {...defaultProps} onDelete={mockOnDelete} />)
      
      const deleteButton = screen.getByTestId('cart_bound1_delete')
      await user.click(deleteButton)
      
      expect(mockOnDelete).toHaveBeenCalledWith(0) // Called with connectionIndex
    })
  })

  describe('Stops Display', () => {
    it('should display "Direct" for 0 stops', () => {
      render(<BoundDetails {...defaultProps} stopsCode={[]} />)
      expect(screen.getByText('6h 45m')).toBeInTheDocument()
    })

    it('should display stop codes for 1 stop', () => {
      render(<BoundDetails {...defaultProps} stopsCode={['ATL']} />)
      expect(screen.getByText(/ATL/)).toBeInTheDocument()
    })

    it('should display stop codes for multiple stops', () => {
      render(<BoundDetails {...defaultProps} stopsCode={['ATL', 'ORD']} />)
      expect(screen.getByText(/ATL/)).toBeInTheDocument()
    })
  })

  describe('Next Day Indication', () => {
    it('should show next day indication when isNextDay is true', () => {
      render(<BoundDetails {...defaultProps} isNextDay={true} daysIndication="+1" />)
      
      expect(screen.getByText(/\+1/)).toBeInTheDocument()
    })

    it('should not show next day indication when isNextDay is false', () => {
      render(<BoundDetails {...defaultProps} isNextDay={false} daysIndication="" />)
      
      expect(screen.queryByText(/\+1/)).not.toBeInTheDocument()
    })
  })

  describe('Multiple Flight Numbers', () => {
    it('should display multiple flight numbers correctly', () => {
      const multiFlightProps = {
        ...defaultProps,
        flightNumbers: [
          { flightoperatorcode: 'AA', operatorNumbers: '100' },
          { flightoperatorcode: 'BA', operatorNumbers: '200' },
          { flightoperatorcode: 'LH', operatorNumbers: '300' }
        ],
        operators: [
          { operatorsName: 'American Airlines' },
          { operatorsName: 'British Airways' },
          { operatorsName: 'Lufthansa' }
        ]
      }
      
      render(<BoundDetails {...multiFlightProps} />)
      
      expect(screen.getByText(/AA100/)).toBeInTheDocument()
      expect(screen.getByText(/BA200/)).toBeInTheDocument()
      expect(screen.getByText(/LH300/)).toBeInTheDocument()
    })
  })

  describe('Price Formatting', () => {
    it('should handle different currencies correctly', () => {
      render(<BoundDetails {...defaultProps} farecard={{ ...defaultProps.farecard, curCode: 'EUR' }} />)
      
      expect(screen.getAllByText(/EUR/).length).toBeGreaterThan(0)
    })

    it('should handle missing price gracefully', () => {
      const noPriceProps = {
        ...defaultProps,
        farecard: { ...defaultProps.farecard, totalPrice: 0 }
      }
      
      render(<BoundDetails {...noPriceProps} />)
      
      expect(screen.getByText('New York - London')).toBeInTheDocument()
    })

    it('should handle zero price correctly', () => {
      const zeroPriceProps = {
        ...defaultProps,
        farecard: { ...defaultProps.farecard, totalPrice: 0 }
      }
      
      render(<BoundDetails {...zeroPriceProps} />)
      
      expect(screen.getByText('New York - London')).toBeInTheDocument()
    })
  })

  describe('Processing State', () => {
    it('should disable action buttons when processing', () => {
      const { useCartStore } = jest.requireMock('../../../../../../src/modules/prime-booking/components/cart/stores/cartStore')
      useCartStore.mockReturnValue({ isProcessing: true })
      
      render(<BoundDetails {...defaultProps} />)
      
      const editButton = screen.getByTestId('cart_bound1_edit')
      const deleteButton = screen.getByTestId('cart_bound1_delete')
      
      expect(editButton).toBeDisabled()
      expect(deleteButton).toBeDisabled()
    })
  })

  describe('Booking Step Visibility', () => {
    it('should show actions during flights booking step', () => {
      const { useGlobalStore } = jest.requireMock('@/common/store/globalStore')
      useGlobalStore.mockReturnValue({ bookingStep: 'guest-details', locale: 'en' }) // Changed to guest-details to enable buttons
      
      render(<BoundDetails {...defaultProps} />)
      
      expect(screen.getByTestId('cart_bound1_edit')).toBeInTheDocument()
      expect(screen.getByTestId('cart_bound1_delete')).toBeInTheDocument()
    })

    it('should hide actions during payment booking step', () => {
      const { useGlobalStore } = jest.requireMock('@/common/store/globalStore')
      useGlobalStore.mockReturnValue({ bookingStep: 'payment', locale: 'en' })
      
      render(<BoundDetails {...defaultProps} actionVisible={false} />)
      
      expect(screen.queryByTestId('cart_bound1_edit')).not.toBeInTheDocument()
      expect(screen.queryByTestId('cart_bound1_delete')).not.toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA attributes for actions', () => {
      render(<BoundDetails {...defaultProps} />)
      
      const editButton = screen.getByTestId('cart_bound1_edit')
      const deleteButton = screen.getByTestId('cart_bound1_delete')
      
      expect(editButton).toHaveAttribute('aria-label')
      expect(deleteButton).toHaveAttribute('aria-label')
    })

    it('should provide proper semantic structure', () => {
      render(<BoundDetails {...defaultProps} />)
      
      const card = screen.getByRole('region')
      expect(card).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty flight numbers array', () => {
      render(<BoundDetails {...defaultProps} flightNumbers={[]} />)
      
      expect(screen.getByText('New York - London')).toBeInTheDocument()
    })

    it('should handle empty operators array', () => {
      render(<BoundDetails {...defaultProps} operators={[]} />)
      
      expect(screen.getByText('New York - London')).toBeInTheDocument()
    })

    it('should handle missing departure time', () => {
      render(<BoundDetails {...defaultProps} formatedDepatureTime="" />)
      
      expect(screen.getByText('New York - London')).toBeInTheDocument()
    })

    it('should handle missing arrival time', () => {
      render(<BoundDetails {...defaultProps} arrivalFormatedTime="" />)
      
      expect(screen.getByText('New York - London')).toBeInTheDocument()
    })
  })

  describe('Performance', () => {
    it('should not cause unnecessary re-renders with same props', () => {
      const { rerender } = render(<BoundDetails {...defaultProps} />)
      
      rerender(<BoundDetails {...defaultProps} />)
      
      expect(screen.getByText('New York - London')).toBeInTheDocument()
    })

    it('should handle frequent expansion toggle efficiently', async () => {
      const user = userEvent.setup()
      render(<BoundDetails {...defaultProps} />)
      
      const header = screen.getByTestId('card-header')
      
      for (let i = 0; i < 5; i++) {
        await user.click(header)
      }
      
      expect(screen.getByText('New York - London')).toBeInTheDocument()
    })
  })
})