import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'

const mockUpdatePassengersAction = jest.fn()
const mockUpdateLatestPassengerServiceResponseAction = jest.fn()
const mockUpdateLatestPassengerServiceResponseStatusAction = jest.fn()
const mockSetPassengerComposerDisabledAction = jest.fn()
const mockSetSalesforceAutoFillPassengerIdAction = jest.fn()
const mockUpdateContactIdsAction = jest.fn()
const mockUsePassengerStoreGetState = jest.fn(() => ({ passengers: [] }))
const mockNewGlobalSetPassengers = jest.fn()
const mockNewGlobalSetActiveStep = jest.fn()
const mockOldGlobalSetPassengerApiComplete = jest.fn()
const mockOldGlobalSetBookingStep = jest.fn()
const mockOldGlobalSetCollapsibleSections = jest.fn()
const mockSetUiLockedAction = jest.fn()
const mockUseUiLocked = jest.fn(() => false)
const mockUseInView = jest.fn(() => ({ ref: jest.fn(), inView: false, entry: undefined }))
<<<<<<< HEAD
const mockRemoveServicesForPassengers = jest.fn(() => Promise.resolve())
const mockNewGlobalSetPassengerWarning = jest.fn()
const mockClearAllDirty = jest.fn()
=======
const mockMarkCatalogueStale = jest.fn()
const mockNewGlobalSetPassengerWarning = jest.fn()
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
let mockNewGlobalExtraState: Record<string, any> = {}

const buildNewGlobalState = () => ({
  setPassengers: mockNewGlobalSetPassengers,
  setSalesforceData: jest.fn(),
  setActiveStep: mockNewGlobalSetActiveStep,
  setPassengerWarning: mockNewGlobalSetPassengerWarning,
  passengers: [],
  ConfirmedSeats: { Seat: [] },
  cartServiceData: {},
  checkoutId: 'checkout-123',
  ...mockNewGlobalExtraState,
})

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: Object.assign(
<<<<<<< HEAD
    jest.fn(() => ({ removeServicesForPassengers: mockRemoveServicesForPassengers })),
    { getState: jest.fn(() => ({ removeServicesForPassengers: mockRemoveServicesForPassengers })) }
=======
    jest.fn(() => ({ markCatalogueStale: mockMarkCatalogueStale })),
    { getState: jest.fn(() => ({ markCatalogueStale: mockMarkCatalogueStale })) }
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
  ),
}))

// Mock stores
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/store/passenger.store', () => ({
  usePassengers: jest.fn(() => []),
  useCheckoutId: jest.fn(() => 'checkout-123'),
  useUpdatePassengers: jest.fn(() => mockUpdatePassengersAction),
  useUpdateLatestPassengerServiceResponse: jest.fn(() => mockUpdateLatestPassengerServiceResponseAction),
  useUpdateLatestPassengerServiceResponseStatus: jest.fn(() => mockUpdateLatestPassengerServiceResponseStatusAction),
  usePassengerDisabledFlag: jest.fn(() => false),
  useSetPassengerComposerDisabled: jest.fn(() => mockSetPassengerComposerDisabledAction),
  useSalesforceAutoFillPassengerId: jest.fn(() => null),
  useSetSalesforceAutoFillPassengerId: jest.fn(() => mockSetSalesforceAutoFillPassengerIdAction),
  useUpdateContactIds: jest.fn(() => mockUpdateContactIdsAction),
  usePassengerStore: Object.assign(
    jest.fn(() => ({ latestPassengerServiceResponseStatus: false })),
    { getState: mockUsePassengerStoreGetState }
  ),
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: Object.assign(
    jest.fn((selector?: (state: any) => any) => {
      const state = buildNewGlobalState()
      return typeof selector === 'function' ? selector(state) : state
    }),
    { getState: jest.fn(() => buildNewGlobalState()) }
  ),
  useIsSecureFlight: jest.fn(() => false),
  useSetUiLocked: jest.fn(() => mockSetUiLockedAction),
  useUiLocked: jest.fn(() => mockUseUiLocked()),
  useSalesforceData: jest.fn(() => null),
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(() => ({
      setPassengerApiComplete: mockOldGlobalSetPassengerApiComplete,
      setBookingStep: mockOldGlobalSetBookingStep,
      collapsibleSections: {},
      setCollapsibleSections: mockOldGlobalSetCollapsibleSections,
    })),
  },
}))

