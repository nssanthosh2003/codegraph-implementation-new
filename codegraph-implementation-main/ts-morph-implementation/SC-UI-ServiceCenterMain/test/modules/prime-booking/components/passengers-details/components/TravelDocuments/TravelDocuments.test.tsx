import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { TravelDocuments } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments/TravelDocument'
import { TravelDocumentsProps } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/TravelDocuments.models'
import { PassengerErrorType } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

// Mock design system components
jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: ({ label, value, onChange, testId, error, required, type, options, optionKey, filterFunction }: any) => (
    <div data-testid={testId}>
      <label>{label}{required && ' *'}</label>
      {type === 'dropdown' ? (
        <select 
          value={value} 
          onChange={(e) => onChange(e.target.value)}
          data-testid={`${testId}-select`}
        >
          {options?.map((option: any, index: number) => (
            <option key={index} value={option[optionKey || 'value']}>
              {option[optionKey || 'name']}
            </option>
          ))}
        </select>
      ) : type === 'searchable-dropdown' ? (
        <div>
          <input 
            value={value || ''} 
            onChange={(e) => {
              const inputValue = e.target.value;
              const filteredOptions = filterFunction ? filterFunction(inputValue) : options;
              const matchingOption = filteredOptions?.find((opt: any) => opt.name === inputValue);
              if (matchingOption) {
                onChange(matchingOption.name);
              }
            }}
            data-testid={`${testId}-input`}
          />
          <select 
            value={value} 
            onChange={(e) => onChange(e.target.value)}
            data-testid={`${testId}-select`}
          >
            {options?.map((option: any, index: number) => (
              <option key={index} value={option[optionKey || 'value']}>
                {option[optionKey || 'name']}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <input 
          value={value || ''} 
          onChange={(e) => onChange(e.target.value)}
          data-testid={`${testId}-input`}
        />
      )}
      {error && error.length > 0 && <span data-testid={`${testId}-error`}>Error</span>}
    </div>
  ),
  DOBPicker: ({ label, value, onDateSelect, testId, error, required }: any) => (
    <div data-testid={testId}>
      <label>{label}{required && ' *'}</label>
      <input 
        type="date"
        value={value || ''}
        onChange={(e) => onDateSelect(e.target.value ? new Date(e.target.value) : null)}
        data-testid={`${testId}-input`}
      />
      {error && error.length > 0 && <span data-testid={`${testId}-error`}>Error</span>}
    </div>
  ),
  Icon: () => <span data-testid="info-icon" />,
  Tooltip: ({ children }: any) => <div>{children}</div>,
  Button: ({ children, onClick, testId }: any) => (
    <button onClick={onClick} data-testid={testId}>
      {children}
    </button>
  )
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#f00' } },
}))

// Mock i18n context
jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (key: string, defaultValue: string) => defaultValue
  })
}))

// Mock feature utils
jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'test-feature-id'
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

// Mock middleware
jest.mock('@/shared/services/middleware', () => ({
  fieldMiddleWare: {
    isRequired: () => true
  }
}))

// Mock key translation
jest.mock('@/ui-key-translation.json', () => ({
  fields: {
    travelDocumentTitle: 'travel-document-title',
    travelDocumentFirstName: 'travel-document-first-name',
    travelDocumentLastName: 'travel-document-last-name',
    travelDocumentGender: 'travel-document-gender',
    travelDocumentType: 'travel-document-type',
    travelDocumentNumber: 'travel-document-number',
    travelDocumentIssuanceDate: 'travel-document-issuance-date',
    travelDocumentExpiryDate: 'travel-document-expiry-date',
    travelDocumentIssuanceCountry: 'travel-document-issuance-country',
    travelDocumentNationality: 'travel-document-nationality'
  },
  components: {
    travelDocumentDetailsForm: 'travel-document-details-form',
    personalDetailsForm: 'personal-details-form'
  }
}))

