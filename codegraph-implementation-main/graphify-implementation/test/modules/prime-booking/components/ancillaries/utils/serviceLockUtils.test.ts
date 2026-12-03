import { getServiceLockStatus } from '@/modules/prime-booking/components/ancillaries/utils/serviceLockUtils'

describe('serviceLockUtils', () => {
  const serviceOption = {
    code: 'MEAL1',
    serviceInventoryIndex: [0, 2],
  }

  const inventory = [
    { id: 'S1', passengerId: 'P1', flightId: 'F1' },
    { id: 'S2', passengerId: 'P2', flightId: 'F2' },
    { id: 'S3', passengerId: 'P3', flightId: 'F3' },
  ]

  it('never locks services in create-order flow', () => {
    expect(
      getServiceLockStatus({
        serviceOption: serviceOption as any,
        inventory: inventory as any,
        storedServices: [{ id: 'S1', passengerId: 'P1', flightId: 'F1' }] as any,
        pendingAdditionServices: [] as any,
        isManageOrder: false,
      }),
    ).toBe(false)
  })

  it('locks services in manage-order flow when an indexed inventory item matches stored services', () => {
    expect(
      getServiceLockStatus({
        serviceOption: serviceOption as any,
        inventory: inventory as any,
        storedServices: [{ id: 'S1', passengerId: 'P1', flightId: 'F1' }] as any,
        pendingAdditionServices: [] as any,
        isManageOrder: true,
      }),
    ).toBe(true)
  })

  it('does not lock when the indexed inventory item is missing', () => {
    expect(
      getServiceLockStatus({
        serviceOption: { code: 'MEAL1', serviceInventoryIndex: [5] } as any,
        inventory: inventory as any,
        storedServices: [{ id: 'S1', passengerId: 'P1', flightId: 'F1' }] as any,
        pendingAdditionServices: [] as any,
        isManageOrder: true,
      }),
    ).toBe(false)
  })

  it('does not lock when stored services do not match indexed inventory items', () => {
    expect(
      getServiceLockStatus({
        serviceOption: serviceOption as any,
        inventory: inventory as any,
        storedServices: [{ id: 'S9', passengerId: 'P9', flightId: 'F9' }] as any,
        pendingAdditionServices: [{ id: 'S1', passengerId: 'P1', flightId: 'F1' }] as any,
        isManageOrder: true,
      }),
    ).toBe(false)
  })
})