// Mock PassengerForm child component
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerForm/PassengerForm', () => ({
  PassengerForm: ({ passengerId, isLast }: any) => (
    <div data-testid={`passenger-form-${passengerId}`} data-is-last={String(isLast)}>
      PassengerForm {passengerId}
    </div>
  ),
}))

// Mock usePassengerReducer
const mockReducer = {
  passengers: [],
  passengerAssociations: [],
  updatePersonalDetails: jest.fn(),
  updateContactInfo: jest.fn(),
  addContactInfo: jest.fn(),
  removeContactInfo: jest.fn(),
  updateAddressInfo: jest.fn(),
  addAddressInfo: jest.fn(),
  removeAddressInfo: jest.fn(),
  updateTravelDocument: jest.fn(),
  addTravelDocument: jest.fn(),
  removeTravelDocument: jest.fn(),
  resetPassenger: jest.fn(),
  updatePersonalError: jest.fn(),
  updateContactError: jest.fn(),
  updateAddressError: jest.fn(),
  updateTravelDocumentError: jest.fn(),
  updateAssociationSelection: jest.fn(),
  setPrimaryContact: jest.fn(),
  setDefaultPrimaryContact: jest.fn(),
  isAllValid: true,
  getPassengerTitle: jest.fn((id: string, name: string) => `${name} 1`),
  getPassengerData: jest.fn(() => []),
  setSecureFlightForAll: jest.fn(),
  syncPassengerApiIds: jest.fn(),
  syncPassengersSnapshot: jest.fn(),
  clearAllDirty: mockClearAllDirty,
}

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/hooks/usePassengerReducer', () => ({
  usePassengerReducer: jest.fn(() => mockReducer),
}))

// Mock passenger service
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/service/passenger.service', () => ({
  addPassengers: jest.fn(() => Promise.resolve({ passengers: [] })),
}))

// Mock passengerConfig
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/config/DynamicPassengers.config.impl', () => ({
  dynamicPassengerConfig: {
    getFieldConfig: jest.fn(() => ({
      typeCode: 'ADT',
      typeName: 'Adult',
      fieldConfigs: [],
    })),
  },
}))

// Mock Navigation utils
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils', () => ({
  getPassengerDisplayName: jest.fn((p: any, type: string, seq: number) => `${type} ${seq}`),
  getPassengerShortDisplayName: jest.fn((p: any, type: string, seq: number) => `${type} ${seq}`),
  getPassengerTypeAndSequence: jest.fn(() => ({ type: 'Adult', sequence: 1 })),
  shouldShowNavigationTabs: jest.fn(() => false),
  organizePassengersByType: jest.fn(() => ({ adults: [], children: [], infants: [], youths: [], infantsWithSeat: [] })),
  createScrollNavigationHandler: jest.fn(() => jest.fn()),
  createScrollEventHandler: jest.fn(() => jest.fn()),
  createTabClickHandler: jest.fn(() => jest.fn()),
}))

// Mock PassengerForm utils
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerForm.utils', () => ({
  initialPassengerErrorInformationFilteredByFieldConfig: jest.fn(() => ({})),
  getPassengerDisplayName: jest.fn(() => 'John Doe'),
}))

// Mock design system
jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, disabled, loading, testId }: any) => (
    <button onClick={onClick} disabled={disabled} data-testid={testId} data-loading={String(loading)}>
      {children}
    </button>
  ),
  Toaster: ({ showToaster, content, onClose }: any) => showToaster ? (
    <div data-testid="toaster">
      <span>{content}</span>
      <button data-testid="toaster-close" onClick={onClose}>close</button>
    </div>
  ) : null
}))

// Mock i18n
jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (_key: string, defaultValue: string) => defaultValue,
  }),
}))