// Mock utils
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerDetails.utils', () => ({
  getTestId: (prefix: string, index: number) => `${prefix}_${index}`
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PersonalDetails.utils', () => ({
  getDatePickerValue: (value: string) => value,
  mapTitleGender: jest.fn((value: string, mode: string) => {
    if (mode === 'titleToGender') {
      if (value === 'Ms') return 'Female'
      if (value === 'Mr') return 'Male'
    }

    if (mode === 'genderToTitle') {
      if (value === 'Female') return 'Ms'
      if (value === 'Male') return 'Mr'
    }

    return undefined
  })
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/TravelDocuments.utils', () => ({
  getExpiryDatePickerError: jest.fn(() => ''),
  getIssuanceDatePickerError: jest.fn(() => ''),
  getTravelDocumentUIKeyToFieldMaps: () => [
    { UIKey: 'travelDocumentType', field: 'DocumentType' },
    { UIKey: 'travelDocumentNationality', field: 'nationality' }
  ]
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerCommon.utils', () => ({
  getErrorScenario: () => () => [],
  getNameFromAllowedValues: (value: string, options: any[]) => 
    options?.find(opt => opt.value === value)?.name || value,
  getValueFromAllowedValues: (name: string, options: any[]) => 
    options?.find(opt => opt.name === name)?.value || name
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/requiredField.utils', () => ({
  isPassengerFieldRequired: () => true,
}))

// Mock countries config
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/store/countries.config.json', () => ({
  Country: {
    dropdown: [
      { name: 'United States', value: 'US' },
      { name: 'United Kingdom', value: 'UK' },
      { name: 'India', value: 'IN' }
    ]
  }
}))

// Mock CSS
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments/TravelDocument.css', () => ({
  travelDocumentsContainer: 'travel-documents-container',
  gridContainer: 'grid-container',
  gridCol1: 'grid-col-1',
  sectionTitle: 'section-title',
  documentNumberWithDeleteContainer: 'document-number-with-delete-container',
  documentNumberFieldContainer: 'document-number-field-container',
  removeButton: 'remove-button'
}))

