import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import Payment from '@/modules/prime-booking/components/payment/payment'
import { useGlobalStore } from '@/common/store/globalStore'
import { useI18n } from '@/common/contexts/i18n-context'
import { useSearchPanelData } from '@/common/hooks/use-search-panel-data'
import { useSalesforceCustomer } from '@/common/components/CustomerInfo/useSalesforceCustomer'

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: jest.fn(),
}))
jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: jest.fn(),
}))
jest.mock('@/common/hooks/use-search-panel-data', () => ({
  useSearchPanelData: jest.fn(),
}))
jest.mock('@/common/components/CustomerInfo/useSalesforceCustomer', () => ({
  useSalesforceCustomer: jest.fn(),
}))
jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: jest.fn(() => 'feature-id'),
}))
jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))
jest.mock('@/shared/services/middleware/feature-mapping/field.middleware', () => ({
  fieldMiddleWare: {
    isRequired: jest.fn(() => true),
    isVisible: jest.fn(() => true),
    isEnabled: jest.fn(() => true),
  },
}))
jest.mock('@/ui-key-translation.json', () => ({
  features: { 'primeBooking-feature': 'feature-1' },
  components: { payment: 'payment-comp' },
  fields: {
    paymentOrderId: 'orderId',
    paymentCountry: 'country',
    paymentEmail: 'email',
    paymentPhone: 'phone',
    paymentLanguage: 'language',
    paymentRemarks: 'remarks',
  },
}), { virtual: true })
jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: ({
    label,
    value,
    onChange,
    placeholder,
    type,
    disabled,
    required,
    error,
    filterFunction,
  }: any) => {
    const emptyFilterResult = typeof filterFunction === 'function' ? filterFunction('') : []
    const matchingFilterResult = typeof filterFunction === 'function' ? filterFunction('in') : []

    return (
      <div>
        <label>{label}</label>
        <input
          aria-label={label}
          value={value ?? ''}
          placeholder={placeholder}
          type={type === 'searchable-dropdown' ? 'text' : type}
          onChange={(event) => onChange?.(event.target.value)}
          data-disabled={disabled}
          data-required={required}
        />
        <span data-testid={`${label}-empty-filter`}>{emptyFilterResult.length}</span>
        <span data-testid={`${label}-match-filter`}>{matchingFilterResult.length}</span>
        {Array.isArray(error)
          ? error
              .filter((item: any) => item?.condition)
              .map((item: any, index: number) => (
                <div key={`${label}-${index}`}>{item.message}</div>
              ))
          : null}
      </div>
    )
  },
}))

const mockSetPaymentDetailsConfirmed = jest.fn()
const mockSetPaymentFormValid = jest.fn()

const createStore = (overrides: Record<string, unknown> = {}) => ({
  checkoutData: null,
  orderId: 'ORD-001',
  passengers: [
    {
      processedApiData: [
        {
          isPrimary: true,
          passengerTypeCode: 'ADT',
          contactDetails: {
            email: [{ emailAddress: 'primary@test.com' }],
            mobile: [{ number: '9876543210' }],
          },
        },
      ],
    },
  ],
  setPaymentDetailsConfirmed: mockSetPaymentDetailsConfirmed,
  setPaymentFormValid: mockSetPaymentFormValid,
  getSearchPanelData: jest.fn(),
  ...overrides,
})

const countryOptions = [
  { countryname: 'India', countrycode: 'IN', phnolength: 10 },
  { countryname: 'United States', countrycode: 'US', phnolength: 10 },
  null,
  { countryname: undefined, countrycode: 'XX', phnolength: 10 },
] as any[]

let consoleErrorSpy: jest.SpyInstance

beforeEach(() => {
  jest.clearAllMocks()
  consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)
  ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(createStore())
  ;(useI18n as jest.Mock).mockReturnValue({ getHomeLabel: (_key: string, fallback: string) => fallback })
  ;(useSearchPanelData as jest.Mock).mockReturnValue({ searchPanelData: { countries: countryOptions } })
  ;(useSalesforceCustomer as jest.Mock).mockReturnValue({
    displayName: null,
    displayEmail: null,
    displayPhone: null,
    displayFFN: null,
  })
})

