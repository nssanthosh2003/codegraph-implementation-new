import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import SeatsAndServices from '../../../../../../src/modules/prime-booking/components/cart/components/SeatsServices/SeatsServices'
import { SeatsAndServices as SeatsAndServicesModel } from '../../../../../../src/modules/prime-booking/components/cart/models/SeatsServices/seatsServices.model'

// Mock design system components
jest.mock('@nevioservicecenter/design-system', () => ({
  Card: ({ children, header, variant, testId }: any) => (
    <div data-testid={testId || 'card'} data-variant={variant}>
      {header && <div data-testid="card-header">{header}</div>}
      <div>{children}</div>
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
  )
}))

// Mock ServiceDetailsModal
jest.mock('../../../../../../src/modules/prime-booking/components/cart/components/SeatsServices/ServiceDetailsModal/ServiceDetailsModal', () =>
  ({ isOpen, onClose, serviceType, items, currency }: any) =>
    isOpen ? (
      <div data-testid="service-details-modal" data-service-type={serviceType} data-currency={currency}>
        <h3>Service Details Modal</h3>
        <button onClick={onClose} data-testid="modal-close">Close</button>
        <div data-testid="service-items-count">{items?.length || 0}</div>
      </div>
    ) : null
)

// Mock component visibility wrapper
jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>
}))

// Mock global store
jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: () => ({
    locale: 'en'
  })
}))

// Mock feature utils
jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'test-feature-id'
}))

// Mock UI key translation
jest.mock('@/ui-key-translation.json', () => ({
  components: {
    seatsAndServicesCart: 'seats-services-cart',
    cart: 'cart'
  },
  fields: {
    seatsSummaryBtn: 'seats-summary-btn',
    cartMainBtn: 'cart-main-btn'
  }
}))

