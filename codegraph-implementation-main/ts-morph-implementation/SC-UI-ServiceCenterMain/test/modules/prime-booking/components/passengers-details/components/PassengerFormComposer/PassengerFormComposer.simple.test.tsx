import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'

// Mock all dependencies
jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, testId, disabled }: any) => (
    <button onClick={onClick} data-testid={testId} disabled={disabled}>{children}</button>
  ),
  Toaster: () => null
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#f00' } },
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (key: string, defaultValue: string) => defaultValue
  })
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: Object.assign(
    jest.fn((selector?: (state: any) => any) => {
      const state = { setPassengers: jest.fn(), setSalesforceData: jest.fn() }
      return typeof selector === 'function' ? selector(state) : state
    }),
    { getState: jest.fn(() => ({ setPassengers: jest.fn(), setSalesforceData: jest.fn() })) }
  ),
  useIsSecureFlight: jest.fn(() => false),
  useSetUiLocked: jest.fn(() => jest.fn()),
  useUiLocked: jest.fn(() => false),
  useSalesforceData: jest.fn(() => null),
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(() => ({
      setPassengerApiComplete: jest.fn(),
      setBookingStep: jest.fn(),
      collapsibleSections: {},
      setCollapsibleSections: jest.fn()
    }))
  }
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/store/passenger.store', () => ({
  usePassengers: jest.fn(() => []),
  useCheckoutId: jest.fn(() => 'test-checkout'),
  useUpdatePassengers: jest.fn(() => jest.fn()),
  useUpdateLatestPassengerServiceResponse: jest.fn(() => jest.fn()),
  useUpdateLatestPassengerServiceResponseStatus: jest.fn(() => jest.fn()),
  usePassengerDisabledFlag: jest.fn(() => false),
  useSetPassengerComposerDisabled: jest.fn(() => jest.fn()),
  useSalesforceAutoFillPassengerId: jest.fn(() => null),
  useSetSalesforceAutoFillPassengerId: jest.fn(() => jest.fn()),
  useUpdateContactIds: jest.fn(() => jest.fn()),
  usePassengerStore: Object.assign(
    jest.fn(() => ({ latestPassengerServiceResponseStatus: false })),
    { getState: jest.fn(() => ({ passengers: [] })) }
  ),
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/hooks/usePassengerReducer', () => ({
  usePassengerReducer: jest.fn(() => ({
    passengers: [],
    passengerAssociations: [],
    isAllValid: true,
    getPassengerData: jest.fn(() => []),
    setDefaultPrimaryContact: jest.fn(),
    setSecureFlightForAll: jest.fn(),
    clearAllDirty: jest.fn(),
    syncPassengerApiIds: jest.fn(),
    syncPassengersSnapshot: jest.fn(),
  }))
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/service/passenger.service', () => ({
  addPassengers: jest.fn(() => Promise.resolve({ passengers: [] }))
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/config/DynamicPassengers.config.impl', () => ({
  dynamicPassengerConfig: {
    getFieldConfig: jest.fn(() => ({
      typeCode: 'ADT',
      typeName: 'Adult',
      fieldConfigs: []
    }))
  }
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils', () => ({
  getPassengerDisplayName: jest.fn(() => 'Test Passenger'),
  getPassengerShortDisplayName: jest.fn(() => 'Test P...'),
  getPassengerTypeAndSequence: jest.fn(() => ({ type: 'Adult', sequence: 1 })),
  shouldShowNavigationTabs: jest.fn(() => false),
  organizePassengersByType: jest.fn(() => ({ adults: [], children: [], infants: [], youths: [], infantsWithSeat: [] })),
  createScrollNavigationHandler: jest.fn(() => jest.fn()),
  createScrollEventHandler: jest.fn(() => jest.fn()),
  createTabClickHandler: jest.fn(() => jest.fn())
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerForm.utils', () => ({
  initialPassengerErrorInformationFilteredByFieldConfig: jest.fn(() => ({})),
  getPassengerDisplayName: jest.fn(() => 'Test Passenger')
}))

// Mock child components
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerForm/PassengerForm', () => ({
  PassengerForm: ({ passengerId }: any) => (
    <div data-testid={`passenger-form-${passengerId}`}>PassengerForm {passengerId}</div>
  )
}))

