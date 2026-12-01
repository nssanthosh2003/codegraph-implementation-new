let selectedServicesMock: any = {}
let servicesMock: any[] = []
let throwFromStoreMock = false

const getExactServicesForCombinationMock = jest.fn(() => ({ services: servicesMock }))

jest.mock('@/modules/prime-booking/components/services/store/servicesStore', () => ({
  useServicesStore: {
    getState: () => {
      if (throwFromStoreMock) {
        throw new Error('store error')
      }

      return {
        selectedServices: selectedServicesMock,
        boundLevelServices: {},
        flightLevelServices: {},
      }
    },
  },
  getExactServicesForCombination: (...args: any[]) => getExactServicesForCombinationMock(...args),
}))

import {
  validateOncePerPassengerPerFlight,
  validateServiceCapping,
  validateUnitCapping,
  validateServiceSelection,
} from '@/modules/prime-booking/components/services/utils/serviceValidationUtils'

describe('serviceValidationUtils', () => {
  beforeEach(() => {
    selectedServicesMock = {}
    servicesMock = []
    throwFromStoreMock = false
    getExactServicesForCombinationMock.mockClear()
  })

  describe('validateOncePerPassengerPerFlight', () => {
    it('returns available when target service does not have oncePerPassengerPerFlight flag', () => {
      servicesMock = [{ id: 'svc-1', oncePerPassengerPerFlight: false }]

      const result = validateOncePerPassengerPerFlight('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('disables when same service is already selected for same passenger and same flight', () => {
      servicesMock = [{ id: 'svc-1', oncePerPassengerPerFlight: true }]
      selectedServicesMock = {
        P1: {
          F1: [{ serviceId: 'svc-1', quantity: 1, status: 'keep' }],
        },
      }

      const result = validateOncePerPassengerPerFlight('svc-1', 'P1', 'F1', 'wifi')

      expect(result.shouldDisable).toBe(true)
      expect(result.reason).toContain('already selected')
    })

    it('does not disable when only deleted records exist', () => {
      servicesMock = [{ id: 'svc-1', oncePerPassengerPerFlight: true }]
      selectedServicesMock = {
        P1: {
          F1: [{ serviceId: 'svc-1', quantity: 1, status: 'delete' }],
        },
      }

      const result = validateOncePerPassengerPerFlight('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('does not disable for different flight', () => {
      servicesMock = [{ id: 'svc-1', oncePerPassengerPerFlight: true }]
      selectedServicesMock = {
        P1: {
          F2: [{ serviceId: 'svc-1', quantity: 1, status: 'keep' }],
        },
      }

      const result = validateOncePerPassengerPerFlight('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('returns safe fallback on store error', () => {
      throwFromStoreMock = true

      const result = validateOncePerPassengerPerFlight('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('handles non-array flight services without disabling', () => {
      servicesMock = [{ id: 'svc-1', oncePerPassengerPerFlight: true }]
      selectedServicesMock = {
        P1: {
          F1: { malformed: true },
        },
      }

      const result = validateOncePerPassengerPerFlight('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })
  })

  describe('validateServiceCapping', () => {
    it('returns available when service is not found', () => {
      servicesMock = [{ id: 'svc-2', serviceCategory: 'MEAL', serviceCapping: 1 }]

      const result = validateServiceCapping('svc-1', 'P1', 'F1', 'meal')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('returns available when category capping is zero', () => {
      servicesMock = [{ id: 'svc-1', serviceCategory: 'MEAL', serviceCapping: 0 }]

      const result = validateServiceCapping('svc-1', 'P1', 'F1', 'meal')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('disables when selected quantity in category reaches capping', () => {
      servicesMock = [
        { id: 'svc-1', serviceCategory: 'MEAL', serviceCapping: 2 },
        { id: 'svc-2', serviceCategory: 'MEAL', serviceCapping: 2 },
      ]
      selectedServicesMock = {
        P1: {
          F1: [
            { serviceId: 'svc-2', quantity: 2, status: 'keep' },
          ],
        },
      }

      const result = validateServiceCapping('svc-1', 'P1', 'F1', 'meal')

      expect(result.shouldDisable).toBe(true)
      expect(result.reason).toContain('limit reached')
    })

    it('does not disable when deleted selections are excluded from count', () => {
      servicesMock = [
        { id: 'svc-1', serviceCategory: 'MEAL', serviceCapping: 2 },
        { id: 'svc-2', serviceCategory: 'MEAL', serviceCapping: 2 },
      ]
      selectedServicesMock = {
        P1: {
          F1: [
            { serviceId: 'svc-2', quantity: 2, status: 'delete' },
          ],
        },
      }

      const result = validateServiceCapping('svc-1', 'P1', 'F1', 'meal')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('returns safe fallback on error', () => {
      throwFromStoreMock = true

      const result = validateServiceCapping('svc-1', 'P1', 'F1', 'meal')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('returns available when passenger has no entry for flight', () => {
      servicesMock = [{ id: 'svc-1', serviceCategory: 'MEAL', serviceCapping: 1 }]
      selectedServicesMock = {
        P1: {
          F2: [{ serviceId: 'svc-1', quantity: 1, status: 'keep' }],
        },
      }

      const result = validateServiceCapping('svc-1', 'P1', 'F1', 'meal')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('ignores zero-quantity and non-matching category selections', () => {
      servicesMock = [
        { id: 'svc-1', serviceCategory: 'MEAL', serviceCapping: 2 },
        { id: 'svc-2', serviceCategory: 'BAGGAGE', serviceCapping: 2 },
      ]
      selectedServicesMock = {
        P1: {
          F1: [
            { serviceId: 'svc-1', quantity: 0, status: 'keep' },
            { serviceId: 'svc-2', quantity: 1, status: 'keep' },
          ],
        },
      }

      const result = validateServiceCapping('svc-1', 'P1', 'F1', 'meal')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('handles non-array flight services safely', () => {
      servicesMock = [{ id: 'svc-1', serviceCategory: 'MEAL', serviceCapping: 1 }]
      selectedServicesMock = {
        P1: {
          F1: { invalid: true },
        },
      }

      const result = validateServiceCapping('svc-1', 'P1', 'F1', 'meal')

      expect(result).toEqual({ shouldDisable: false })
    })
  })

  describe('validateUnitCapping', () => {
    it('returns available when target service is not found', () => {
      servicesMock = [{ id: 'svc-2', unitType: 'wifi', unitCapping: 1 }]

      const result = validateUnitCapping('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('returns available when unit capping is zero', () => {
      servicesMock = [{ id: 'svc-1', unitType: 'wifi', unitCapping: 0 }]

      const result = validateUnitCapping('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('disables when unit quantity reaches cap', () => {
      servicesMock = [
        { id: 'svc-1', unitType: 'wifi', unitCapping: 1 },
        { id: 'svc-2', unitType: 'wifi', unitCapping: 1 },
      ]
      selectedServicesMock = {
        P1: {
          F1: [{ serviceId: 'svc-2', quantity: 1, status: 'keep' }],
        },
      }

      const result = validateUnitCapping('svc-1', 'P1', 'F1', 'wifi')

      expect(result.shouldDisable).toBe(true)
      expect(result.reason).toContain('limit reached')
    })

    it('does not disable when only deleted unit selections exist', () => {
      servicesMock = [
        { id: 'svc-1', unitType: 'wifi', unitCapping: 1 },
        { id: 'svc-2', unitType: 'wifi', unitCapping: 1 },
      ]
      selectedServicesMock = {
        P1: {
          F1: [{ serviceId: 'svc-2', quantity: 1, status: 'delete' }],
        },
      }

      const result = validateUnitCapping('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('returns safe fallback on error', () => {
      throwFromStoreMock = true

      const result = validateUnitCapping('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('returns available when passenger has no unit entry for flight', () => {
      servicesMock = [{ id: 'svc-1', unitType: 'wifi', unitCapping: 1 }]
      selectedServicesMock = {
        P1: {
          F2: [{ serviceId: 'svc-1', quantity: 1, status: 'keep' }],
        },
      }

      const result = validateUnitCapping('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('ignores zero-quantity and non-matching unitType selections', () => {
      servicesMock = [
        { id: 'svc-1', unitType: 'wifi', unitCapping: 2 },
        { id: 'svc-2', unitType: 'meal', unitCapping: 2 },
      ]
      selectedServicesMock = {
        P1: {
          F1: [
            { serviceId: 'svc-1', quantity: 0, status: 'keep' },
            { serviceId: 'svc-2', quantity: 1, status: 'keep' },
          ],
        },
      }

      const result = validateUnitCapping('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })

    it('handles non-array unit flight services safely', () => {
      servicesMock = [{ id: 'svc-1', unitType: 'wifi', unitCapping: 1 }]
      selectedServicesMock = {
        P1: {
          F1: { invalid: true },
        },
      }

      const result = validateUnitCapping('svc-1', 'P1', 'F1', 'wifi')

      expect(result).toEqual({ shouldDisable: false })
    })
  })

  describe('validateServiceSelection', () => {
    it('returns combined disable when any rule disables', () => {
      servicesMock = [
        {
          id: 'svc-1',
          oncePerPassengerPerFlight: true,
          serviceCategory: 'MEAL',
          serviceCapping: 5,
          unitType: 'wifi',
          unitCapping: 5,
        },
      ]
      selectedServicesMock = {
        P1: {
          F1: [{ serviceId: 'svc-1', quantity: 1, status: 'keep' }],
        },
      }

      const result = validateServiceSelection('svc-1', 'P1', 'F1', 'wifi')

      expect(result.shouldDisable).toBe(true)
      expect(result.oncePerPassenger.shouldDisable).toBe(true)
    })

    it('returns combined available when all rules pass', () => {
      servicesMock = [
        {
          id: 'svc-1',
          oncePerPassengerPerFlight: true,
          serviceCategory: 'MEAL',
          serviceCapping: 2,
          unitType: 'wifi',
          unitCapping: 2,
        },
      ]
      selectedServicesMock = {
        P1: {
          F1: [{ serviceId: 'other', quantity: 1, status: 'keep' }],
        },
      }

      const result = validateServiceSelection('svc-1', 'P1', 'F1', 'wifi')

      expect(result.shouldDisable).toBe(false)
      expect(result.oncePerPassenger.shouldDisable).toBe(false)
      expect(result.serviceCapping.shouldDisable).toBe(false)
      expect(result.unitCapping.shouldDisable).toBe(false)
    })
  })
})