afterEach(() => {
  consoleErrorSpy.mockRestore()
})

describe('Payment', () => {
  it('renders the payment notification header and required form fields', () => {
    render(<Payment />)

    expect(screen.getByText('Payment Notification')).toBeInTheDocument()
    expect(screen.getByLabelText('Order ID')).toBeInTheDocument()
    expect(screen.getByLabelText('Country')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Phone')).toBeInTheDocument()
    expect(screen.getByLabelText('Language')).toBeInTheDocument()
    expect(screen.getByText('Remarks')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Additional notes for the payment notification..')).toBeInTheDocument()
  })

  it('pre-populates the order ID and primary passenger contact details from the global store', () => {
    render(<Payment />)

    expect(screen.getByLabelText('Order ID')).toHaveValue('ORD-001')
    expect(screen.getByLabelText('Email')).toHaveValue('primary@test.com')
    expect(screen.getByLabelText('Phone')).toHaveValue('9876543210')
  })

  it('marks the payment form as invalid on initial render until required values are filled', () => {
    render(<Payment />)

    expect(mockSetPaymentFormValid).toHaveBeenCalledWith(false)
    expect(mockSetPaymentDetailsConfirmed).toHaveBeenCalledWith(false)
  })

  it('updates validation state to valid after all required fields are provided', () => {
    render(<Payment />)

    fireEvent.change(screen.getByLabelText('Country'), { target: { value: 'India' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } })
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '9876543211' } })
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'English' } })

    expect(mockSetPaymentFormValid).toHaveBeenLastCalledWith(true)
    expect(mockSetPaymentDetailsConfirmed).toHaveBeenLastCalledWith(true)
  })

  it('marks the payment form invalid when required fields are missing', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(
      createStore({
        orderId: '',
        passengers: [
          {
            processedApiData: [
              {
                isPrimary: true,
                passengerTypeCode: 'ADT',
                contactDetails: {
                  email: [{ emailAddress: '' }],
                  mobile: [{ number: '' }],
                },
              },
            ],
          },
        ],
      }),
    )

    render(<Payment />)

    expect(mockSetPaymentFormValid).toHaveBeenLastCalledWith(false)
    expect(mockSetPaymentDetailsConfirmed).toHaveBeenLastCalledWith(false)
  })

  it('logs and falls back when there are no passenger details in the store', () => {
    consoleErrorSpy.mockClear()
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(
      createStore({
        passengers: [],
      }),
    )

    render(<Payment />)

    expect(consoleErrorSpy).toHaveBeenCalledWith('Cannot get contact: No passenger details found')
    expect(screen.getByLabelText('Email')).toHaveValue('')
    expect(screen.getByLabelText('Phone')).toHaveValue('')
    expect(mockSetPaymentFormValid).toHaveBeenLastCalledWith(false)
  })

  it('falls back to the first adult passenger when the primary passenger is absent', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(
      createStore({
        passengers: [
          {
            processedApiData: [
              {
                isPrimary: false,
                passengerTypeCode: 'ADT',
                contactDetails: {
                  email: [{ emailAddress: 'adult@test.com' }],
                  mobile: [{ number: '9999999999' }],
                },
              },
            ],
          },
        ],
      }),
    )

    render(<Payment />)

    expect(screen.getByLabelText('Email')).toHaveValue('adult@test.com')
    expect(screen.getByLabelText('Phone')).toHaveValue('9999999999')
  })

  it('shows the invalid-country phone validation message before a country-specific length check is allowed', () => {
    render(<Payment />)

    fireEvent.change(screen.getByLabelText('Country'), { target: { value: 'Atlantis' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'invalid-email' } })
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '12345' } })
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'English' } })

    expect(screen.getByText('Please select the country from the dropdown')).toBeInTheDocument()
    expect(screen.getByText('Email format is invalid')).toBeInTheDocument()
    expect(screen.getByText('Please select country, before enter phone-number')).toBeInTheDocument()
  })

  it('shows the country-specific phone length validation once the country is recognized', () => {
    render(<Payment />)

    fireEvent.change(screen.getByLabelText('Country'), { target: { value: 'India' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'valid@example.com' } })
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '12345' } })
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'English' } })

    expect(screen.getByText('Phone number length must be: 10')).toBeInTheDocument()
  })

  it('handles empty search panel data without crashing and keeps the form in the default state', () => {
    ;(useSearchPanelData as jest.Mock).mockReturnValue({ searchPanelData: null })

    render(<Payment />)

    expect(screen.getByLabelText('Country')).toHaveValue('')
    expect(screen.getByLabelText('Order ID')).toHaveValue('ORD-001')
    expect(mockSetPaymentFormValid).toHaveBeenCalledWith(false)
  })

  it('ignores unusable country entries and preserves the empty-country fallback branch', () => {
    ;(useSearchPanelData as jest.Mock).mockReturnValue({
      searchPanelData: {
        countries: [null, undefined, { countryname: undefined, countrycode: 'XX', phnolength: 10 }],
      },
    })

    render(<Payment />)

    expect(screen.getByLabelText('Country')).toHaveValue('')
    expect(mockSetPaymentFormValid).toHaveBeenCalledWith(false)
  })

  it('updates the order ID from the store after the component has mounted', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(createStore({ orderId: 'ORD-OLD' }))

    const { rerender } = render(<Payment />)
    expect(screen.getByLabelText('Order ID')).toHaveValue('ORD-OLD')

    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(createStore({ orderId: 'ORD-NEW' }))
    rerender(<Payment />)

    expect(screen.getByLabelText('Order ID')).toHaveValue('ORD-NEW')
  })

  it('returns blank contact values when passengers exist but processedApiData is missing', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(
      createStore({
        passengers: [{ firstName: 'Guest' }],
      }),
    )

    render(<Payment />)

    expect(screen.getByLabelText('Email')).toHaveValue('')
    expect(screen.getByLabelText('Phone')).toHaveValue('')
  })

  it('accepts valid custom values for country and language while still allowing remarks edits', () => {
    render(<Payment />)

    fireEvent.change(screen.getByLabelText('Country'), { target: { value: 'India' } })
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'English' } })
    fireEvent.change(screen.getByPlaceholderText('Additional notes for the payment notification..'), {
      target: { value: 'Please confirm destination.' },
    })

    expect(screen.getByPlaceholderText('Additional notes for the payment notification..')).toHaveValue('Please confirm destination.')
    expect(mockSetPaymentFormValid).toHaveBeenLastCalledWith(true)
  })

  it('returns the language validation message when a language is entered but not recognized', () => {
    render(<Payment />)

    fireEvent.change(screen.getByLabelText('Country'), { target: { value: 'India' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'valid@example.com' } })
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '9876543210' } })
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'Klingon' } })

    expect(screen.getByText('Select language from the list')).toBeInTheDocument()
  })

  it('keeps the form valid while the searchable dropdown filter callbacks execute their empty and match branches', () => {
    render(<Payment />)

    expect(screen.getByTestId('Country-empty-filter').textContent).toBe('2')
    expect(screen.getByTestId('Country-match-filter').textContent).toBe('1')
    expect(screen.getByTestId('Language-empty-filter').textContent).toBe('7')
    expect(screen.getByTestId('Language-match-filter').textContent).toBe('1')
  })

  it('handles country load errors by clearing the list and keeping validation false', async () => {
    ;(useSearchPanelData as jest.Mock).mockReturnValue({
      searchPanelData: {
        get countries() {
          throw new Error('countries failed')
        },
      },
    })

    render(<Payment />)

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith('❌ Failed to load countries:', expect.any(Error))
    })

    expect(screen.getByLabelText('Country')).toHaveValue('')
    expect(mockSetPaymentFormValid).toHaveBeenCalledWith(false)
  })
})
