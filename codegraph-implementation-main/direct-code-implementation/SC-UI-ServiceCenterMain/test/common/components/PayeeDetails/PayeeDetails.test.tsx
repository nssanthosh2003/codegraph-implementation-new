/**
 * PayeeDetails Component Tests
 * Comprehensive test suite for PayeeDetails slide-down panel
 */
import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PayeeDetails } from '@/common/components/PayeeDetails/PayeeDetails'
import { useGlobalStore } from '@/common/store/store/globalStore'
import { usePaymentStore } from '@/modules/prime-booking/components/payment-link/stores/paymentStore'
import type { PayeeFormData } from '@/common/components/PayeeDetails/types'

// Mock stores
jest.mock('@/common/store/store/globalStore')
jest.mock('@/modules/prime-booking/components/payment-link/stores/paymentStore')

// Mock child components
jest.mock('@/common/components/PayeeDetails/PayeeDetailsTabs', () => ({
  PayeeDetailsTabs: ({ tabs, selectedTabId, onTabSelect }: any) => (
    <div data-testid="payee-tabs">
      {tabs.map((tab: any) => (
        <button
          key={tab.id}
          data-testid={`tab-${tab.id}`}
          data-selected={tab.id === selectedTabId}
          onClick={() => onTabSelect(tab.id)}
        >
          {tab.displayName}
        </button>
      ))}
    </div>
  )
}))

jest.mock('@/common/components/PayeeDetails/PayeeDetailsForm', () => ({
  PayeeDetailsForm: ({ formData, formErrors, onFormChange }: any) => (
    <div data-testid="payee-form">
      <input
        data-testid="firstName-input"
        value={formData.firstName}
        onChange={(e) => onFormChange('firstName', e.target.value)}
      />
      <input
        data-testid="email-input"
        value={formData.email}
        onChange={(e) => onFormChange('email', e.target.value)}
      />
      {formErrors.firstName && (
        <span data-testid="firstName-error">{formErrors.firstName}</span>
      )}
    </div>
  )
}))