// Mock CSS modules
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/PassengerFormComposer.css', () => ({
  scrollableWrapper: 'scrollable-wrapper',
  responsiveScrollableWrapper: 'responsive-scrollable-wrapper',
  scrollableContent: 'scrollable-content',
  responsiveScrollableContent: 'responsive-scrollable-content',
  passengerFormsContainer: 'passenger-forms-container',
  stickyBottomContainer: 'sticky-bottom-container',
  responsiveStickyBottom: 'responsive-sticky-bottom',
  disabledWrapper: 'disabled-wrapper',
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/NavigationTab.css', () => ({
  navigationContainer: 'navigation-container',
  responsiveNavigationContainer: 'responsive-navigation-container',
  navigationTabsWrapper: 'navigation-tabs-wrapper',
  navigationTabs: 'navigation-tabs',
  responsiveNavigationTabs: 'responsive-navigation-tabs',
  navigationTab: 'navigation-tab',
  responsiveNavigationTab: 'responsive-navigation-tab',
  activeTab: 'active-tab',
  fixedTooltip: 'fixed-tooltip',
  navigationTabLabel: 'navigation-tab-label',
  navArrowGroup: 'nav-arrow-group',
  navArrowButton: 'nav-arrow-button',
  navArrowButtonDisabled: 'nav-arrow-button-disabled',
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/ContinueButtonStyles.css', () => ({
  continueButtonContainer: 'continue-button-container',
}))

jest.mock('react-intersection-observer', () => ({
  useInView: (...args: any[]) => mockUseInView(...args)
<<<<<<< HEAD
}))

jest.mock('@/common/components/CustomerInfo/useSalesforceCustomer', () => ({
  useSalesforceCustomer: jest.fn(() => null),
=======
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
}))

import { PassengerFormComposer } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/PassengerFormComposer'
import { usePassengerReducer } from '../../../../../../../src/modules/prime-booking/components/passengers-details/hooks/usePassengerReducer'
import { shouldShowNavigationTabs, organizePassengersByType } from '../../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils'
import { addPassengers } from '../../../../../../../src/modules/prime-booking/components/passengers-details/service/passenger.service'
import { useIsSecureFlight } from '@/common/store/store/globalStore'
import { usePassengerDisabledFlag } from '../../../../../../../src/modules/prime-booking/components/passengers-details/store/passenger.store'

const mockUsePassengerReducer = usePassengerReducer as jest.Mock
const mockShouldShowNavigationTabs = shouldShowNavigationTabs as jest.Mock
const mockOrganizePassengersByType = organizePassengersByType as jest.Mock
const mockAddPassengers = addPassengers as jest.Mock
const mockUseIsSecureFlight = useIsSecureFlight as jest.Mock
const mockUsePassengerDisabledFlag = usePassengerDisabledFlag as jest.Mock

const createMockPassenger = ({
  id = 'passenger-1',
  typeIndex = 0,
  passengerType = 'ADT',
}: {
  id?: string
  typeIndex?: number
  passengerType?: string
} = {}) => ({
  id,
  typeIndex,
  passengerType,
  isPrimaryContact: false,
  isSecureFlight: false,
  isDirty: false,
  personalDetails: {
    title: '',
    firstName: '',
    lastName: '',
    gender: '',
    dob: undefined,
  },
  contact: [],
  address: [],
  travelDocument: [],
  errorInformation: {
    personalDetails: {
      title: 'false', firstName: 'false', lastName: 'false',
      gender: 'false', dob: 'false',
    },
    contact: [],
    address: [],
    travelDocument: [],
    resetFlag: false,
  },
})

const mockAdultPassenger = createMockPassenger()

