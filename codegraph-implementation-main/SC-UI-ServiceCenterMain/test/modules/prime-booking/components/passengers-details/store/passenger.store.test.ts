import { act, renderHook } from '@testing-library/react'

const mockSetPassengers = jest.fn()

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(() => ({
      setPassengers: mockSetPassengers,
    })),
  },
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/config/DemoPassenger.config.impl', () => ({
  passengerConfig: { setFieldConfig: jest.fn(), getFieldConfig: jest.fn(() => ({ typeCode: 'ADT', typeName: 'Adult', fieldConfigs: [] })) }
}))
jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/config/Passenger.config.impl', () => ({
  passengerConfig: { setFieldConfig: jest.fn(), getFieldConfig: jest.fn(() => ({ typeCode: 'ADT', typeName: 'Adult', fieldConfigs: [] })) }
}))
jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/store/passenger.config.json', () => ({
  passengerTypes: []
}), { virtual: true })

import {
  usePassengerStore,
  usePassengers,
  useCheckoutId,
  useUpdatePassengers,
  useResetPassenger,
  useLatestPassengerServiceResponseStatus,
  useUpdateLatestPassengerServiceResponseStatus,
  useLatestPassengerServiceResponse,
  useUpdateLatestPassengerServiceResponse,
  usePassengerDisabledFlag,
  useSetPassengerComposerDisabled,
  useClearPassengerInformation,
  useSalesforceAutoFillPassengerId,
  useSetSalesforceAutoFillPassengerId,
  useUpdateContactIds,
  useInitializePassengerConfig,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/store/passenger.store'
import type { OneShotCartPassenger } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/Passengerscommon.model'

const makeApiPassenger = (id: string, type = 'ADT'): OneShotCartPassenger => ({
  passengerId: id,
  passengerTypeCode: type,
})

const makePassenger = (id: string, type = 'ADT') => ({
  id,
  typeIndex: 1,
  passengerType: type,
  personalDetails: {
    title: '', firstName: '', lastName: '', gender: '', dob: undefined,
    memberId: '', loyaltyProgram: '', associationId: '',
    frequentFlyerId: '', frequentFlyerTid: ''
  },
  contact: [],
  address: [],
  travelDocument: [],
  isSecureFlight: false,
  isPrimaryContact: type === 'ADT' ? false : undefined,
  _apiData: { passengerTypeCode: type, oldPassengerId: id },
  errorInformation: { personalDetails: {} as any, contact: [], address: [], travelDocument: [], resetFlag: false },
  isDirty: false,
})

describe('passenger.store', () => {
  beforeEach(() => {
    act(() => {
      usePassengerStore.getState().clearPassengerInformation()
    })
    mockSetPassengers.mockClear()
  })

  describe('initializePassengersFromAPI', () => {
    it('initializes passengers from empty state', () => {
      act(() => {
        usePassengerStore.getState().initializePassengersFromAPI([makeApiPassenger('p1')], 'checkout-1')
      })
      expect(usePassengerStore.getState().passengers).toHaveLength(1)
      expect(usePassengerStore.getState().checkoutId).toBe('checkout-1')
    })

    it('replaces passenger IDs when passengers already exist', () => {
      act(() => {
        usePassengerStore.getState().initializePassengersFromAPI([makeApiPassenger('p1')], 'checkout-1')
      })
      act(() => {
        usePassengerStore.getState().initializePassengersFromAPI([makeApiPassenger('p2')], 'checkout-2')
      })
      expect(usePassengerStore.getState().passengers[0].id).toBe('p2')
      expect(usePassengerStore.getState().checkoutId).toBe('checkout-2')
    })

    it('stores oneShotCartPassengers', () => {
      const api = [makeApiPassenger('p1'), makeApiPassenger('p2', 'CHD')]
      act(() => {
        usePassengerStore.getState().initializePassengersFromAPI(api, 'co-1')
      })
      expect(usePassengerStore.getState().oneShotCartPassengers).toHaveLength(2)
    })

    it('sorts passengers by type order when initializing from empty', () => {
      const api = [makeApiPassenger('i1', 'INF'), makeApiPassenger('a1', 'ADT')]
      act(() => {
        usePassengerStore.getState().initializePassengersFromAPI(api, 'co-1')
      })
      expect(usePassengerStore.getState().passengers[0].passengerType).toBe('ADT')
      expect(usePassengerStore.getState().passengers[1].passengerType).toBe('INF')
    })
  })

  describe('updatePassengers', () => {
    it('replaces the entire passengers array', () => {
      const passengers = [makePassenger('p1'), makePassenger('p2')]
      act(() => {
        usePassengerStore.getState().updatePassengers(passengers)
      })
      expect(usePassengerStore.getState().passengers).toHaveLength(2)
      expect(usePassengerStore.getState().passengers[0].id).toBe('p1')
    })
  })

  describe('resetPassenger', () => {
    it('re-initializes passengers from oneShotCartPassengers', () => {
      act(() => {
        usePassengerStore.getState().initializePassengersFromAPI([makeApiPassenger('p1')], 'co-1')
      })
      act(() => {
        usePassengerStore.getState().updatePassengers([makePassenger('modified')])
      })
      act(() => {
        usePassengerStore.getState().resetPassenger()
      })
      expect(usePassengerStore.getState().passengers[0].id).toBe('p1')
    })

    it('sets isPassengerComposerDisabled to false on reset', () => {
      act(() => {
        usePassengerStore.getState().setPassengerComposerDisabled(true)
        usePassengerStore.getState().resetPassenger()
      })
      expect(usePassengerStore.getState().isPassengerComposerDisabled).toBe(false)
    })
  })

  describe('clearPassengerInformation', () => {
    it('clears all passenger data', () => {
      act(() => {
        usePassengerStore.getState().initializePassengersFromAPI([makeApiPassenger('p1')], 'co-1')
        usePassengerStore.getState().clearPassengerInformation()
      })
      expect(usePassengerStore.getState().passengers).toHaveLength(0)
      expect(usePassengerStore.getState().checkoutId).toBe('')
      expect(usePassengerStore.getState().oneShotCartPassengers).toHaveLength(0)
      expect(usePassengerStore.getState().isPassengerComposerDisabled).toBe(false)
    })
  })

  describe('replacingPassengerIds', () => {
    it('replaces old ids, updates checkoutId, filters null passengers, and syncs global store', () => {
      act(() => {
        usePassengerStore.getState().updatePassengers([makePassenger('old-1', 'ADT') as any])
      })

      const apiPassengers = [
        { oldPassengerId: 'old-1', passengerId: 'new-1', passengerTypeCode: 'ADT', contacts: [] },
        null,
      ] as any

      act(() => {
        usePassengerStore.getState().replacingPassengerIds(apiPassengers, 'checkout-updated')
      })

      expect(usePassengerStore.getState().passengers[0].id).toBe('new-1')
      expect(usePassengerStore.getState().checkoutId).toBe('checkout-updated')
      expect(usePassengerStore.getState().oneShotCartPassengers).toHaveLength(1)
      expect(mockSetPassengers).toHaveBeenCalled()
    })

    it('updates infant association id when associated adult receives a new id', () => {
      const infant = {
        ...makePassenger('inf-old', 'INF'),
        personalDetails: {
          ...makePassenger('inf-old', 'INF').personalDetails,
          associationId: 'adt-old',
        },
      }

      act(() => {
        usePassengerStore.getState().updatePassengers([infant as any])
      })

      act(() => {
        usePassengerStore.getState().replacingPassengerIds([
          { oldPassengerId: 'inf-old', passengerId: 'inf-new', passengerTypeCode: 'INF', contacts: [] },
          { oldPassengerId: 'adt-old', passengerId: 'adt-new', passengerTypeCode: 'ADT', contacts: [] },
        ] as any, 'checkout-inf')
      })

      expect(usePassengerStore.getState().passengers[0].id).toBe('inf-new')
      expect(usePassengerStore.getState().passengers[0].personalDetails.associationId).toBe('adt-new')
    })
  })

  describe('updateContactIds', () => {
    it('updates contact ids and frequent flyer ids by tid match', () => {
      const localPassenger = {
        ...makePassenger('p1', 'ADT'),
        contact: [
          {
            contactCategory: [],
            purpose: [],
            contactType: 'MOBILE',
            mobileNumber: { tid: 'm1', mobileNumber: '999', id: '' },
            countryCode: 'US',
            email: { tid: 'e1', email: 'john@test.com', id: '' },
          },
        ],
      }

      const formPassenger = {
        ...localPassenger,
        personalDetails: {
          ...localPassenger.personalDetails,
          loyaltyProgram: 'AA',
          memberId: '12345',
          frequentFlyerTid: 'ff-tid-1',
        },
      }

      const apiPassengers = [
        {
          id: 'p1',
          contactDetails: {
            mobile: [{ tid: 'm1', id: 'mobile-id-1' }],
            email: [{ tid: 'e1', id: 'email-id-1' }],
          },
          frequentFlyer: [
            { tid: 'ff-tid-1', id: 'ff-id-1', companyCode: 'AA', cardNumber: '12345' },
          ],
        },
      ] as any

      act(() => {
        usePassengerStore.getState().updatePassengers([localPassenger as any])
        usePassengerStore.getState().updateContactIds([formPassenger as any], apiPassengers)
      })

      const updated = usePassengerStore.getState().passengers[0]
      expect(updated.contact?.[0]?.mobileNumber?.id).toBe('mobile-id-1')
      expect(updated.contact?.[0]?.email?.id).toBe('email-id-1')
      expect(updated.personalDetails.frequentFlyerId).toBe('ff-id-1')
      expect(updated.personalDetails.frequentFlyerTid).toBe('ff-tid-1')
    })

    it('clears frequent flyer ids when API returns empty frequentFlyer array', () => {
      const localPassenger = {
        ...makePassenger('p1', 'ADT'),
        personalDetails: {
          ...makePassenger('p1', 'ADT').personalDetails,
          frequentFlyerId: 'old-ff-id',
          frequentFlyerTid: 'old-ff-tid',
        },
      }

      const formPassenger = {
        ...localPassenger,
        personalDetails: {
          ...localPassenger.personalDetails,
          loyaltyProgram: 'AA',
          memberId: '12345',
        },
      }

      const apiPassengers = [
        {
          id: 'p1',
          contactDetails: { mobile: [], email: [] },
          frequentFlyer: [],
        },
      ] as any

      act(() => {
        usePassengerStore.getState().updatePassengers([localPassenger as any])
        usePassengerStore.getState().updateContactIds([formPassenger as any], apiPassengers)
      })

      const updated = usePassengerStore.getState().passengers[0]
      expect(updated.personalDetails.frequentFlyerId).toBe('')
      expect(updated.personalDetails.frequentFlyerTid).toBe('')
    })

    it('matches frequent flyer by company code and card number when tid is absent', () => {
      const localPassenger = {
        ...makePassenger('p1', 'ADT'),
        personalDetails: {
          ...makePassenger('p1', 'ADT').personalDetails,
          frequentFlyerId: '',
          frequentFlyerTid: '',
        },
      }

      const formPassenger = {
        ...localPassenger,
        personalDetails: {
          ...localPassenger.personalDetails,
          loyaltyProgram: 'BA',
          memberId: '9999',
        },
      }

      const apiPassengers = [{
        id: 'p1',
        contactDetails: { mobile: [], email: [] },
        frequentFlyer: [
          { id: 'ff-id-2', tid: 'ff-tid-2', companyCode: 'BA', cardNumber: '9999' },
        ],
      }] as any

      act(() => {
        usePassengerStore.getState().updatePassengers([localPassenger as any])
        usePassengerStore.getState().updateContactIds([formPassenger as any], apiPassengers)
      })

      const updated = usePassengerStore.getState().passengers[0]
      expect(updated.personalDetails.frequentFlyerId).toBe('ff-id-2')
      expect(updated.personalDetails.frequentFlyerTid).toBe('ff-tid-2')
    })

    it('falls back to the single frequent flyer record when there is only one', () => {
      const localPassenger = makePassenger('p1', 'ADT')
      const formPassenger = {
        ...localPassenger,
        personalDetails: {
          ...localPassenger.personalDetails,
          loyaltyProgram: 'LH',
          memberId: '123',
        },
      }

      const apiPassengers = [{
        id: 'p1',
        contactDetails: { mobile: [], email: [] },
        frequentFlyer: [
          { id: 'ff-id-3', tid: 'ff-tid-3', companyCode: 'OTHER', cardNumber: 'OTHER' },
        ],
      }] as any

      act(() => {
        usePassengerStore.getState().updatePassengers([localPassenger as any])
        usePassengerStore.getState().updateContactIds([formPassenger as any], apiPassengers)
      })

      const updated = usePassengerStore.getState().passengers[0]
      expect(updated.personalDetails.frequentFlyerId).toBe('ff-id-3')
      expect(updated.personalDetails.frequentFlyerTid).toBe('ff-tid-3')
    })

    it('leaves passenger unchanged when no matching api passenger exists', () => {
      const localPassenger = makePassenger('p1', 'ADT')

      act(() => {
        usePassengerStore.getState().updatePassengers([localPassenger as any])
        usePassengerStore.getState().updateContactIds([localPassenger as any], [{ id: 'other' }] as any)
      })

      expect(usePassengerStore.getState().passengers[0].id).toBe('p1')
    })
  })

  describe('getPassengers', () => {
    it('returns current passengers array', () => {
      act(() => {
        usePassengerStore.getState().updatePassengers([makePassenger('p1')])
      })
      expect(usePassengerStore.getState().getPassengers()).toHaveLength(1)
    })
  })

  describe('updateLatestPassengerServiceResponseStatus', () => {
    it('updates the status flag', () => {
      act(() => {
        usePassengerStore.getState().updateLatestPassengerServiceResponseStatus(true)
      })
      expect(usePassengerStore.getState().latestPassengerServiceResponseStatus).toBe(true)
    })
  })

  describe('updateLatestPassengerServiceResponse', () => {
    it('stores the response', () => {
      const response = { passengers: [] } as any
      act(() => {
        usePassengerStore.getState().updateLatestPassengerServiceResponse(response)
      })
      expect(usePassengerStore.getState().latestPassengerServiceResponse).toEqual(response)
    })
  })

  describe('setPassengerComposerDisabled', () => {
    it('sets disabled flag to true', () => {
      act(() => {
        usePassengerStore.getState().setPassengerComposerDisabled(true)
      })
      expect(usePassengerStore.getState().isPassengerComposerDisabled).toBe(true)
    })

    it('sets disabled flag to false', () => {
      act(() => {
        usePassengerStore.getState().setPassengerComposerDisabled(true)
        usePassengerStore.getState().setPassengerComposerDisabled(false)
      })
      expect(usePassengerStore.getState().isPassengerComposerDisabled).toBe(false)
    })
  })

  describe('selector hooks', () => {
    it('usePassengers returns passengers array', () => {
      act(() => {
        usePassengerStore.getState().updatePassengers([makePassenger('p1') as any])
      })
      const { result } = renderHook(() => usePassengers())
      expect(result.current).toHaveLength(1)
    })

    it('useCheckoutId returns checkoutId', () => {
      act(() => {
        usePassengerStore.getState().initializePassengersFromAPI([makeApiPassenger('p1')], 'checkout-hook')
      })
      const { result } = renderHook(() => useCheckoutId())
      expect(result.current).toBe('checkout-hook')
    })

    it('useUpdatePassengers returns updatePassengers function', () => {
      const { result } = renderHook(() => useUpdatePassengers())
      expect(typeof result.current).toBe('function')
    })

    it('useResetPassenger returns resetPassenger function', () => {
      const { result } = renderHook(() => useResetPassenger())
      expect(typeof result.current).toBe('function')
    })

    it('useLatestPassengerServiceResponseStatus returns status', () => {
      act(() => {
        usePassengerStore.getState().updateLatestPassengerServiceResponseStatus(true)
      })
      const { result } = renderHook(() => useLatestPassengerServiceResponseStatus())
      expect(result.current).toBe(true)
    })

    it('useUpdateLatestPassengerServiceResponseStatus returns updater', () => {
      const { result } = renderHook(() => useUpdateLatestPassengerServiceResponseStatus())
      expect(typeof result.current).toBe('function')
    })

    it('useLatestPassengerServiceResponse returns response', () => {
      const response = { passengers: [{ id: 'p1' }] } as any
      act(() => {
        usePassengerStore.getState().updateLatestPassengerServiceResponse(response)
      })
      const { result } = renderHook(() => useLatestPassengerServiceResponse())
      expect(result.current).toEqual(response)
    })

    it('useUpdateLatestPassengerServiceResponse returns updater', () => {
      const { result } = renderHook(() => useUpdateLatestPassengerServiceResponse())
      expect(typeof result.current).toBe('function')
    })

    it('usePassengerDisabledFlag returns disabled flag', () => {
      act(() => {
        usePassengerStore.getState().setPassengerComposerDisabled(true)
      })
      const { result } = renderHook(() => usePassengerDisabledFlag())
      expect(result.current).toBe(true)
    })

    it('useSetPassengerComposerDisabled returns setter', () => {
      const { result } = renderHook(() => useSetPassengerComposerDisabled())
      expect(typeof result.current).toBe('function')
    })

    it('useClearPassengerInformation returns clearer', () => {
      const { result } = renderHook(() => useClearPassengerInformation())
      expect(typeof result.current).toBe('function')
    })

    it('useSalesforceAutoFillPassengerId returns selector function', () => {
      act(() => {
        usePassengerStore.getState().setSalesforceAutoFillPassengerId('pax-hook')
      })
      const { result } = renderHook(() => useSalesforceAutoFillPassengerId())
      expect(result.current).toBe('pax-hook')
    })

    it('useSetSalesforceAutoFillPassengerId returns setter function', () => {
      const { result } = renderHook(() => useSetSalesforceAutoFillPassengerId())
      expect(typeof result.current).toBe('function')
    })

    it('useUpdateContactIds returns updater function', () => {
      const { result } = renderHook(() => useUpdateContactIds())
      expect(typeof result.current).toBe('function')
    })

    it('useInitializePassengerConfig returns initializer function', () => {
      const { result } = renderHook(() => useInitializePassengerConfig())
      expect(typeof result.current).toBe('function')
    })
  })

  describe('setSalesforceAutoFillPassengerId', () => {
    it('sets salesforce auto fill passenger id', () => {
      act(() => {
        usePassengerStore.getState().setSalesforceAutoFillPassengerId('pax-1')
      })
      expect(usePassengerStore.getState().salesforceAutoFillPassengerId).toBe('pax-1')
    })

    it('clears salesforce auto fill passenger id', () => {
      act(() => {
        usePassengerStore.getState().setSalesforceAutoFillPassengerId('pax-1')
        usePassengerStore.getState().setSalesforceAutoFillPassengerId(null)
      })
      expect(usePassengerStore.getState().salesforceAutoFillPassengerId).toBeNull()
    })
  })
})

describe('initializePassengerConfig', () => {
  it('calls passengerConfig.setFieldConfig with passenger types', () => {
    const { passengerConfig } = require('../../../../../../src/modules/prime-booking/components/passengers-details/config/DemoPassenger.config.impl')
    const setFieldConfigSpy = jest.spyOn(passengerConfig, 'setFieldConfig').mockImplementation(() => {})
    act(() => {
      usePassengerStore.getState().initializePassengerConfig([{ passengerTypeCode: 'ADT', quantity: 1 } as any])
    })
    expect(setFieldConfigSpy).toHaveBeenCalled()
    setFieldConfigSpy.mockRestore()
  })
})
