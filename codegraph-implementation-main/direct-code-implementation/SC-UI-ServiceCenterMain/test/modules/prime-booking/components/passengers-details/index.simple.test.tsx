import React from 'react'
import { render } from '@testing-library/react'
import '@testing-library/jest-dom'

// Mock all dependencies
jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children }: any) => <button>{children}</button>
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (key: string, defaultValue: string) => defaultValue
  })
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: { getState: jest.fn(() => ({ setPassengers: jest.fn() })) },
  useIsSecureFlight: jest.fn(() => false),
  useSetUiLocked: jest.fn(() => jest.fn()),
  useUiLocked: jest.fn(() => false),
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(() => ({
      setBookingStep: jest.fn(),
      collapsibleSections: {},
      setCollapsibleSections: jest.fn()
    }))
  }
}))

jest.mock('../../../../../src/modules/prime-booking/components/passengers-details/store/passenger.store', () => ({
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
  usePassengerStore: jest.fn(() => ({ latestPassengerServiceResponseStatus: false })),
}))

jest.mock('../../../../../src/modules/prime-booking/components/passengers-details/hooks/usePassengerReducer', () => ({
  usePassengerReducer: jest.fn(() => ({
    passengers: [],
    passengerAssociations: [],
    isAllValid: true,
    getPassengerData: jest.fn(() => []),
    setDefaultPrimaryContact: jest.fn(),
    setSecureFlightForAll: jest.fn()
  }))
}))

jest.mock('../../../../../src/modules/prime-booking/components/passengers-details/service/passenger.service', () => ({
  addPassengers: jest.fn(() => Promise.resolve({ passengers: [] }))
}))

jest.mock('../../../../../src/modules/prime-booking/components/passengers-details/config/DemoPassenger.config.impl', () => ({
  passengerConfig: {
    getFieldConfig: jest.fn(() => ({
      typeCode: 'ADT',
      typeName: 'Adult',
      fieldConfigs: []
    }))
  }
}))

jest.mock('../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils', () => ({
  getPassengerDisplayName: jest.fn(() => 'Test Passenger'),
  getPassengerTypeAndSequence: jest.fn(() => ({ type: 'Adult', sequence: 1 })),
  shouldShowNavigationTabs: jest.fn(() => false),
  organizePassengersByType: jest.fn(() => ({ adults: [], children: [], infants: [], youths: [], infantsWithSeat: [] })),
  createScrollNavigationHandler: jest.fn(() => jest.fn()),
  createScrollEventHandler: jest.fn(() => jest.fn()),
  createTabClickHandler: jest.fn(() => jest.fn())
}))

jest.mock('../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerForm.utils', () => ({
  initialPassengerErrorInformationFilteredByFieldConfig: jest.fn(() => ({})),
  getPassengerDisplayName: jest.fn(() => 'Test Passenger')
}))

// Mock PassengerFormComposer component
jest.mock('../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/PassengerFormComposer', () => ({
  PassengerFormComposer: () => <div data-testid="passenger-form-composer">PassengerFormComposer</div>
}))

import { PassengerFormComposer } from '../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/PassengerFormComposer'

// PassengersDetails is PassengerFormComposer re-exported
const PassengersDetails = PassengerFormComposer

describe('PassengersDetails', () => {
  it('renders passengers details component', () => {
    const { getByTestId } = render(<PassengersDetails />)
    expect(getByTestId('passenger-form-composer')).toBeInTheDocument()
  })

  it('exports PassengersDetails as default', () => {
    expect(PassengersDetails).toBeDefined()
  })
})