describe('PayeeDetails', () => {
  const mockOnConfirm = jest.fn()
  const mockOnClose = jest.fn()
  const mockSetPayeeFormData = jest.fn()
  const mockUpdatePayeeFormField = jest.fn()
  const mockSetSelectedPassengerId = jest.fn()
  const mockSetOrderId = jest.fn()

  const defaultProps = {
    isOpen: true,
    orderId: 'ORD-12345',
    totalPayable: '1500.00',
    currency: 'USD',
    expiresIn: 660,
    loading: false,
    onConfirm: mockOnConfirm,
    onClose: mockOnClose
  }

  const mockPassengers = [
    {
      id: 'ADT-1',
      personalDetails: { firstName: 'John', lastName: 'Doe' },
      contact: [{ email: 'john@example.com', mobileNumber: '1234567890' }],
      address: [{ country: 'US', street: '123 Main St' }]
    },
    {
      id: 'ADT-2',
      personalDetails: { firstName: 'Jane', lastName: 'Smith' },
      contact: [{ email: 'jane@example.com', mobileNumber: '9876543210' }],
      address: [{ country: 'UK' }]
    }
  ]

  const mockPayeeFormData: PayeeFormData = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    contactNumber: '1234567890',
    language: 'en',
    country: 'US',
    officeId: 'NYC-01',
    remarks: 'Test remarks for payment'
  }

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()

    // Mock useGlobalStore
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      passengers: mockPassengers
    })

    // Mock usePaymentStore
    ;(usePaymentStore as unknown as jest.Mock).mockReturnValue({
      payeeFormData: mockPayeeFormData,
      selectedPassengerId: 'ADT-1',
      setPayeeFormData: mockSetPayeeFormData,
      updatePayeeFormField: mockUpdatePayeeFormField,
      setSelectedPassengerId: mockSetSelectedPassengerId,
      setOrderId: mockSetOrderId
    })
  })

  afterEach(() => {
    jest.runOnlyPendingTimers()
    jest.useRealTimers()
  })

  describe('Rendering', () => {
    it('renders correctly when open', () => {
      render(<PayeeDetails {...defaultProps} />)

      expect(screen.getByRole('region', { name: /payee details/i })).toBeInTheDocument()
      expect(screen.getByText(/total payable/i)).toBeInTheDocument()
      expect(screen.getByText('USD 1500.00')).toBeInTheDocument()
    })

    it('does not render when closed', () => {
      render(<PayeeDetails {...defaultProps} isOpen={false} />)

      expect(screen.queryByRole('region', { name: /payee details/i })).not.toBeInTheDocument()
    })

    it('renders countdown timer with correct initial time', () => {
      render(<PayeeDetails {...defaultProps} expiresIn={660} />)

      expect(screen.getByText(/expires in 11m 00s/i)).toBeInTheDocument()
    })

    it('renders passenger tabs when passengers exist', () => {
      render(<PayeeDetails {...defaultProps} />)

      expect(screen.getByTestId('payee-tabs')).toBeInTheDocument()
      expect(screen.getByTestId('tab-ADT-1')).toBeInTheDocument()
      expect(screen.getByTestId('tab-ADT-2')).toBeInTheDocument()
    })

    it('renders form fields', () => {
      render(<PayeeDetails {...defaultProps} />)

      expect(screen.getByTestId('payee-form')).toBeInTheDocument()
    })

    it('renders confirm button with correct text', () => {
      render(<PayeeDetails {...defaultProps} />)

      expect(screen.getByRole('button', { name: /confirm payment details/i })).toBeInTheDocument()
      expect(screen.getByText('Confirm')).toBeInTheDocument()
    })

    it('does not render cancel button by default', () => {
      render(<PayeeDetails {...defaultProps} />)

      expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
    })

    it('renders cancel button when showCancelButton is true', () => {
      render(<PayeeDetails {...defaultProps} showCancelButton={true} />)

      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
    })

    it('renders loading state correctly', () => {
      render(<PayeeDetails {...defaultProps} loading={true} />)

      expect(screen.getByText(/processing/i)).toBeInTheDocument()
    })
  })

  describe('Resend Mode', () => {
    const initialFormData: Partial<PayeeFormData> = {
      firstName: 'Alice',
      lastName: 'Williams',
      email: 'alice@example.com',
      contactNumber: '5555555555',
      language: 'en',
      country: 'CA',
      officeId: 'TOR-01',
      remarks: 'Resend payment link request'
    }

    it('does not render tabs in resend mode', () => {
      render(<PayeeDetails {...defaultProps} initialFormData={initialFormData} />)

      expect(screen.queryByTestId('payee-tabs')).not.toBeInTheDocument()
    })

    it('does not render total payable and timer in resend mode', () => {
      render(<PayeeDetails {...defaultProps} initialFormData={initialFormData} />)

      expect(screen.queryByText(/total payable/i)).not.toBeInTheDocument()
      expect(screen.queryByText(/expires in/i)).not.toBeInTheDocument()
    })

    it('renders "Resend Payment Link" button text in resend mode', () => {
      render(<PayeeDetails {...defaultProps} initialFormData={initialFormData} />)

      expect(screen.getByText('Resend Payment Link')).toBeInTheDocument()
    })

    it('shows "Sending..." when loading in resend mode', () => {
      render(<PayeeDetails {...defaultProps} initialFormData={initialFormData} loading={true} />)

      expect(screen.getByText('Sending...')).toBeInTheDocument()
    })
  })

  describe('Countdown Timer', () => {
    it('counts down seconds correctly', () => {
      render(<PayeeDetails {...defaultProps} expiresIn={660} />)

      expect(screen.getByText(/expires in 11m 00s/i)).toBeInTheDocument()

      jest.advanceTimersByTime(1000)
      expect(screen.getByText(/expires in 10m 59s/i)).toBeInTheDocument()

      jest.advanceTimersByTime(5000)
      expect(screen.getByText(/expires in 10m 54s/i)).toBeInTheDocument()
    })

    it('stops at zero', () => {
      render(<PayeeDetails {...defaultProps} expiresIn={2} />)

      expect(screen.getByText(/expires in 0m 02s/i)).toBeInTheDocument()

      jest.advanceTimersByTime(1000)
      expect(screen.getByText(/expires in 0m 01s/i)).toBeInTheDocument()

      jest.advanceTimersByTime(1000)
      expect(screen.getByText(/expires in 0m 00s/i)).toBeInTheDocument()

      jest.advanceTimersByTime(5000)
      expect(screen.getByText(/expires in 0m 00s/i)).toBeInTheDocument()
    })

    it('does not run timer when panel is closed', () => {
      const { rerender } = render(<PayeeDetails {...defaultProps} expiresIn={660} isOpen={false} />)

      jest.advanceTimersByTime(5000)

      rerender(<PayeeDetails {...defaultProps} expiresIn={660} isOpen={true} />)
      expect(screen.getByText(/expires in 11m 00s/i)).toBeInTheDocument()
    })
  })

  describe('Passenger Tab Selection', () => {
    it('handles tab selection', () => {
      render(<PayeeDetails {...defaultProps} />)

      const tab2 = screen.getByTestId('tab-ADT-2')
      fireEvent.click(tab2)

      expect(mockSetSelectedPassengerId).toHaveBeenCalledWith('ADT-2')
    })

    it('populates form with passenger data on tab selection', () => {
      render(<PayeeDetails {...defaultProps} />)

      const tab2 = screen.getByTestId('tab-ADT-2')
      fireEvent.click(tab2)

      expect(mockSetPayeeFormData).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com'
        })
      )
    })

    it('does not allow tab selection in resend mode', () => {
      const initialFormData: Partial<PayeeFormData> = {
        firstName: 'Alice',
        email: 'alice@example.com'
      }

      render(<PayeeDetails {...defaultProps} initialFormData={initialFormData} />)

      expect(screen.queryByTestId('payee-tabs')).not.toBeInTheDocument()
      expect(mockSetSelectedPassengerId).not.toHaveBeenCalled()
    })
  })

  describe('Form Field Changes', () => {
    it('updates form fields in normal mode', () => {
      render(<PayeeDetails {...defaultProps} />)

      const firstNameInput = screen.getByTestId('firstName-input')
      fireEvent.change(firstNameInput, { target: { value: 'Robert' } })

      expect(mockUpdatePayeeFormField).toHaveBeenCalledWith('firstName', 'Robert')
    })

    it('updates form fields in resend mode with local state', () => {
      const initialFormData: Partial<PayeeFormData> = {
        firstName: 'Alice',
        email: 'alice@example.com'
      }

      render(<PayeeDetails {...defaultProps} initialFormData={initialFormData} />)

      const firstNameInput = screen.getByTestId('firstName-input')
      fireEvent.change(firstNameInput, { target: { value: 'Alicia' } })

      // Should not call store update in resend mode
      expect(mockUpdatePayeeFormField).not.toHaveBeenCalled()
    })

    it('validates fields on change', () => {
      render(<PayeeDetails {...defaultProps} />)

      const firstNameInput = screen.getByTestId('firstName-input')
      fireEvent.change(firstNameInput, { target: { value: '' } })

      // Validation happens internally, errors shown in form
      expect(screen.getByTestId('firstName-error')).toBeInTheDocument()
    })
  })

  describe('Form Submission', () => {
    it('calls onConfirm with valid form data', async () => {
      render(<PayeeDetails {...defaultProps} />)

      const confirmButton = screen.getByRole('button', { name: /confirm payment details/i })
      fireEvent.click(confirmButton)

      await waitFor(() => {
        expect(mockOnConfirm).toHaveBeenCalledWith(mockPayeeFormData)
      })
    })

    it('does not call onConfirm with invalid form data', async () => {
      ;(usePaymentStore as unknown as jest.Mock).mockReturnValue({
        payeeFormData: { ...mockPayeeFormData, firstName: '' }, // Invalid
        selectedPassengerId: 'ADT-1',
        setPayeeFormData: mockSetPayeeFormData,
        updatePayeeFormField: mockUpdatePayeeFormField,
        setSelectedPassengerId: mockSetSelectedPassengerId,
        setOrderId: mockSetOrderId
      })

      render(<PayeeDetails {...defaultProps} />)

      const confirmButton = screen.getByRole('button', { name: /confirm payment details/i })
      fireEvent.click(confirmButton)

      await waitFor(() => {
        expect(mockOnConfirm).not.toHaveBeenCalled()
      })
    })

    it('disables confirm button when loading', () => {
      render(<PayeeDetails {...defaultProps} loading={true} />)

      const confirmButton = screen.getByRole('button', { name: /confirm payment details/i })
      expect(confirmButton).toBeDisabled()
    })
  })

  describe('Cancel Button', () => {
    it('calls onClose when cancel is clicked', () => {
      render(<PayeeDetails {...defaultProps} showCancelButton={true} />)

      const cancelButton = screen.getByRole('button', { name: /cancel/i })
      fireEvent.click(cancelButton)

      expect(mockOnClose).toHaveBeenCalledTimes(1)
    })

    it('disables cancel button when loading', () => {
      render(<PayeeDetails {...defaultProps} showCancelButton={true} loading={true} />)

      const cancelButton = screen.getByRole('button', { name: /cancel/i })
      expect(cancelButton).toBeDisabled()
    })
  })

  describe('Order ID Management', () => {
    it('sets order ID on mount', () => {
      render(<PayeeDetails {...defaultProps} />)

      expect(mockSetOrderId).toHaveBeenCalledWith('ORD-12345')
    })

    it('updates order ID when prop changes', () => {
      const { rerender } = render(<PayeeDetails {...defaultProps} />)

      rerender(<PayeeDetails {...defaultProps} orderId="ORD-67890" />)

      expect(mockSetOrderId).toHaveBeenCalledWith('ORD-67890')
    })
  })

  describe('Edge Cases', () => {
    it('handles empty passengers array gracefully', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        passengers: []
      })

      render(<PayeeDetails {...defaultProps} />)

      expect(screen.queryByTestId('payee-tabs')).not.toBeInTheDocument()
    })

    it('handles non-array passengers gracefully', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        passengers: null
      })

      render(<PayeeDetails {...defaultProps} />)

      expect(screen.getByRole('region')).toBeInTheDocument()
    })

    it('handles null payeeFormData gracefully', () => {
      ;(usePaymentStore as unknown as jest.Mock).mockReturnValue({
        payeeFormData: null,
        selectedPassengerId: '',
        setPayeeFormData: mockSetPayeeFormData,
        updatePayeeFormField: mockUpdatePayeeFormField,
        setSelectedPassengerId: mockSetSelectedPassengerId,
        setOrderId: mockSetOrderId
      })

      render(<PayeeDetails {...defaultProps} />)

      expect(screen.getByRole('region')).toBeInTheDocument()
    })

    it('handles partial initialFormData', () => {
      const partialData: Partial<PayeeFormData> = {
        firstName: 'Bob',
        email: 'bob@example.com'
      }

      render(<PayeeDetails {...defaultProps} initialFormData={partialData} />)

      expect(screen.getByRole('region')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA attributes on main container', () => {
      render(<PayeeDetails {...defaultProps} />)

      const container = screen.getByRole('region', { name: /payee details/i })
      expect(container).toHaveAttribute('aria-label', 'Payee Details')
    })

    it('has proper ARIA attributes on buttons', () => {
      render(<PayeeDetails {...defaultProps} showCancelButton={true} />)

      expect(screen.getByRole('button', { name: /cancel/i })).toHaveAttribute('aria-label', 'Cancel')
      expect(screen.getByRole('button', { name: /confirm payment details/i })).toHaveAttribute(
        'aria-label',
        'Confirm payment details'
      )
    })

    it('associates tabpanel with tab correctly', () => {
      render(<PayeeDetails {...defaultProps} />)

      const tabpanel = screen.getByRole('tabpanel')
      expect(tabpanel).toHaveAttribute('id', 'payee-panel-ADT-1')
      expect(tabpanel).toHaveAttribute('aria-labelledby', 'payee-tab-ADT-1')
    })
  })

  describe('Performance', () => {
    it('cleans up timer on unmount', () => {
      const { unmount } = render(<PayeeDetails {...defaultProps} />)

      unmount()

      // Advance timers after unmount - should not cause errors
      jest.advanceTimersByTime(10000)
    })

    it('resets initialization state when reopened', () => {
      const { rerender } = render(<PayeeDetails {...defaultProps} isOpen={true} />)

      rerender(<PayeeDetails {...defaultProps} isOpen={false} />)
      rerender(<PayeeDetails {...defaultProps} isOpen={true} />)

      // Should re-initialize without errors
      expect(screen.getByRole('region')).toBeInTheDocument()
    })
  })
})