describe('PassengerFormComposer', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockNewGlobalExtraState = {}
    mockUseUiLocked.mockReturnValue(false)
    mockUseInView.mockImplementation(() => ({ ref: jest.fn(), inView: false, entry: undefined }))
<<<<<<< HEAD
    mockUsePassengerReducer.mockReturnValue({ ...mockReducer, getPassengerData: jest.fn(() => []), clearAllDirty: mockClearAllDirty })
=======
    mockUsePassengerReducer.mockReturnValue({ ...mockReducer, getPassengerData: jest.fn(() => []) })
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
    mockShouldShowNavigationTabs.mockReturnValue(false)
    mockOrganizePassengersByType.mockReturnValue({ adults: [], children: [], infants: [], youths: [], infantsWithSeat: [] })
    mockUseIsSecureFlight.mockReturnValue(false)
    mockUsePassengerDisabledFlag.mockReturnValue(false)
  })

  it('renders the continue button', () => {
    render(<PassengerFormComposer />)
    expect(screen.getByText('Continue')).toBeInTheDocument()
  })

  it('continue button is enabled when all forms are valid', () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => []),
    })
    render(<PassengerFormComposer />)
    expect(screen.getByText('Continue')).not.toBeDisabled()
  })

  it('continue button is disabled when forms are invalid', () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      isAllValid: false,
      getPassengerData: jest.fn(() => []),
    })
    render(<PassengerFormComposer />)
    expect(screen.getByText('Continue')).toBeDisabled()
  })

  it('renders passenger forms for each passenger', () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
    })
    mockOrganizePassengersByType.mockReturnValue({
      adults: [mockAdultPassenger], children: [], infants: [], youths: [], infantsWithSeat: [],
    })
    render(<PassengerFormComposer />)
    expect(screen.getByTestId('passenger-form-passenger-1')).toBeInTheDocument()
  })

  it('does not render navigation tabs when only one passenger', () => {
    mockShouldShowNavigationTabs.mockReturnValue(false)
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
    })
    render(<PassengerFormComposer />)
    expect(screen.queryByRole('button', { name: /Adult 1/i })).not.toBeInTheDocument()
  })

  it('renders navigation tabs when multiple passengers exist', () => {
    const passenger2 = createMockPassenger({ id: 'passenger-2', typeIndex: 1 })
    mockShouldShowNavigationTabs.mockReturnValue(true)
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger, passenger2]),
    })
    mockOrganizePassengersByType.mockReturnValue({
      adults: [mockAdultPassenger, passenger2], children: [], infants: [], youths: [], infantsWithSeat: [],
    })
    render(<PassengerFormComposer />)
    // Navigation tabs container should be present
    expect(screen.getAllByTestId(/passenger-form-/)).toHaveLength(2)
  })

  it('marks last passenger form with isLast=true', () => {
    const passenger2 = createMockPassenger({ id: 'passenger-2', typeIndex: 1 })
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger, passenger2]),
    })
    mockOrganizePassengersByType.mockReturnValue({
      adults: [mockAdultPassenger, passenger2], children: [], infants: [], youths: [], infantsWithSeat: [],
    })
    render(<PassengerFormComposer />)
    expect(screen.getByTestId('passenger-form-passenger-1')).toHaveAttribute('data-is-last', 'false')
    expect(screen.getByTestId('passenger-form-passenger-2')).toHaveAttribute('data-is-last', 'true')
  })

  it('calls addPassengers on continue button click', async () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
    })
    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByText('Continue'))
    await waitFor(() => {
      expect(mockAddPassengers).toHaveBeenCalled()
    })
  })

  it('does not call setDefaultPrimaryContact on continue', async () => {
    const mockSetDefaultPrimaryContact = jest.fn()
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      setDefaultPrimaryContact: mockSetDefaultPrimaryContact,
      getPassengerData: jest.fn(() => []),
    })
    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByText('Continue'))
    await waitFor(() => {
      expect(mockSetDefaultPrimaryContact).not.toHaveBeenCalled()
    })
  })

  it('calls setSecureFlightForAll when isSecureFlight changes', () => {
    const mockSetSecureFlightForAll = jest.fn()
    mockUseIsSecureFlight.mockReturnValue(true)
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      setSecureFlightForAll: mockSetSecureFlightForAll,
      getPassengerData: jest.fn(() => []),
    })
    render(<PassengerFormComposer />)
    expect(mockSetSecureFlightForAll).toHaveBeenCalledWith(true)
  })

  it('renders no passenger forms when passenger list is empty', () => {
    render(<PassengerFormComposer />)
    expect(screen.queryByTestId(/passenger-form-/)).not.toBeInTheDocument()
  })

  it('handles continue button loading state', async () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
    })
    mockAddPassengers.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
    
    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByText('Continue'))
    
    expect(screen.getByTestId('continue-button')).toHaveAttribute('data-loading', 'true')
    
    await waitFor(() => {
      expect(screen.getByTestId('continue-button')).toHaveAttribute('data-loading', 'false')
    })
  })

  it('handles error during passenger submission', async () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
    })
    mockAddPassengers.mockRejectedValue(new Error('API Error'))
    
    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByText('Continue'))
    
    await waitFor(() => {
      expect(screen.getByTestId('continue-button')).toHaveAttribute('data-loading', 'false')
    })
  })

  it('renders different passenger types correctly', () => {
    const childPassenger = createMockPassenger({ id: 'child-1', passengerType: 'CHD' })
    const infantPassenger = createMockPassenger({ id: 'infant-1', passengerType: 'INF' })
    
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger, childPassenger, infantPassenger]),
    })
    mockOrganizePassengersByType.mockReturnValue({
      adults: [mockAdultPassenger],
      children: [childPassenger],
      infants: [infantPassenger],
      youths: [],
      infantsWithSeat: [],
    })
    
    render(<PassengerFormComposer />)
    
    expect(screen.getByTestId('passenger-form-passenger-1')).toBeInTheDocument()
    expect(screen.getByTestId('passenger-form-child-1')).toBeInTheDocument()
    expect(screen.getByTestId('passenger-form-infant-1')).toBeInTheDocument()
  })

  it('handles scroll container ref correctly', () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
    })
    
    render(<PassengerFormComposer />)
    
    const scrollContainer = screen.getByTestId('passenger-form-passenger-1').closest('[class]')
    expect(scrollContainer).toBeInTheDocument()
  })

  it('handles passenger refs correctly', () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
    })
    
    render(<PassengerFormComposer />)
    
    expect(screen.getByTestId('passenger-form-passenger-1')).toBeInTheDocument()
  })

  it('handles secure flight changes correctly', () => {
    const mockSetSecureFlightForAll = jest.fn()
    mockUseIsSecureFlight.mockReturnValue(false)
    
    const { rerender } = render(<PassengerFormComposer />)
    
    mockUseIsSecureFlight.mockReturnValue(true)
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      setSecureFlightForAll: mockSetSecureFlightForAll,
      getPassengerData: jest.fn(() => []),
    })
    
    rerender(<PassengerFormComposer />)
    
    expect(mockSetSecureFlightForAll).toHaveBeenCalledWith(true)
  })

  it('renders with empty passenger data', () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => []),
    })
    
    render(<PassengerFormComposer />)
    
    expect(screen.getByText('Continue')).toBeInTheDocument()
    expect(screen.queryByTestId(/passenger-form-/)).not.toBeInTheDocument()
  })

  it('handles navigation tab state correctly', () => {
    const passenger2 = createMockPassenger({ id: 'passenger-2', typeIndex: 1 })
    mockShouldShowNavigationTabs.mockReturnValue(true)
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger, passenger2]),
    })
    mockOrganizePassengersByType.mockReturnValue({
      adults: [mockAdultPassenger, passenger2],
      children: [],
      infants: [],
      youths: [],
      infantsWithSeat: [],
    })
    
    render(<PassengerFormComposer />)
    
    expect(screen.getByTestId('passenger-form-passenger-1')).toBeInTheDocument()
    expect(screen.getByTestId('passenger-form-passenger-2')).toBeInTheDocument()
  })

  it('disables continue button when passenger composer is disabled', () => {
    mockUsePassengerDisabledFlag.mockReturnValue(true)
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => []),
    })
    render(<PassengerFormComposer />)
    expect(screen.getByTestId('continue-button')).toBeDisabled()
  })

  it('disables continue button when ui is locked', () => {
    mockUseUiLocked.mockReturnValue(true)
    render(<PassengerFormComposer />)
    expect(screen.getByTestId('continue-button')).toBeDisabled()
  })

  it('handles continue success path and updates stores', async () => {
    const passengers = [mockAdultPassenger]
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      passengerAssociations: [],
      getPassengerData: jest.fn(() => passengers),
      syncPassengerApiIds: jest.fn(),
      syncPassengersSnapshot: jest.fn(),
    })
    mockAddPassengers.mockResolvedValue({ passengers: [{ id: 'passenger-1' }] })

    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByTestId('continue-button'))

    await waitFor(() => {
      expect(mockUpdateContactIdsAction).toHaveBeenCalled()
      expect(mockUpdatePassengersAction).toHaveBeenCalled()
      expect(mockUpdateLatestPassengerServiceResponseStatusAction).toHaveBeenCalledWith(true)
      expect(mockUpdateLatestPassengerServiceResponseAction).toHaveBeenCalled()
      expect(mockOldGlobalSetPassengerApiComplete).toHaveBeenCalledWith(true)
      expect(mockOldGlobalSetBookingStep).toHaveBeenCalledWith('seat')
      expect(mockSetPassengerComposerDisabledAction).toHaveBeenCalledWith(false)
    })
  })

  it('handles continue when API response has no passengers payload', async () => {
    const passengers = [mockAdultPassenger]
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      passengerAssociations: [],
      getPassengerData: jest.fn(() => passengers),
      syncPassengerApiIds: jest.fn(),
      syncPassengersSnapshot: jest.fn(),
    })
    mockAddPassengers.mockResolvedValue(undefined)

    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByTestId('continue-button'))

    await waitFor(() => {
      expect(mockUpdatePassengersAction).toHaveBeenCalledWith(passengers)
      expect(mockSetPassengerComposerDisabledAction).toHaveBeenCalledWith(false)
    })
  })

