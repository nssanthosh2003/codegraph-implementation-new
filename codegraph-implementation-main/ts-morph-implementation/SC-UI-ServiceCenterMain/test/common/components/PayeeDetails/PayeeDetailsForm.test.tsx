/**
 * PayeeDetailsForm Component Tests
 * Test suite for PayeeDetailsForm input fields and validation
 */
import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PayeeDetailsForm } from '@/common/components/PayeeDetails/PayeeDetailsForm'
import type { PayeeFormData, PayeeFormErrors } from '@/common/components/PayeeDetails/types'

describe('PayeeDetailsForm', () => {
  const mockOnFormChange = jest.fn()

  const defaultFormData: PayeeFormData = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    contactNumber: '+1234567890',
    language: 'en',
    country: 'US',
    officeId: 'NYC-01',
    remarks: 'Test remarks for payment processing'
  }

  const defaultFormErrors: PayeeFormErrors = {}

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('renders all form fields', () => {
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      expect(screen.getByLabelText(/first name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/last name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/contact number/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/language/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/country/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/office id/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/remarks/i)).toBeInTheDocument()
    })

    it('renders required field indicators', () => {
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const requiredMarkers = screen.getAllByText('*')
      expect(requiredMarkers.length).toBeGreaterThan(0)
    })

    it('displays form data in fields', () => {
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      expect(screen.getByDisplayValue('John')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Doe')).toBeInTheDocument()
      expect(screen.getByDisplayValue('john@example.com')).toBeInTheDocument()
      expect(screen.getByDisplayValue('+1234567890')).toBeInTheDocument()
      expect(screen.getByDisplayValue('en')).toBeInTheDocument()
      expect(screen.getByDisplayValue('US')).toBeInTheDocument()
      expect(screen.getByDisplayValue('NYC-01')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Test remarks for payment processing')).toBeInTheDocument()
    })

    it('renders with empty form data', () => {
      const emptyFormData: PayeeFormData = {
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '',
        language: '',
        country: '',
        officeId: '',
        remarks: ''
      }

      render(
        <PayeeDetailsForm
          formData={emptyFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const inputs = screen.getAllByRole('textbox')
      inputs.forEach((input) => {
        expect(input).toHaveValue('')
      })
    })
  })

  describe('Form Field Interactions', () => {
    it('calls onFormChange when first name is changed', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const firstNameInput = screen.getByLabelText(/first name/i)
      await user.clear(firstNameInput)
      await user.type(firstNameInput, 'Robert')

      expect(mockOnFormChange).toHaveBeenCalledWith('firstName', 'Robert')
    })

    it('calls onFormChange when last name is changed', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const lastNameInput = screen.getByLabelText(/last name/i)
      await user.clear(lastNameInput)
      await user.type(lastNameInput, 'Smith')

      expect(mockOnFormChange).toHaveBeenCalledWith('lastName', 'Smith')
    })

    it('calls onFormChange when email is changed', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const emailInput = screen.getByLabelText(/email address/i)
      await user.clear(emailInput)
      await user.type(emailInput, 'newemail@example.com')

      expect(mockOnFormChange).toHaveBeenCalledWith('email', 'newemail@example.com')
    })

    it('calls onFormChange when contact number is changed', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const contactInput = screen.getByLabelText(/contact number/i)
      await user.clear(contactInput)
      await user.type(contactInput, '9876543210')

      expect(mockOnFormChange).toHaveBeenCalledWith('contactNumber', '9876543210')
    })

    it('calls onFormChange when language is changed', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const languageInput = screen.getByLabelText(/language/i)
      await user.clear(languageInput)
      await user.type(languageInput, 'es')

      expect(mockOnFormChange).toHaveBeenCalledWith('language', 'es')
    })

    it('calls onFormChange when country is changed', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const countryInput = screen.getByLabelText(/country/i)
      await user.clear(countryInput)
      await user.type(countryInput, 'CA')

      expect(mockOnFormChange).toHaveBeenCalledWith('country', 'CA')
    })

    it('calls onFormChange when office ID is changed', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const officeIdInput = screen.getByLabelText(/office id/i)
      await user.clear(officeIdInput)
      await user.type(officeIdInput, 'LAX-02')

      expect(mockOnFormChange).toHaveBeenCalledWith('officeId', 'LAX-02')
    })

    it('calls onFormChange when remarks are changed', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const remarksInput = screen.getByLabelText(/remarks/i)
      await user.clear(remarksInput)
      await user.type(remarksInput, 'New remarks for testing')

      expect(mockOnFormChange).toHaveBeenCalledWith('remarks', 'New remarks for testing')
    })
  })

  describe('Validation Error Display', () => {
    it('displays firstName error when present', () => {
      const errors: PayeeFormErrors = {
        firstName: 'First name is required'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      expect(screen.getByText('First name is required')).toBeInTheDocument()
    })

    it('displays lastName error when present', () => {
      const errors: PayeeFormErrors = {
        lastName: 'Last name must be at least 2 characters'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      expect(screen.getByText('Last name must be at least 2 characters')).toBeInTheDocument()
    })

    it('displays email error when present', () => {
      const errors: PayeeFormErrors = {
        email: 'Please enter a valid email address'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
    })

    it('displays contactNumber error when present', () => {
      const errors: PayeeFormErrors = {
        contactNumber: 'Please enter a valid contact number'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      expect(screen.getByText('Please enter a valid contact number')).toBeInTheDocument()
    })

    it('displays language error when present', () => {
      const errors: PayeeFormErrors = {
        language: 'Language is required'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      expect(screen.getByText('Language is required')).toBeInTheDocument()
    })

    it('displays country error when present', () => {
      const errors: PayeeFormErrors = {
        country: 'Country is required'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      expect(screen.getByText('Country is required')).toBeInTheDocument()
    })

    it('displays officeId error when present', () => {
      const errors: PayeeFormErrors = {
        officeId: 'Office ID is required'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      expect(screen.getByText('Office ID is required')).toBeInTheDocument()
    })

    it('displays remarks error when present', () => {
      const errors: PayeeFormErrors = {
        remarks: 'Please enter more descriptive remarks (minimum 10 characters)'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      expect(screen.getByText('Please enter more descriptive remarks (minimum 10 characters)')).toBeInTheDocument()
    })

    it('displays multiple errors simultaneously', () => {
      const errors: PayeeFormErrors = {
        firstName: 'First name is required',
        email: 'Please enter a valid email address',
        remarks: 'Remarks are required'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      expect(screen.getByText('First name is required')).toBeInTheDocument()
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
      expect(screen.getByText('Remarks are required')).toBeInTheDocument()
    })

    it('applies error styling to input fields with errors', () => {
      const errors: PayeeFormErrors = {
        firstName: 'First name is required'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      const firstNameInput = screen.getByLabelText(/first name/i)
      expect(firstNameInput).toHaveClass(expect.stringContaining('Error'))
    })
  })

  describe('Form Field Types', () => {
    it('renders email field with email type', () => {
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const emailInput = screen.getByLabelText(/email address/i)
      expect(emailInput).toHaveAttribute('type', 'email')
    })

    it('renders contact number field with tel type', () => {
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const contactInput = screen.getByLabelText(/contact number/i)
      expect(contactInput).toHaveAttribute('type', 'tel')
    })

    it('renders text fields with text type', () => {
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const firstNameInput = screen.getByLabelText(/first name/i)
      expect(firstNameInput).toHaveAttribute('type', 'text')
    })

    it('renders remarks as textarea', () => {
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const remarksInput = screen.getByLabelText(/remarks/i)
      expect(remarksInput.tagName).toBe('TEXTAREA')
    })
  })

  describe('Placeholders', () => {
    it('displays placeholder text for all fields', () => {
      const emptyFormData: PayeeFormData = {
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '',
        language: '',
        country: '',
        officeId: '',
        remarks: ''
      }

      render(
        <PayeeDetailsForm
          formData={emptyFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      expect(screen.getByPlaceholderText(/enter first name/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/enter last name/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/enter email address/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/enter contact number/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/enter language/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/enter country/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/enter office id/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/enter remarks/i)).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('has proper labels for all inputs', () => {
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      expect(screen.getByLabelText(/first name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/last name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/contact number/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/language/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/country/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/office id/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/remarks/i)).toBeInTheDocument()
    })

    it('marks all fields as required', () => {
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const firstNameInput = screen.getByLabelText(/first name/i)
      const emailInput = screen.getByLabelText(/email address/i)
      const remarksInput = screen.getByLabelText(/remarks/i)

      expect(firstNameInput).toBeRequired()
      expect(emailInput).toBeRequired()
      expect(remarksInput).toBeRequired()
    })

    it('associates error messages with inputs', () => {
      const errors: PayeeFormErrors = {
        firstName: 'First name is required'
      }

      render(
        <PayeeDetailsForm formData={defaultFormData} formErrors={errors} onFormChange={mockOnFormChange} />
      )

      const errorMessage = screen.getByText('First name is required')
      expect(errorMessage).toHaveClass(expect.stringContaining('errorMessage'))
    })
  })

  describe('Edge Cases', () => {
    it('handles very long input values', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const longText = 'A'.repeat(500)
      const firstNameInput = screen.getByLabelText(/first name/i)
      
      await user.clear(firstNameInput)
      await user.type(firstNameInput, longText)

      expect(mockOnFormChange).toHaveBeenCalledWith('firstName', longText)
    })

    it('handles special characters in input', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const specialText = 'Jean-François O\'Connor'
      const firstNameInput = screen.getByLabelText(/first name/i)
      
      await user.clear(firstNameInput)
      await user.type(firstNameInput, specialText)

      expect(mockOnFormChange).toHaveBeenCalledWith('firstName', specialText)
    })

    it('handles rapid consecutive changes', async () => {
      const user = userEvent.setup()
      render(
        <PayeeDetailsForm
          formData={defaultFormData}
          formErrors={defaultFormErrors}
          onFormChange={mockOnFormChange}
        />
      )

      const firstNameInput = screen.getByLabelText(/first name/i)
      
      await user.type(firstNameInput, 'ABC')

      expect(mockOnFormChange).toHaveBeenCalledTimes(3)
    })
  })
})