describe('TravelDocuments Component', () => {
  const mockProps: TravelDocumentsProps = {
    passengerId: 'passenger-1',
    travelDocumentIndex: 0,
    currentFormData: {
      title: 'Mr',
      firstName: 'John',
      lastName: 'Doe',
      gender: 'Male',
      DocumentType: 'Passport',
      number: 'A12345678',
      issuanceDate: new Date('2020-01-01'),
      expiryDate: new Date('2030-01-01'),
      issuanceCountry: 'US',
      nationality: 'US'
    },
    currentFormErrorData: {
      title: PassengerErrorType.FALSE,
      firstName: PassengerErrorType.FALSE,
      lastName: PassengerErrorType.FALSE,
      gender: PassengerErrorType.FALSE,
      DocumentType: PassengerErrorType.FALSE,
      number: PassengerErrorType.FALSE,
      issuanceDate: PassengerErrorType.FALSE,
      expiryDate: PassengerErrorType.FALSE,
      issuanceCountry: PassengerErrorType.FALSE,
      nationality: PassengerErrorType.FALSE
    },
    onFieldChange: jest.fn(),
    onErrorChange: jest.fn(),
    onRemoveTravelDocument: jest.fn(),
    isFirstForm: true,
    fieldConfigs: [
      {
        ui_id: 'travel-document-title',
        allowedValues: [
          { name: 'Mr', value: 'Mr' },
          { name: 'Ms', value: 'Ms' },
          { name: 'Dr', value: 'Dr' }
        ],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'travel-document-first-name',
        allowedValues: [],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'travel-document-last-name',
        allowedValues: [],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'travel-document-gender',
        allowedValues: [
          { name: 'Male', value: 'Male' },
          { name: 'Female', value: 'Female' }
        ],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'travel-document-type',
        allowedValues: [
          { name: 'Passport', value: 'Passport' },
          { name: 'ID Card', value: 'ID Card' }
        ],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'travel-document-number',
        allowedValues: [],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'travel-document-issuance-date',
        allowedValues: [],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'travel-document-expiry-date',
        allowedValues: [],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'travel-document-issuance-country',
        allowedValues: [
          { name: 'United States', value: 'US' },
          { name: 'United Kingdom', value: 'UK' },
          { name: 'India', value: 'IN' }
        ],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'travel-document-nationality',
        allowedValues: [
          { name: 'United States', value: 'US' },
          { name: 'United Kingdom', value: 'UK' },
          { name: 'India', value: 'IN' }
        ],
        validation: [],
        range: { min: '', max: '' }
      }
    ],
    resetFlag: false
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders travel documents form with all fields', () => {
    render(<TravelDocuments {...mockProps} />)
    
    expect(screen.getByText('Travel Documents')).toBeInTheDocument()
    expect(screen.getByText('Document Type *')).toBeInTheDocument()
    expect(screen.getByText('Document Number *')).toBeInTheDocument()
    expect(screen.getByText('Issuance Date *')).toBeInTheDocument()
    expect(screen.getByText('Expiry Date *')).toBeInTheDocument()
    expect(screen.getByText('Issuance Country *')).toBeInTheDocument()
    expect(screen.getByText('Nationality *')).toBeInTheDocument()
  })

  it('does not show title when not first form', () => {
    const propsNotFirst = { ...mockProps, isFirstForm: false }
    render(<TravelDocuments {...propsNotFirst} />)
    
    expect(screen.queryByText('Travel Documents')).not.toBeInTheDocument()
  })

  it('shows remove button when not first form', () => {
    const propsNotFirst = { ...mockProps, isFirstForm: false }
    render(<TravelDocuments {...propsNotFirst} />)
    
    const removeButton = screen.getByRole('button', { name: /remove travel document/i })
    expect(removeButton).toBeInTheDocument()
  })

  it('does not show remove button when first form', () => {
    render(<TravelDocuments {...mockProps} />)
    
    const removeButton = screen.queryByRole('button', { name: /remove travel document/i })
    expect(removeButton).not.toBeInTheDocument()
  })

  it('handles document type field changes', () => {
    render(<TravelDocuments {...mockProps} />)
    
    const documentTypeSelect = screen.getByTestId('passengers_documenttype_0-select')
    fireEvent.change(documentTypeSelect, { target: { value: 'ID Card' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('DocumentType', 'ID Card')
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('DocumentType', PassengerErrorType.FALSE)
  })

  it('handles title field changes and auto-updates gender', () => {
    render(<TravelDocuments {...mockProps} />)

    const titleSelect = screen.getByTestId('passengers_documentTitle_0-select')
    fireEvent.change(titleSelect, { target: { value: 'Ms' } })

    expect(mockProps.onFieldChange).toHaveBeenCalledWith('title', 'Ms')
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('gender', 'Female')
  })

  it('handles first and last name field changes', () => {
    render(<TravelDocuments {...mockProps} />)

    fireEvent.change(screen.getByTestId('passengers_documentFirstName_0-input'), { target: { value: 'Jane' } })
    fireEvent.change(screen.getByTestId('passengers_documentLastName_0-input'), { target: { value: 'Smith' } })

    expect(mockProps.onFieldChange).toHaveBeenCalledWith('firstName', 'Jane')
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('lastName', 'Smith')
  })

  it('handles gender field changes and auto-updates title when current title is not Dr', () => {
    render(<TravelDocuments {...mockProps} />)

    const genderSelect = screen.getByTestId('passengers_gender_0-select')
    fireEvent.change(genderSelect, { target: { value: 'Female' } })

    expect(mockProps.onFieldChange).toHaveBeenCalledWith('gender', 'Female')
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('title', 'Ms')
  })

  it('does not auto-update title from gender when current title is Dr', () => {
    const props = {
      ...mockProps,
      currentFormData: {
        ...mockProps.currentFormData,
        title: 'Dr'
      }
    }

    render(<TravelDocuments {...props} />)

    const genderSelect = screen.getByTestId('passengers_gender_0-select')
    fireEvent.change(genderSelect, { target: { value: 'Female' } })

    expect(mockProps.onFieldChange).toHaveBeenCalledWith('gender', 'Female')
    expect(mockProps.onFieldChange).not.toHaveBeenCalledWith('title', 'Ms')
  })

  it('handles document number field changes', () => {
    render(<TravelDocuments {...mockProps} />)
    
    const documentNumberInput = screen.getByTestId('passengers_documentnumber_0-input')
    fireEvent.change(documentNumberInput, { target: { value: 'B98765432' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('number', 'B98765432')
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('number', PassengerErrorType.FALSE)
  })

  it('handles issuance date field changes', () => {
    render(<TravelDocuments {...mockProps} />)
    
    const issuanceDateInput = screen.getByTestId('passengers_issuancedate_0-input')
    fireEvent.change(issuanceDateInput, { target: { value: '2021-06-15' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('issuanceDate', new Date('2021-06-15'))
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('issuanceDate', PassengerErrorType.FALSE)
  })

  it('flags issuance date error when date picker helper returns a message', () => {
    const { getIssuanceDatePickerError } = require('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/TravelDocuments.utils')
    getIssuanceDatePickerError.mockImplementation((date: Date | undefined, errorType: string) => errorType === PassengerErrorType.TRUE ? 'Invalid issuance date' : '')

    render(<TravelDocuments {...mockProps} />)
    fireEvent.change(screen.getByTestId('passengers_issuancedate_0-input'), { target: { value: '2021-06-15' } })

    expect(mockProps.onErrorChange).toHaveBeenCalledWith('issuanceDate', PassengerErrorType.TRUE)
    getIssuanceDatePickerError.mockImplementation(() => '')
  })

  it('handles expiry date field changes', () => {
    render(<TravelDocuments {...mockProps} />)
    
    const expiryDateInput = screen.getByTestId('passengers_expirydate_0-input')
    fireEvent.change(expiryDateInput, { target: { value: '2031-06-15' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('expiryDate', new Date('2031-06-15'))
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('expiryDate', PassengerErrorType.FALSE)
  })

  it('flags expiry date error when date picker helper returns a message', () => {
    const { getExpiryDatePickerError } = require('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/TravelDocuments.utils')
    getExpiryDatePickerError.mockImplementation((date: Date | undefined, errorType: string) => errorType === PassengerErrorType.TRUE ? 'Invalid expiry date' : '')

    render(<TravelDocuments {...mockProps} />)
    fireEvent.change(screen.getByTestId('passengers_expirydate_0-input'), { target: { value: '2031-06-15' } })

    expect(mockProps.onErrorChange).toHaveBeenCalledWith('expiryDate', PassengerErrorType.TRUE)
    getExpiryDatePickerError.mockImplementation(() => '')
  })

  it('handles issuance country field changes', () => {
    render(<TravelDocuments {...mockProps} />)
    
    const issuanceCountryInput = screen.getByTestId('passengers_issuancecountry_0-input')
    fireEvent.change(issuanceCountryInput, { target: { value: 'United Kingdom' } })
    
    // Verify that field change was called (the exact value mapping is handled by the component)
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('issuanceCountry', expect.any(String))
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('issuanceCountry', PassengerErrorType.FALSE)
  })

  it('handles nationality field changes', () => {
    render(<TravelDocuments {...mockProps} />)
    
    const nationalityInput = screen.getByTestId('passengers_nationality_0-input')
    fireEvent.change(nationalityInput, { target: { value: 'India' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('nationality', expect.any(String))
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('nationality', PassengerErrorType.FALSE)
  })

  it('handles remove travel document action', () => {
    const propsNotFirst = { ...mockProps, isFirstForm: false }
    render(<TravelDocuments {...propsNotFirst} />)
    
    const removeButton = screen.getByRole('button', { name: /remove travel document/i })
    fireEvent.click(removeButton)
    
    expect(mockProps.onRemoveTravelDocument).toHaveBeenCalled()
  })

  it('renders with empty form data', () => {
    const propsWithEmptyData = {
      ...mockProps,
      currentFormData: {
        DocumentType: '',
        number: '',
        issuanceDate: undefined,
        expiryDate: undefined,
        issuanceCountry: '',
        nationality: ''
      }
    }
    
    render(<TravelDocuments {...propsWithEmptyData} />)
    
    expect(screen.getByTestId('passengers_documentnumber_0-input')).toHaveValue('')
    expect(screen.getByTestId('passengers_issuancedate_0-input')).toHaveValue('')
    expect(screen.getByTestId('passengers_expirydate_0-input')).toHaveValue('')
  })

  it('handles searchable dropdown filtering for countries', () => {
    render(<TravelDocuments {...mockProps} />)
    
    const issuanceCountryInput = screen.getByTestId('passengers_issuancecountry_0-input')
    fireEvent.change(issuanceCountryInput, { target: { value: 'United Kingdom' } })
    
    // The mock implementation should handle the filtering and selection
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('issuanceCountry', 'UK')
  })
})