<<<<<<< HEAD
  it('sets passenger warning text when API returns warnings', async () => {
    const passengers = [mockAdultPassenger]
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      passengerAssociations: [],
      getPassengerData: jest.fn(() => passengers),
      syncPassengerApiIds: jest.fn(),
      syncPassengersSnapshot: jest.fn(),
    })
    mockAddPassengers.mockResolvedValue({
      passengers: [{ id: 'passenger-1' }],
      warnings: [{ detail: 'Seat change pending' }],
    })

    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByTestId('continue-button'))

    await waitFor(() => {
      expect(mockNewGlobalSetPassengerWarning).toHaveBeenCalledWith('Seat change pending')
    })
  })

  it('clears passenger warning when API has no warnings', async () => {
    const passengers = [mockAdultPassenger]
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      passengerAssociations: [],
      getPassengerData: jest.fn(() => passengers),
      syncPassengerApiIds: jest.fn(),
      syncPassengersSnapshot: jest.fn(),
    })
    mockAddPassengers.mockResolvedValue({ passengers: [{ id: 'passenger-1' }] })

    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByTestId('continue-button'))

    await waitFor(() => {
      expect(mockNewGlobalSetPassengerWarning).toHaveBeenCalledWith(null)
    })
  })

  it('disables continue when reconciliation failure error is detected', async () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
    })
    mockAddPassengers.mockRejectedValue(new Error('Seat removal failed due to inventory'))

    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByTestId('continue-button'))

    await waitFor(() => {
      expect(screen.getByTestId('toaster')).toBeInTheDocument()
      expect(screen.getByTestId('continue-button')).toBeDisabled()
    })
  })

