jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: {
    getState: jest.fn(() => ({
      serviceCatalogue: {
        serviceInventory: [{ code: 'ABAG' }, { code: 'BBAG' }, { code: 'CBAG' }],
      },
    })),
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/utils/ancillary.utils', () => ({
  degroupDisplayServices: jest.fn(),
}))

import {
  ancillaryRules,
  expandCascadeServices,
  getDependentCodesToRemove,
  isServiceBlockedByDependency,
  resolveCascadeServicesToRemove,
} from '@/modules/prime-booking/components/ancillaries/utils/ancillaryList.utils'
import { degroupDisplayServices } from '@/modules/prime-booking/components/ancillaries/utils/ancillary.utils'

const mockDegroupDisplayServices = degroupDisplayServices as jest.MockedFunction<typeof degroupDisplayServices>

describe('ancillaryList.utils', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('exposes baggage dependency rules', () => {
    expect(ancillaryRules.Baggage.sequence).toEqual(['ABAG', 'BBAG', 'CBAG'])
    expect(ancillaryRules.Baggage.dependency.BBAG).toEqual(['ABAG'])
  })

  it('returns false when the service type has no dependency rules', () => {
    expect(isServiceBlockedByDependency([], 'MEAL1', 'Meals', [])).toBe(false)
  })

  it('returns false when the service has no dependency entry', () => {
    expect(isServiceBlockedByDependency([], 'ABAG', 'Baggage', [])).toBe(false)
  })

  it('blocks a dependent service when its prerequisite is available but not selected', () => {
    mockDegroupDisplayServices.mockReturnValue([{ code: 'ABAG' }, { code: 'BBAG' }] as any)

    const result = isServiceBlockedByDependency(
      [{ code: 'BBAG' }] as any,
      'BBAG',
      'Baggage',
      [{ code: 'BBAG', quantity: 1 }] as any,
    )

    expect(result).toBe(true)
  })

  it('does not block when the dependency is already selected', () => {
    mockDegroupDisplayServices.mockReturnValue([{ code: 'ABAG' }, { code: 'BBAG' }] as any)

    const result = isServiceBlockedByDependency(
      [{ code: 'BBAG' }] as any,
      'BBAG',
      'Baggage',
      [{ code: 'ABAG', quantity: 1 }] as any,
    )

    expect(result).toBe(false)
  })

  it('does not block when the dependency code is not available in grouped services', () => {
    mockDegroupDisplayServices.mockReturnValue([{ code: 'BBAG' }] as any)

    const result = isServiceBlockedByDependency(
      [{ code: 'BBAG' }] as any,
      'BBAG',
      'Baggage',
      [] as any,
    )

    expect(result).toBe(false)
  })

  it('expands cascade services by quantity', () => {
    expect(
      expandCascadeServices([
        { id: 'S1', code: 'CBAG', quantity: 3 },
        { id: 'S2', code: 'ABAG', quantity: 1 },
      ] as any),
    ).toEqual([
      { id: 'S1', code: 'CBAG', quantity: 1 },
      { id: 'S1', code: 'CBAG', quantity: 1 },
      { id: 'S1', code: 'CBAG', quantity: 1 },
      { id: 'S2', code: 'ABAG', quantity: 1 },
    ])
  })

  it('returns dependent codes after the removed code in the sequence', () => {
    expect(getDependentCodesToRemove({} as any, 'ABAG', 'Baggage')).toEqual(['BBAG', 'CBAG'])
    expect(getDependentCodesToRemove({} as any, 'CBAG', 'Baggage')).toEqual([])
    expect(getDependentCodesToRemove({} as any, 'UNKNOWN', 'Baggage')).toEqual([])
    expect(getDependentCodesToRemove({} as any, 'ABAG', 'Meals')).toEqual([])
  })

  it('resolves and expands dependent services to remove within the same passenger and flight scope', () => {
    const serviceOption = {
      applicablePassengers: ['P1'],
      applicableSegments: ['F1'],
      applicableBounds: [0],
    }

    const result = resolveCascadeServicesToRemove(
      serviceOption as any,
      'Baggage',
      'ABAG',
      [
        { id: 'S1', code: 'BBAG', passengerId: 'P1', flightId: 'F1', boundIndex: 0, quantity: 2 },
        { id: 'S2', code: 'CBAG', passengerId: 'P1', flightId: 'F1', boundIndex: 0, quantity: 1 },
        { id: 'S3', code: 'CBAG', passengerId: 'P2', flightId: 'F1', boundIndex: 0, quantity: 4 },
      ] as any,
    )

    expect(result).toEqual([
      { id: 'S1', code: 'BBAG', passengerId: 'P1', flightId: 'F1', boundIndex: 0, quantity: 1 },
      { id: 'S1', code: 'BBAG', passengerId: 'P1', flightId: 'F1', boundIndex: 0, quantity: 1 },
      { id: 'S2', code: 'CBAG', passengerId: 'P1', flightId: 'F1', boundIndex: 0, quantity: 1 },
    ])
  })
})