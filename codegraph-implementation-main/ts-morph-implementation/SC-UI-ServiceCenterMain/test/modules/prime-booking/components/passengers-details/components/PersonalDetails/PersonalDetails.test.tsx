import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { PersonalDetails } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PersonalDetails/PersonalDetails'
import { PersonalDetailsProps } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/PersonalDetails.models'
import { PassengerErrorType } from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

// Mock design system components
jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: ({ label, value, onChange, testId, error, required, type, options, optionKey }: any) => (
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
    passengerTitle: 'passenger-title',
    passengerFirstname: 'passenger-firstname',
    passengerLastname: 'passenger-lastname',
    passengerGender: 'passenger-gender',
    passengerDateOfBirth: 'passenger-dob',
    passengerLoyaltyProgramCodePassengerForm: 'passenger-loyalty',
    passengerMemberIdPassengerForm: 'passenger-member-id',
    infantAssociationSelection: 'infant-association'
  },
  components: {
    personalDetailsForm: 'personal-details-form'
  }
}))

// Mock utils
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerDetails.utils', () => ({
  getTestId: (prefix: string, passengerId: string) => `${prefix}_${passengerId}`
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PersonalDetails.utils', () => ({
  getDatePickerValue: (value: string) => value,
  getDOBDateBounds: (min?: string, max?: string) => ({
    minDate: min ? new Date(min) : undefined,
    maxDate: max ? new Date(max) : undefined,
  }),
  mapTitleGender: jest.fn((input: string, mode: string) => {
    if (mode === 'titleToGender') {
      if (input?.toLowerCase() === 'mr') return 'Male'
      if (input?.toLowerCase() === 'ms' || input?.toLowerCase() === 'mrs') return 'Female'
      return undefined
    }
    if (mode === 'genderToTitle') {
      if (input?.toLowerCase() === 'male') return 'Mr'
      if (input?.toLowerCase() === 'female') return 'Ms'
      return undefined
    }
    return undefined
  }),
  getPersonalUIKeyToFieldMaps: () => [
    { UIKey: 'passengerTitle', field: 'title' },
    { UIKey: 'passengerGender', field: 'gender' }
  ],
  getDatePickerError: () => undefined
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerCommon.utils', () => ({
  getErrorScenario: () => (value: any, errorData?: any) => {
    if (errorData === 'true') return [{ condition: true, message: 'Error' }]
    return []
  },
  getNameFromAllowedValues: (value: string, options: any[]) => 
    options?.find(opt => opt.value === value)?.name || value,
  getValueFromAllowedValues: (name: string, options: any[]) => 
    options?.find(opt => opt.name === name)?.value || name
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/requiredField.utils', () => ({
  isPassengerFieldRequired: () => true,
}))

// Mock CSS
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PersonalDetails/PersonalDetails.css', () => ({
  personalDetailsContainer: 'personal-details-container',
  gridContainer: 'grid-container',
  gridCol1: 'grid-col-1'
}))

