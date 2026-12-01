import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { AddressDetails } from '@/modules/prime-booking/components/passengers-details/components/AddressDetails/AddressDetails'
import { AddressInfo, AddressErrorInfo, PassengerErrorType } from '@/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import { FieldConfig } from '@/modules/prime-booking/components/passengers-details/models/Config.models'

// Mock design system components
jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: ({ label, value, onChange, testId, filterFunction, options, ...props }: any) => (
    <div>
      <label>{label}</label>
      <input 
        value={value || ''} 
        onChange={(e) => {
          const next = e.target.value
          if (filterFunction) {
            const filtered = filterFunction(next)
            const exact = filtered?.find((option: any) => option.name === next)
            onChange?.(exact ? exact.name : next)
            return
          }
          onChange?.(next)
        }}
        data-testid={testId}
        {...props}
      />
    </div>
  ),
  Button: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>{children}</button>
  )
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#f00' } },
}))

// Mock dependencies
jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (key: string, fallback: string) => fallback
  })
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'test-feature-id'
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/shared/services/middleware', () => ({
  fieldMiddleWare: {
    isRequired: () => true
  }
}))

jest.mock('@/ui-key-translation.json', () => ({
  fields: {
    addressCategory: 'address-category',
    addressStreet: 'address-street',
    addressCity: 'address-city',
    addressState: 'address-state',
    addressCountry: 'address-country',
    addressPostalCode: 'address-postal-code'
  },
  components: {
    addressDetailsForm: 'address-details-form'
  }
}))

jest.mock('@/modules/prime-booking/components/passengers-details/utils/PassengerDetails.utils', () => ({
  getTestId: (prefix: string, index: number) => `${prefix}-${index}`
}))

jest.mock('@/modules/prime-booking/components/passengers-details/utils/PassengerCommon.utils', () => ({
  getErrorScenario: () => (value: string, errorData?: any) => {
    if (value?.toLowerCase?.().includes('bad')) return [{ condition: true, message: 'Invalid value' }]
    if (errorData === PassengerErrorType.TRUE || errorData === 'true') return [{ condition: true, message: 'Error' }]
    return []
  },
  getNameFromAllowedValues: (value: string) => value,
  getValueFromAllowedValues: (value: string, options?: any[]) => options?.find((option) => option.name === value)?.value || value
}))

jest.mock('@/modules/prime-booking/components/passengers-details/utils/AddressDetails.utils', () => ({
  getAddressUIKeyToFieldMaps: () => [
    { UIKey: 'addressCountry', field: 'country' }
  ]
}))

jest.mock('@/modules/prime-booking/components/passengers-details/utils/requiredField.utils', () => ({
  isPassengerFieldRequired: () => true,
}))

jest.mock('@/modules/prime-booking/components/passengers-details/store/countries.config.json', () => ({
  Country: {
    dropdown: [
      { name: 'United States', value: 'US' },
      { name: 'Canada', value: 'CA' }
    ]
  }
}))