// Mock CSS
jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/PassengerFormComposer.css', () => ({
  scrollableWrapper: 'scrollable-wrapper',
  responsiveScrollableWrapper: 'responsive-scrollable-wrapper',
  scrollableContent: 'scrollable-content',
  responsiveScrollableContent: 'responsive-scrollable-content',
  passengerFormsContainer: 'passenger-forms-container',
  stickyBottomContainer: 'sticky-bottom-container',
  responsiveStickyBottom: 'responsive-sticky-bottom',
  disabledWrapper: 'disabled-wrapper'
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/NavigationTab.css', () => ({
  navigationContainer: 'navigation-container',
  responsiveNavigationContainer: 'responsive-navigation-container',
  navigationTabs: 'navigation-tabs',
  responsiveNavigationTabs: 'responsive-navigation-tabs',
  navigationTab: 'navigation-tab',
  responsiveNavigationTab: 'responsive-navigation-tab',
  activeTab: 'active-tab'
}))

jest.mock('../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/ContinueButtonStyles.css', () => ({
  continueButtonContainer: 'continue-button-container'
}))

jest.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: jest.fn(), inView: false, entry: undefined })
}))

jest.mock('@/common/components/CustomerInfo/useSalesforceCustomer', () => ({
  useSalesforceCustomer: jest.fn(() => null),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: Object.assign(jest.fn(() => ({ markCatalogueStale: jest.fn() })), {
    getState: jest.fn(() => ({ markCatalogueStale: jest.fn() })),
  }),
}))

import { PassengerFormComposer } from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/PassengerFormComposer'
import { usePassengerReducer } from '../../../../../../../src/modules/prime-booking/components/passengers-details/hooks/usePassengerReducer'
import { addPassengers } from '../../../../../../../src/modules/prime-booking/components/passengers-details/service/passenger.service'

const mockUsePassengerReducer = usePassengerReducer as jest.Mock
const mockAddPassengers = addPassengers as jest.Mock

describe('PassengerFormComposer', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUsePassengerReducer.mockReturnValue({
      passengers: [],
      passengerAssociations: [],
      isAllValid: true,
      getPassengerData: jest.fn(() => []),
      setDefaultPrimaryContact: jest.fn(),
      setSecureFlightForAll: jest.fn(),
      clearAllDirty: jest.fn(),
      syncPassengerApiIds: jest.fn(),
      syncPassengersSnapshot: jest.fn(),
    })
  })

  it('renders continue button', () => {
    render(<PassengerFormComposer />)
    expect(screen.getByText('Continue')).toBeInTheDocument()
  })

  it('continue button is enabled when forms are valid', () => {
    render(<PassengerFormComposer />)
    expect(screen.getByText('Continue')).not.toBeDisabled()
  })

  it('continue button is disabled when forms are invalid', () => {
    mockUsePassengerReducer.mockReturnValue({
      passengers: [],
      passengerAssociations: [],
      isAllValid: false,
      getPassengerData: jest.fn(() => []),
      setDefaultPrimaryContact: jest.fn(),
      setSecureFlightForAll: jest.fn(),
      clearAllDirty: jest.fn(),
      syncPassengerApiIds: jest.fn(),
      syncPassengersSnapshot: jest.fn(),
    })
    
    render(<PassengerFormComposer />)
    expect(screen.getByText('Continue')).toBeDisabled()
  })

  it('handles continue button click', async () => {
    const mockSetDefaultPrimaryContact = jest.fn()
    mockUsePassengerReducer.mockReturnValue({
      passengers: [],
      passengerAssociations: [],
      isAllValid: true,
      getPassengerData: jest.fn(() => []),
      setDefaultPrimaryContact: mockSetDefaultPrimaryContact,
      setSecureFlightForAll: jest.fn()
    })
    
    render(<PassengerFormComposer />)
    fireEvent.click(screen.getByText('Continue'))
    
    expect(mockSetDefaultPrimaryContact).not.toHaveBeenCalled()
    expect(mockAddPassengers).toHaveBeenCalled()
  })

  it('renders passenger forms when passengers exist', () => {
    const mockPassenger = { id: 'test-passenger', passengerType: 'ADT' }
    mockUsePassengerReducer.mockReturnValue({
      passengers: [mockPassenger],
      passengerAssociations: [],
      isAllValid: true,
      getPassengerData: jest.fn(() => [mockPassenger]),
      setDefaultPrimaryContact: jest.fn(),
      setSecureFlightForAll: jest.fn()
    })
    
    render(<PassengerFormComposer />)
    expect(screen.getByTestId('passenger-form-test-passenger')).toBeInTheDocument()
  })

  it('renders empty state when no passengers', () => {
    render(<PassengerFormComposer />)
    expect(screen.queryByTestId(/passenger-form-/)).not.toBeInTheDocument()
  })
})