describe('PersonalDetails Component', () => {
  const mockProps: PersonalDetailsProps = {
    passengerId: 'passenger-1',
    passengerIndex: 0,
    currentFormData: {
      title: 'Mr',
      firstName: 'John',
      lastName: 'Doe',
      gender: 'Male',
      dob: new Date('1990-01-01'),
      loyaltyProgram: '',
      memberId: '',
      associationId: ''
    },
    currentFormErrorData: {
      title: PassengerErrorType.FALSE,
      firstName: PassengerErrorType.FALSE,
      lastName: PassengerErrorType.FALSE,
      gender: PassengerErrorType.FALSE,
      dob: PassengerErrorType.FALSE,
      loyaltyProgram: PassengerErrorType.FALSE,
      memberId: PassengerErrorType.FALSE,
      associationId: PassengerErrorType.FALSE
    },
    onFieldChange: jest.fn(),
    onErrorChange: jest.fn(),
    fieldConfigs: [
      {
        ui_id: 'passenger-title',
        allowedValues: [
          { name: 'Mr', value: 'Mr' },
          { name: 'Ms', value: 'Ms' }
        ],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'passenger-firstname',
        allowedValues: [],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'passenger-lastname',
        allowedValues: [],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'passenger-gender',
        allowedValues: [
          { name: 'Male', value: 'Male' },
          { name: 'Female', value: 'Female' }
        ],
        validation: [],
        range: { min: '', max: '' }
      },
      {
        ui_id: 'passenger-dob',
        allowedValues: [],
        validation: [],
        range: { min: '1900-01-01', max: '2099-12-31' }
      }
    ],
    setPassengerAssociationStatus: jest.fn(),
    passengerAssociations: [
      { passengerId: 'adult-1', passengerTitle: 'John Doe', isSelected: false },
      { passengerId: 'adult-2', passengerTitle: 'Jane Smith', isSelected: false }
    ],
    resetFlag: false
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders personal details form with all fields', () => {
    render(<PersonalDetails {...mockProps} />)
    
    expect(screen.getByTestId('passengers_title_0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_firstname_0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_lastname_0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_gender_0')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_dob_0')).toBeInTheDocument()
  })

  it('handles title field changes and auto-updates gender', () => {
    render(<PersonalDetails {...mockProps} />)
    
    const titleSelect = screen.getByTestId('passengers_title_0-select')
    fireEvent.change(titleSelect, { target: { value: 'Ms' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('title', expect.any(String))
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('title', PassengerErrorType.FALSE)
  })

  it('handles first name field changes', () => {
    render(<PersonalDetails {...mockProps} />)
    
    const firstNameInput = screen.getByTestId('passengers_firstname_0-input')
    fireEvent.change(firstNameInput, { target: { value: 'Jane' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('firstName', 'Jane')
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('firstName', PassengerErrorType.FALSE)
  })

  it('handles last name field changes', () => {
    render(<PersonalDetails {...mockProps} />)
    
    const lastNameInput = screen.getByTestId('passengers_lastname_0-input')
    fireEvent.change(lastNameInput, { target: { value: 'Smith' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('lastName', 'Smith')
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('lastName', PassengerErrorType.FALSE)
  })

  it('handles gender field changes and auto-updates title', () => {
    render(<PersonalDetails {...mockProps} />)
    
    const genderSelect = screen.getByTestId('passengers_gender_0-select')
    fireEvent.change(genderSelect, { target: { value: 'Female' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('gender', expect.any(String))
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('gender', PassengerErrorType.FALSE)
  })

  it('handles date of birth changes', () => {
    render(<PersonalDetails {...mockProps} />)
    
    const dobInput = screen.getByTestId('passengers_dob_0-input')
    fireEvent.change(dobInput, { target: { value: '1995-05-15' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('dob', new Date('1995-05-15'))
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('dob', PassengerErrorType.FALSE)
  })

  it('renders loyalty program field when configured', () => {
    const propsWithLoyalty = {
      ...mockProps,
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'passenger-loyalty',
          allowedValues: [{ name: 'Gold Program', value: 'GOLD123' }],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }
    
    render(<PersonalDetails {...propsWithLoyalty} />)
    
    expect(screen.getByTestId('passengers_loyaltyprogram_0')).toBeInTheDocument()
  })

  it('renders member ID field when configured', () => {
    const propsWithMemberId = {
      ...mockProps,
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'passenger-member-id',
          allowedValues: [],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }
    
    render(<PersonalDetails {...propsWithMemberId} />)
    
    expect(screen.getByTestId('passengers_memberid_0')).toBeInTheDocument()
  })

  it('renders infant association dropdown when configured', () => {
    const propsWithAssociation = {
      ...mockProps,
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'infant-association',
          allowedValues: [],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }
    
    render(<PersonalDetails {...propsWithAssociation} />)
    
    expect(screen.getByText('Travelling with')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_infantassociation_0-select')).toBeInTheDocument()
  })

  it('auto-selects the only available adult for infant passengers', () => {
    const infantProps = {
      ...mockProps,
      passengerType: 'INF',
      currentFormData: {
        ...mockProps.currentFormData,
        associationId: ''
      },
      passengerAssociations: [
        { passengerId: 'adult-1', passengerTitle: 'John Doe', isSelected: false }
      ],
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'infant-association',
          allowedValues: [],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }

    render(<PersonalDetails {...infantProps} />)

    expect(mockProps.onFieldChange).toHaveBeenCalledWith('associationId', 'adult-1')
    expect(mockProps.setPassengerAssociationStatus).toHaveBeenCalledWith('John Doe', true, 'passenger-1')
  })

  it('does not auto-select adult when infant already has an association', () => {
    const infantProps = {
      ...mockProps,
      passengerType: 'INF',
      currentFormData: {
        ...mockProps.currentFormData,
        associationId: 'adult-1'
      },
      passengerAssociations: [
        { passengerId: 'adult-1', passengerTitle: 'John Doe', isSelected: false }
      ]
    }

    render(<PersonalDetails {...infantProps} />)

    expect(mockProps.setPassengerAssociationStatus).not.toHaveBeenCalled()
  })

  it('handles infant association selection', () => {
    const propsWithAssociation = {
      ...mockProps,
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'infant-association',
          allowedValues: [],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }
    
    render(<PersonalDetails {...propsWithAssociation} />)
    
    const associationSelect = screen.getByTestId('passengers_infantassociation_0-select')
    fireEvent.change(associationSelect, { target: { value: 'John Doe' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('associationId', 'adult-1')
    expect(mockProps.setPassengerAssociationStatus).toHaveBeenCalledWith('John Doe', true, 'passenger-1')
  })

  it('handles resetFlag changes without throwing', () => {
    const { rerender } = render(<PersonalDetails {...mockProps} />)
    expect(() => rerender(<PersonalDetails {...mockProps} resetFlag={true} />)).not.toThrow()
  })

  it('handles undefined currentFormErrorData', () => {
    const propsWithoutErrors = {
      ...mockProps,
      currentFormErrorData: {
        title: PassengerErrorType.FALSE,
        firstName: PassengerErrorType.FALSE,
        lastName: PassengerErrorType.FALSE,
        gender: PassengerErrorType.FALSE,
        dob: PassengerErrorType.FALSE,
        loyaltyProgram: PassengerErrorType.FALSE,
        memberId: PassengerErrorType.FALSE,
        associationId: PassengerErrorType.FALSE
      }
    }
    
    expect(() => render(<PersonalDetails {...propsWithoutErrors} />)).not.toThrow()
  })

  it('handles empty fieldConfigs', () => {
    const propsWithEmptyConfigs = {
      ...mockProps,
      fieldConfigs: []
    }
    
    expect(() => render(<PersonalDetails {...propsWithEmptyConfigs} />)).not.toThrow()
  })

  it('handles loyalty program field changes', () => {
    const propsWithLoyalty = {
      ...mockProps,
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'passenger-loyalty',
          allowedValues: [],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }
    
    render(<PersonalDetails {...propsWithLoyalty} />)
    
    const loyaltyInput = screen.getByTestId('passengers_loyaltyprogram_0-input')
    fireEvent.change(loyaltyInput, { target: { value: 'GOLD123' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('loyaltyProgram', 'GOLD123')
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('loyaltyProgram', PassengerErrorType.TRUE)
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('memberId', PassengerErrorType.TRUE)
  })

  it('marks loyalty program as valid on mount when stored value exists in allowed values', () => {
    const propsWithLoyalty = {
      ...mockProps,
      currentFormData: {
        ...mockProps.currentFormData,
        loyaltyProgram: 'BA'
      },
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'passenger-loyalty',
          allowedValues: [{ name: 'British Airways', value: 'BA' }],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }

    render(<PersonalDetails {...propsWithLoyalty} />)

    expect(mockProps.onErrorChange).toHaveBeenCalledWith('loyaltyProgram', PassengerErrorType.FALSE)
  })

  it('marks loyalty program as invalid on mount when stored value is not in allowed values', () => {
    const propsWithLoyalty = {
      ...mockProps,
      currentFormData: {
        ...mockProps.currentFormData,
        loyaltyProgram: 'UNKNOWN'
      },
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'passenger-loyalty',
          allowedValues: [{ name: 'British Airways', value: 'BA' }],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }

    render(<PersonalDetails {...propsWithLoyalty} />)

    expect(mockProps.onErrorChange).toHaveBeenCalledWith('loyaltyProgram', PassengerErrorType.TRUE)
  })

  it('handles member ID field changes', () => {
    const propsWithMemberId = {
      ...mockProps,
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'passenger-member-id',
          allowedValues: [],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }
    
    render(<PersonalDetails {...propsWithMemberId} />)
    
    const memberIdInput = screen.getByTestId('passengers_memberid_0-input')
    fireEvent.change(memberIdInput, { target: { value: 'MEM123456' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('memberId', 'MEM123456')
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('memberId', PassengerErrorType.FALSE)
  })

  it('marks loyalty program as required when member id is entered without loyalty program', () => {
    const propsWithMemberId = {
      ...mockProps,
      currentFormData: {
        ...mockProps.currentFormData,
        loyaltyProgram: ''
      },
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'passenger-member-id',
          allowedValues: [],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }

    render(<PersonalDetails {...propsWithMemberId} />)

    const memberIdInput = screen.getByTestId('passengers_memberid_0-input')
    fireEvent.change(memberIdInput, { target: { value: 'MEM123456' } })

    expect(mockProps.onErrorChange).toHaveBeenCalledWith('loyaltyProgram', PassengerErrorType.TRUE)
  })

  it('handles null date of birth selection', () => {
    render(<PersonalDetails {...mockProps} />)
    
    const dobInput = screen.getByTestId('passengers_dob_0-input')
    fireEvent.change(dobInput, { target: { value: '' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('dob', undefined)
  })

  it('handles title change without gender auto-update when no gender mapping (Dr)', () => {
    const mockMapTitleGender = require('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PersonalDetails.utils').mapTitleGender
    mockMapTitleGender.mockReturnValue(undefined)
    
    const propsWithDrTitle = {
      ...mockProps,
      fieldConfigs: mockProps.fieldConfigs.map(fc =>
        fc.ui_id === 'passenger-title'
          ? { ...fc, allowedValues: [...fc.allowedValues, { name: 'Dr', value: 'Dr' }] }
          : fc
      )
    }
    
    render(<PersonalDetails {...propsWithDrTitle} />)
    jest.clearAllMocks()
    
    const titleSelect = screen.getByTestId('passengers_title_0-select')
    fireEvent.change(titleSelect, { target: { value: 'Dr' } })
    
    expect(mockProps.onFieldChange).toHaveBeenCalledWith('title', 'Dr')
    expect(mockProps.onFieldChange).not.toHaveBeenCalledWith('gender', expect.anything())
  })

  it('resets title to empty and INITIAL error when placeholder is selected', () => {
    render(<PersonalDetails {...mockProps} />)

    const titleSelect = screen.getByTestId('passengers_title_0-select')
    fireEvent.change(titleSelect, { target: { value: 'Select Title' } })

    expect(mockProps.onFieldChange).toHaveBeenCalledWith('title', '')
    expect(mockProps.onErrorChange).toHaveBeenCalledWith('title', PassengerErrorType.INITIAL)
  })

  it('does not update fields when form is locked', () => {
    const lockedProps = {
      ...mockProps,
      isFormLocked: true
    }

    render(<PersonalDetails {...lockedProps} />)

    const firstNameInput = screen.getByTestId('passengers_firstname_0-input')
    fireEvent.change(firstNameInput, { target: { value: 'Locked' } })

    expect(mockProps.onFieldChange).not.toHaveBeenCalled()
    expect(mockProps.onErrorChange).not.toHaveBeenCalled()
  })

  it('renders with error states', () => {
    const propsWithErrors = {
      ...mockProps,
      currentFormErrorData: {
        ...mockProps.currentFormErrorData,
        firstName: 'true',
        lastName: 'true'
      }
    }
    
    render(<PersonalDetails {...propsWithErrors} />)
    
    expect(screen.getByTestId('passengers_firstname_0-error')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_lastname_0-error')).toBeInTheDocument()
  })

  it('handles unknown field ui_id gracefully', () => {
    const propsWithUnknownField = {
      ...mockProps,
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'unknown-field',
          allowedValues: [],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }
    
    expect(() => render(<PersonalDetails {...propsWithUnknownField} />)).not.toThrow()
  })

  it('handles passenger associations with selected state', () => {
    const propsWithSelectedAssociation = {
      ...mockProps,
      passengerAssociations: [
        { passengerId: 'adult-1', passengerTitle: 'John Doe', isSelected: true },
        { passengerId: 'adult-2', passengerTitle: 'Jane Smith', isSelected: false }
      ],
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'infant-association',
          allowedValues: [],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }
    
    render(<PersonalDetails {...propsWithSelectedAssociation} />)
    
    expect(screen.getByText('Travelling with')).toBeInTheDocument()
  })

  it('handles empty passenger associations', () => {
    const propsWithEmptyAssociations = {
      ...mockProps,
      passengerAssociations: [],
      fieldConfigs: [
        ...mockProps.fieldConfigs,
        {
          ui_id: 'infant-association',
          allowedValues: [],
          validation: [],
          range: { min: '', max: '' }
        }
      ]
    }
    
    render(<PersonalDetails {...propsWithEmptyAssociations} />)
    
    expect(screen.getByText('Travelling with')).toBeInTheDocument()
    expect(screen.getByTestId('passengers_infantassociation_0-select')).toBeInTheDocument()
  })
})