describe('AddressDetails', () => {
  const mockProps = {
    passengerId: 'passenger-1',
    addressIndex: 0,
    currentFormData: {
      addressPurpose: 'billing',
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      country: 'US',
      postalCode: '10001'
    } as AddressInfo,
    currentFormErrorData: undefined as AddressErrorInfo | undefined,
    onFieldChange: jest.fn(),
    onErrorChange: jest.fn(),
    onRemoveAddress: jest.fn(),
    isFirstForm: true,
    fieldConfigs: [
      {
        ui_id: 'address-category',
        allowedValues: [{ name: 'Billing', value: 'billing' }],
        validation: []
      },
      {
        ui_id: 'address-street',
        validation: []
      },
      {
        ui_id: 'address-city',
        validation: []
      }
    ] as FieldConfig[],
    resetFlag: false
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders address form fields', () => {
    render(<AddressDetails {...mockProps} />)
    
    expect(screen.getByText('Billing Address')).toBeInTheDocument()
  })

  it('calls onFieldChange when field value changes', () => {
    render(<AddressDetails {...mockProps} />)
    
    const streetInput = screen.getByTestId('passengers_street-0')
    fireEvent.change(streetInput, { target: { value: '456 Oak Ave' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalled()
  })

  it('does not show remove button for first form', () => {
    render(<AddressDetails {...mockProps} />)
    
    expect(screen.queryByTitle('Remove address')).not.toBeInTheDocument()
  })

  it('shows remove button for non-first form', () => {
    render(<AddressDetails {...mockProps} isFirstForm={false} />)
    
    expect(screen.getByTitle('Remove address')).toBeInTheDocument()
  })

  it('calls onRemoveAddress when remove button is clicked', () => {
    render(<AddressDetails {...mockProps} isFirstForm={false} />)
    
    const removeButton = screen.getByTitle('Remove address')
    fireEvent.click(removeButton)
    
    expect(mockProps.onRemoveAddress).toHaveBeenCalled()
  })

  it('renders all field types correctly', () => {
    const propsWithAllFields = {
      ...mockProps,
      fieldConfigs: [
        { ui_id: 'address-category', validation: [] },
        { ui_id: 'address-street', validation: [] },
        { ui_id: 'address-city', validation: [] },
        { ui_id: 'address-state', validation: [] },
        { ui_id: 'address-country', validation: [] },
        { ui_id: 'address-postal-code', validation: [] }
      ] as FieldConfig[]
    }
    
    render(<AddressDetails {...propsWithAllFields} />)
    
    expect(screen.getByTestId('passengers_addresspurpose-0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_street-0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_city-0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_state-0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_country-0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_postalcode-0')).toBeInTheDocument()
  })

  it('handles resetFlag changes without throwing', () => {
    const { rerender } = render(<AddressDetails {...mockProps} />)
    expect(() => rerender(<AddressDetails {...mockProps} resetFlag={true} />)).not.toThrow()
  })

  it('handles undefined currentFormErrorData', () => {
    const propsWithoutErrors = {
      ...mockProps,
      currentFormErrorData: undefined
    }
    
    expect(() => render(<AddressDetails {...propsWithoutErrors} />)).not.toThrow()
  })

  it('handles empty fieldConfigs', () => {
    const propsWithEmptyConfigs = {
      ...mockProps,
      fieldConfigs: []
    }
    
    expect(() => render(<AddressDetails {...propsWithEmptyConfigs} />)).not.toThrow()
  })

  it('does not render section title for non-first form', () => {
    render(<AddressDetails {...mockProps} isFirstForm={false} />)
    
    expect(screen.queryByText('Billing Address')).not.toBeInTheDocument()
  })

  it('calls onErrorChange when field changes', () => {
    render(<AddressDetails {...mockProps} />)
    
    const streetInput = screen.getByTestId('passengers_street-0')
    fireEvent.change(streetInput, { target: { value: 'new street' } })
    
    expect(mockProps.onErrorChange).toHaveBeenCalled()
  })

  it('truncates state input to two characters', () => {
    const propsWithState = {
      ...mockProps,
      fieldConfigs: [{ ui_id: 'address-state', validation: [], range: { min: '', max: '' } }] as FieldConfig[]
    }

    render(<AddressDetails {...propsWithState} />)
    fireEvent.change(screen.getByTestId('passengers_state-0'), { target: { value: 'TEXAS' } })

    expect(mockProps.onFieldChange).toHaveBeenCalledWith('state', 'TE')
  })

  it('maps searchable country dropdown display name to stored value', () => {
    const propsWithCountry = {
      ...mockProps,
      fieldConfigs: [{ ui_id: 'address-country', validation: [], range: { min: '', max: '' } }] as FieldConfig[]
    }

    render(<AddressDetails {...propsWithCountry} />)
    fireEvent.change(screen.getByTestId('passengers_country-0'), { target: { value: 'Canada' } })

    expect(mockProps.onFieldChange).toHaveBeenCalledWith('country', 'CA')
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('country', PassengerErrorType.FALSE)
  })

  it('marks invalid street input with TRUE error', () => {
    render(<AddressDetails {...mockProps} />)

    const streetInput = screen.getByTestId('passengers_street-0')
    fireEvent.change(streetInput, { target: { value: 'bad street' } })

    expect(mockProps.onErrorChange).toHaveBeenCalledWith('street', PassengerErrorType.TRUE)
  })

  it('blocks field changes and remove action when form is locked', () => {
    const lockedProps = {
      ...mockProps,
      isFirstForm: false,
      isFormLocked: true,
      fieldConfigs: [
        { ui_id: 'address-street', validation: [], range: { min: '', max: '' } },
        { ui_id: 'address-postal-code', validation: [], range: { min: '', max: '' } }
      ] as FieldConfig[]
    }

    render(<AddressDetails {...lockedProps} />)
    fireEvent.change(screen.getByTestId('passengers_street-0'), { target: { value: 'Locked St' } })
    fireEvent.click(screen.getByTitle('Remove address'))

    expect(mockProps.onFieldChange).not.toHaveBeenCalledWith('street', 'Locked St')
    expect(mockProps.onRemoveAddress).not.toHaveBeenCalled()
  })
})