=======
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
  it('adds travel documents for passengers without one when secure flight is enabled', async () => {
    const addTravelDocumentSpy = jest.fn()
    mockUseIsSecureFlight.mockReturnValue(true)
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      addTravelDocument: addTravelDocumentSpy,
      getPassengerData: jest.fn(() => [
        { ...mockAdultPassenger, travelDocument: [] },
        { ...createMockPassenger({ id: 'p2', typeIndex: 2 }), travelDocument: [] },
      ]),
    })

    render(<PassengerFormComposer />)

    await waitFor(() => {
      expect(addTravelDocumentSpy).toHaveBeenCalledWith('passenger-1')
      expect(addTravelDocumentSpy).toHaveBeenCalledWith('p2')
    })
  })

  it('does not add travel document when passenger already has one', async () => {
    const addTravelDocumentSpy = jest.fn()
    mockUseIsSecureFlight.mockReturnValue(true)
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      addTravelDocument: addTravelDocumentSpy,
      getPassengerData: jest.fn(() => [
        { ...mockAdultPassenger, travelDocument: [{ number: 'A1' }] },
      ]),
    })

    render(<PassengerFormComposer />)

    await waitFor(() => {
      expect(addTravelDocumentSpy).not.toHaveBeenCalled()
    })
  })

  it('does not render passenger form when field config is missing for a passenger type', () => {
<<<<<<< HEAD
    const { dynamicPassengerConfig } = require('../../../../../../../src/modules/prime-booking/components/passengers-details/config/DynamicPassengers.config.impl')
    dynamicPassengerConfig.getFieldConfig.mockImplementation(() => undefined)
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
      clearAllDirty: mockClearAllDirty,
=======
    const { passengerConfig } = require('../../../../../../../src/modules/prime-booking/components/passengers-details/config/DemoPassenger.config.impl')
    passengerConfig.getFieldConfig.mockImplementation(() => undefined)
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
    })

    render(<PassengerFormComposer />)
    expect(screen.queryByTestId('passenger-form-passenger-1')).not.toBeInTheDocument()
  })

  it('shows and hides tooltip on navigation tab hover', () => {
    const passenger2 = createMockPassenger({ id: 'passenger-2', typeIndex: 1 })
    mockShouldShowNavigationTabs.mockReturnValue(true)
    mockUseInView
      .mockImplementationOnce(() => ({ ref: jest.fn(), inView: true, entry: undefined }))
      .mockImplementationOnce(() => ({ ref: jest.fn(), inView: false, entry: undefined }))
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger, passenger2]),
    })
    mockOrganizePassengersByType.mockReturnValue({
      adults: [mockAdultPassenger, passenger2], children: [], infants: [], youths: [], infantsWithSeat: [],
    })

    render(<PassengerFormComposer />)
    const navButton = screen.getAllByRole('button', { name: /navigate to adult 1/i })[0]
    jest.spyOn(navButton, 'getBoundingClientRect').mockReturnValue({ left: 10, width: 50, bottom: 20, top: 0, right: 60, height: 20 } as DOMRect)

    expect(screen.getAllByText('Adult 1')).toHaveLength(2)
    fireEvent.mouseEnter(navButton)
    expect(screen.getAllByText('Adult 1')).toHaveLength(3)

    fireEvent.mouseLeave(navButton)
    expect(screen.getAllByText('Adult 1')).toHaveLength(2)
  })

  it('shows toaster content and closes it after API error', async () => {
    mockUsePassengerReducer.mockReturnValue({
      ...mockReducer,
      getPassengerData: jest.fn(() => [mockAdultPassenger]),
    })
    mockAddPassengers.mockRejectedValue(new Error('API Error'))

    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByTestId('continue-button'))

    await waitFor(() => {
      expect(screen.getByTestId('toaster')).toBeInTheDocument()
      expect(screen.getByText('API Error')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByTestId('toaster-close'))
    await waitFor(() => {
      expect(screen.queryByTestId('toaster')).not.toBeInTheDocument()
    })
  })

<<<<<<< HEAD
  describe('service removal on loyalty change', () => {
=======
  describe('service catalogue staleness on loyalty change', () => {
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
    const renderAndContinue = (passenger: any, snapshotPassengers: any[]) => {
      mockNewGlobalExtraState = { passengers: snapshotPassengers }
      mockUsePassengerReducer.mockReturnValue({
        ...mockReducer,
        passengerAssociations: [],
        getPassengerData: jest.fn(() => [passenger]),
        syncPassengerApiIds: jest.fn(),
        syncPassengersSnapshot: jest.fn(),
      })
      mockAddPassengers.mockResolvedValue({ passengers: [{ id: 'passenger-1' }] })

      render(<PassengerFormComposer />)
      fireEvent.click(screen.getByTestId('continue-button'))
    }

<<<<<<< HEAD
    it('removes the passenger services when loyalty is removed', async () => {
=======
    it('marks the catalogue stale when loyalty is removed', async () => {
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
      const passenger = {
        ...mockAdultPassenger,
        personalDetails: { ...mockAdultPassenger.personalDetails, memberId: '', loyaltyProgram: '' },
      }

      renderAndContinue(passenger, [
        { id: 'passenger-1', personalDetails: { memberId: 'FF123', loyaltyProgram: 'AY' } },
      ])

<<<<<<< HEAD
      await waitFor(() => expect(mockRemoveServicesForPassengers).toHaveBeenCalledWith(['passenger-1']))
    })

    it('removes the passenger services when loyalty is added', async () => {
=======
      await waitFor(() => expect(mockMarkCatalogueStale).toHaveBeenCalledTimes(1))
    })

    it('marks the catalogue stale when loyalty is added', async () => {
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
      const passenger = {
        ...mockAdultPassenger,
        personalDetails: { ...mockAdultPassenger.personalDetails, memberId: 'FF123', loyaltyProgram: 'AY' },
      }

      renderAndContinue(passenger, [
        { id: 'passenger-1', personalDetails: { memberId: '', loyaltyProgram: '' } },
      ])

<<<<<<< HEAD
      await waitFor(() => expect(mockRemoveServicesForPassengers).toHaveBeenCalledWith(['passenger-1']))
    })

    it('does not remove services when loyalty is unchanged', async () => {
=======
      await waitFor(() => expect(mockMarkCatalogueStale).toHaveBeenCalledTimes(1))
    })

    it('does not mark the catalogue stale when loyalty is unchanged', async () => {
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
      const passenger = {
        ...mockAdultPassenger,
        personalDetails: { ...mockAdultPassenger.personalDetails, memberId: 'FF123', loyaltyProgram: 'AY' },
      }

      renderAndContinue(passenger, [
        { id: 'passenger-1', personalDetails: { memberId: 'FF123', loyaltyProgram: 'AY' } },
      ])

      await waitFor(() => expect(mockAddPassengers).toHaveBeenCalled())
<<<<<<< HEAD
      expect(mockRemoveServicesForPassengers).not.toHaveBeenCalled()
    })

    it('removes services before the passenger API runs, even if the API later fails', async () => {
=======
      expect(mockMarkCatalogueStale).not.toHaveBeenCalled()
    })

    it('does not mark the catalogue stale when the passenger API fails', async () => {
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
      const passenger = {
        ...mockAdultPassenger,
        personalDetails: { ...mockAdultPassenger.personalDetails, memberId: '', loyaltyProgram: '' },
      }
      mockNewGlobalExtraState = {
        passengers: [{ id: 'passenger-1', personalDetails: { memberId: 'FF123', loyaltyProgram: 'AY' } }],
      }
      mockUsePassengerReducer.mockReturnValue({
        ...mockReducer,
        passengerAssociations: [],
        getPassengerData: jest.fn(() => [passenger]),
      })
      mockAddPassengers.mockRejectedValue(new Error('API Error'))

      render(<PassengerFormComposer />)
      fireEvent.click(screen.getByTestId('continue-button'))

      await waitFor(() => expect(screen.getByTestId('toaster')).toBeInTheDocument())
<<<<<<< HEAD
      expect(mockRemoveServicesForPassengers).toHaveBeenCalled()
=======
      expect(mockMarkCatalogueStale).not.toHaveBeenCalled()
>>>>>>> 49f9a24d7022c8f72319d9bed1f729ba96a8a806
    })
  })
})