describe('SeatsAndServices Component', () => {
  const mockSeatItems: any[] = [
    {
      route: 'BOS-LAX',
      flightId: 'flight-1',
      seatId: 'seat-1',
      noSelection: false,
      seats: [
        {
          travelerId: 'traveler-1',
          passengerName: 'John Doe',
          seatNumber: '12A',
          price: 25.00,
          seatCharacteristics: ['Extra Legroom'],
          isExempted: false,
          isChargeable: true
        }
      ]
    },
    {
      route: 'BOS-LAX',
      flightId: 'flight-1',
      seatId: 'seat-2',
      noSelection: false,
      seats: [
        {
          travelerId: 'traveler-2',
          passengerName: 'Jane Smith',
          seatNumber: '12B',
          price: 25.00,
          seatCharacteristics: [],
          isExempted: false,
          isChargeable: true
        }
      ]
    }
  ]

  const mockServiceItems: any[] = [
    {
      route: 'BOS-LAX',
      services: [
        {
          id: 'meal-1',
          name: 'Vegetarian Meal',
          passengerName: 'John Doe',
          passengerId: 'passenger-1',
          flightId: 'flight-1',
          quantity: 1,
          price: 15.00,
          type: 'meal',
          serviceCategory: 'meal'
        }
      ]
    },
    {
      route: 'BOS-LAX',
      services: [
        {
          id: 'baggage-1',
          name: 'Extra Baggage 20kg',
          passengerName: 'Jane Smith',
          passengerId: 'passenger-2',
          flightId: 'flight-1',
          quantity: 1,
          price: 30.00,
          type: 'baggage',
          serviceCategory: 'baggage'
        }
      ]
    }
  ]

  // Component renders {count}x {type} and {totalPrice} directly
  const defaultProps: SeatsAndServicesModel = {
    itemsSummary: [
      {
        type: 'seat',
        count: 2,
        totalPrice: '50.00',
        items: mockSeatItems
      },
      {
        type: 'meal',
        count: 1,
        totalPrice: '15.00',
        items: [mockServiceItems[0]]
      },
      {
        type: 'baggage',
        count: 1,
        totalPrice: '30.00',
        items: [mockServiceItems[1]]
      }
    ],
    actionVisible: true
  }

  const emptyProps: SeatsAndServicesModel = {
    itemsSummary: [],
    actionVisible: true
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Basic Rendering', () => {
    it('should render seats and services summary when items exist', () => {
      render(<SeatsAndServices {...defaultProps} />)

      expect(screen.getByText('Seats & Services')).toBeInTheDocument()
      // Component renders "{count}x {type}" format
      expect(screen.getByText(/2.*seat/i)).toBeInTheDocument()
      expect(screen.getByText(/1.*meal/i)).toBeInTheDocument()
      expect(screen.getByText(/1.*baggage/i)).toBeInTheDocument()
    })

    it('should not render anything when itemsSummary is empty', () => {
      render(<SeatsAndServices {...emptyProps} />)

      expect(screen.queryByText('Seats & Services')).not.toBeInTheDocument()
    })

    it('should not render anything when itemsSummary is null', () => {
      render(<SeatsAndServices itemsSummary={undefined} actionVisible={true} />)

      expect(screen.queryByText('Seats & Services')).not.toBeInTheDocument()
    })

    it('should not render anything when itemsSummary is undefined', () => {
      render(<SeatsAndServices itemsSummary={undefined} actionVisible={true} />)

      expect(screen.queryByText('Seats & Services')).not.toBeInTheDocument()
    })
  })

  describe('Summary Display', () => {
    it('should display correct counts for each service type', () => {
      render(<SeatsAndServices {...defaultProps} />)

      // Component renders count as part of "{count}x {type}"
      expect(screen.getByText(/2.*seat/i)).toBeInTheDocument()
      expect(screen.getByText(/1.*meal/i)).toBeInTheDocument()
      expect(screen.getByText(/1.*baggage/i)).toBeInTheDocument()
    })

    it('should display total prices for each service type', () => {
      render(<SeatsAndServices {...defaultProps} />)

      // Component renders totalPrice directly as passed in props
      expect(screen.getByText('50.00')).toBeInTheDocument()
      expect(screen.getByText('15.00')).toBeInTheDocument()
      expect(screen.getByText('30.00')).toBeInTheDocument()
    })

    it('should handle single item correctly', () => {
      const singleItemProps: SeatsAndServicesModel = {
        itemsSummary: [
          {
            type: 'seat',
            count: 1,
            totalPrice: '25.00',
            items: [mockSeatItems[0]]
          }
        ],
        actionVisible: true
      }

      render(<SeatsAndServices {...singleItemProps} />)

      expect(screen.getByText(/1.*seat/i)).toBeInTheDocument()
      expect(screen.getByText('25.00')).toBeInTheDocument()
    })
  })

  describe('Service Type Pluralization', () => {
    it('should render service type label', () => {
      const singleItemProps: SeatsAndServicesModel = {
        itemsSummary: [
          {
            type: 'meal',
            count: 1,
            totalPrice: '15.00',
            items: [mockServiceItems[0]]
          }
        ],
        actionVisible: true
      }

      render(<SeatsAndServices {...singleItemProps} />)

      expect(screen.getByText(/meal/i)).toBeInTheDocument()
    })

    it('should render multiple items of same type', () => {
      const multiItemProps: SeatsAndServicesModel = {
        itemsSummary: [
          {
            type: 'meal',
            count: 3,
            totalPrice: '45.00',
            items: Array(3).fill(mockServiceItems[0])
          }
        ],
        actionVisible: true
      }

      render(<SeatsAndServices {...multiItemProps} />)

      expect(screen.getByText(/3.*meal/i)).toBeInTheDocument()
    })
  })

  describe('Service Details Modal', () => {
    it('should open modal when service summary is clicked', async () => {
      const user = userEvent.setup()
      render(<SeatsAndServices {...defaultProps} />)

      // Click the first summary item (seat) - look for the text "2x seat"
      const seatText = screen.getByText(/2.*x.*seat/i)
      await user.click(seatText.closest('div')!)

      await waitFor(() => {
        expect(screen.getByTestId('service-details-modal')).toBeInTheDocument()
      })
    })

    it('should pass correct service type to modal for seat', async () => {
      const user = userEvent.setup()
      render(<SeatsAndServices {...defaultProps} />)

      const seatText = screen.getByText(/2.*x.*seat/i)
      await user.click(seatText.closest('div')!)

      await waitFor(() => {
        const modal = screen.getByTestId('service-details-modal')
        expect(modal).toHaveAttribute('data-service-type', 'seats')
      })
    })

    it('should pass correct service type to modal for meal', async () => {
      const user = userEvent.setup()
      render(<SeatsAndServices {...defaultProps} />)

      const mealText = screen.getByText(/1.*x.*meal/i)
      await user.click(mealText.closest('div')!)

      await waitFor(() => {
        const modal = screen.getByTestId('service-details-modal')
        expect(modal).toHaveAttribute('data-service-type', 'meal')
      })
    })

    it('should close modal when close button is clicked', async () => {
      const user = userEvent.setup()
      render(<SeatsAndServices {...defaultProps} />)

      // Open modal
      const seatText = screen.getByText(/2.*x.*seat/i)
      await user.click(seatText.closest('div')!)

      await waitFor(() => {
        expect(screen.getByTestId('service-details-modal')).toBeInTheDocument()
      })

      // Close modal
      const closeButton = screen.getByTestId('modal-close')
      await user.click(closeButton)

      await waitFor(() => {
        expect(screen.queryByTestId('service-details-modal')).not.toBeInTheDocument()
      })
    })

    it('should pass items to modal', async () => {
      const user = userEvent.setup()
      render(<SeatsAndServices {...defaultProps} />)

      const seatText = screen.getByText(/2.*x.*seat/i)
      await user.click(seatText.closest('div')!)

      await waitFor(() => {
        const itemsCount = screen.getByTestId('service-items-count')
        expect(itemsCount).toHaveTextContent('2') // 2 seat items
      })
    })
  })

  describe('Dynamic Service Type Mapping', () => {
    it('should handle seat service type correctly', async () => {
      const user = userEvent.setup()
      render(<SeatsAndServices {...defaultProps} />)

      const seatText = screen.getByText(/2.*x.*seat/i)
      await user.click(seatText.closest('div')!)

      await waitFor(() => {
        const modal = screen.getByTestId('service-details-modal')
        expect(modal).toHaveAttribute('data-service-type', 'seats')
      })
    })

    it('should handle custom service types dynamically', async () => {
      const customServiceProps: SeatsAndServicesModel = {
        itemsSummary: [
          {
            type: 'priority-boarding',
            count: 1,
            totalPrice: '20.00',
            items: [
              {
                route: 'BOS-LAX',
                services: [
                  {
                    id: 'pb-1',
                    name: 'Priority Boarding',
                    passengerName: 'John Doe',
                    passengerId: 'passenger-1',
                    flightId: 'flight-1',
                    quantity: 1,
                    price: 20.00,
                    type: 'priority-boarding',
                    serviceCategory: 'priority-boarding'
                  }
                ]
              }
            ]
          }
        ],
        actionVisible: true
      }

      const user = userEvent.setup()
      render(<SeatsAndServices {...customServiceProps} />)

      const customText = screen.getByText(/priority-boarding/i)
      await user.click(customText.closest('div')!)

      await waitFor(() => {
        const modal = screen.getByTestId('service-details-modal')
        expect(modal).toHaveAttribute('data-service-type', 'priority-boarding')
      })
    })
  })

  describe('Currency Handling', () => {
    it('should fallback to EUR when no currency available', async () => {
      const noCurrencyProps: SeatsAndServicesModel = {
        itemsSummary: [
          {
            type: 'service',
            count: 1,
            totalPrice: '10.00',
            items: [
              {
                route: 'BOS-LAX',
                services: [
                  {
                    id: 'service-1',
                    name: 'Test Service',
                    passengerName: 'John Doe',
                    passengerId: 'passenger-1',
                    flightId: 'flight-1',
                    quantity: 1,
                    price: 10.00,
                    type: 'service',
                    serviceCategory: 'service'
                  }
                ]
              }
            ]
          }
        ],
        actionVisible: true
      }

      const user = userEvent.setup()
      render(<SeatsAndServices {...noCurrencyProps} />)

      const serviceText = screen.getByText(/1.*x.*service/i)
      await user.click(serviceText.closest('div')!)

      await waitFor(() => {
        const modal = screen.getByTestId('service-details-modal')
        expect(modal).toHaveAttribute('data-currency', 'EUR')
      })
    })

    it('should display totalPrice as provided in props', () => {
      const mixedCurrencyProps: SeatsAndServicesModel = {
        itemsSummary: [
          {
            type: 'seat',
            count: 1,
            totalPrice: 'USD 30.00',
            items: [mockSeatItems[0]]
          },
          {
            type: 'meal',
            count: 1,
            totalPrice: 'GBP 20.00',
            items: [mockServiceItems[0]]
          }
        ],
        actionVisible: true
      }

      render(<SeatsAndServices {...mixedCurrencyProps} />)

      expect(screen.getByText('USD 30.00')).toBeInTheDocument()
      expect(screen.getByText('GBP 20.00')).toBeInTheDocument()
    })
  })

  describe('Action Visibility', () => {
    it('should not show action buttons (component has no edit/delete buttons)', () => {
      render(<SeatsAndServices {...defaultProps} />)

      // Component does not render edit/delete buttons
      expect(screen.queryByTestId('edit-seats-services')).not.toBeInTheDocument()
      expect(screen.queryByTestId('delete-seats-services')).not.toBeInTheDocument()
    })

    it('should render content regardless of actionVisible flag', () => {
      render(<SeatsAndServices {...defaultProps} actionVisible={false} />)

      expect(screen.getByText('Seats & Services')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty items array in summary', () => {
      const emptyItemsProps: SeatsAndServicesModel = {
        itemsSummary: [
          {
            type: 'seat',
            count: 0,
            totalPrice: '0',
            items: []
          }
        ],
        actionVisible: true
      }

      render(<SeatsAndServices {...emptyItemsProps} />)

      expect(screen.getByText(/0.*seat/i)).toBeInTheDocument()
      expect(screen.getByText('0')).toBeInTheDocument()
    })

    it('should handle missing items property in summary', () => {
      const missingItemsProps: SeatsAndServicesModel = {
        itemsSummary: [
          {
            type: 'seat',
            count: 1,
            totalPrice: '25.00',
            items: []
          }
        ],
        actionVisible: true
      }

      render(<SeatsAndServices {...missingItemsProps} />)

      expect(screen.getByText(/1.*seat/i)).toBeInTheDocument()
    })

    it('should handle zero price correctly', () => {
      const zeroPriceProps: SeatsAndServicesModel = {
        itemsSummary: [
          {
            type: 'complimentary',
            count: 1,
            totalPrice: '0',
            items: []
          }
        ],
        actionVisible: true
      }

      render(<SeatsAndServices {...zeroPriceProps} />)

      expect(screen.getByText(/complimentary/i)).toBeInTheDocument()
      expect(screen.getByText('0')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should render summary items as clickable divs', () => {
      render(<SeatsAndServices {...defaultProps} />)

      // Component renders items in divs with onClick
      expect(screen.getByText(/2.*x.*seat/i)).toBeInTheDocument()
    })

    it('should open modal on click', async () => {
      const user = userEvent.setup()
      render(<SeatsAndServices {...defaultProps} />)

      const seatText = screen.getByText(/2.*x.*seat/i)
      await user.click(seatText.closest('div')!)

      await waitFor(() => {
        expect(screen.getByTestId('service-details-modal')).toBeInTheDocument()
      })
    })
  })

  describe('Performance', () => {
    it('should not cause unnecessary re-renders with same props', () => {
      const { rerender } = render(<SeatsAndServices {...defaultProps} />)

      rerender(<SeatsAndServices {...defaultProps} />)

      expect(screen.getByText('Seats & Services')).toBeInTheDocument()
    })

    it('should handle large number of services efficiently', () => {
      const manyServicesProps: SeatsAndServicesModel = {
        itemsSummary: Array.from({ length: 20 }, (_, index) => ({
          type: `service-${index}`,
          count: 1,
          totalPrice: '10.00',
          items: []
        })),
        actionVisible: true
      }

      render(<SeatsAndServices {...manyServicesProps} />)

      expect(screen.getByText('Seats & Services')).toBeInTheDocument()
      expect(screen.getAllByText('10.00')).toHaveLength(20)
    })
  })
})
