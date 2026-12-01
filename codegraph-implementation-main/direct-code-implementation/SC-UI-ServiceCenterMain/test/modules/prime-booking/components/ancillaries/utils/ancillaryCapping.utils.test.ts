import { calculateUnitCapping } from '@/modules/prime-booking/components/ancillaries/utils/ancillaryCapping.utils'

describe('calculateUnitCapping', () => {
  const serviceInventory = [
    {
      type: 'Meal',
      boundIndex: 0,
      passengerId: 'P1',
      flightId: 'F1',
      quantity: 1,
    },
    {
      type: 'Meal',
      boundIndex: 0,
      passengerId: 'P2',
      flightId: 'F1',
      quantity: 1,
    },
  ] as any

  it('calculates remaining segment units and upper limit', () => {
    const result = calculateUnitCapping(
      {
        serviceInventoryIndex: [0, 1],
        unitCapping: 3,
        serviceCapping: 5,
        quantity: 1,
        isSelected: false,
      } as any,
      [{ type: 'Meal', boundIndex: 0, passengerId: 'P1', flightId: 'F1', quantity: 2 }] as any,
      serviceInventory,
      'Meal',
      'Segment',
    )

    expect(result.remainingUnits).toBeGreaterThanOrEqual(0)
    expect(result.upperLimit).toBeLessThanOrEqual(5)
    expect(result.isDisabled).toBe(false)
  })

  it('disables unselected service when all units are exhausted', () => {
    const result = calculateUnitCapping(
      {
        serviceInventoryIndex: [0],
        unitCapping: 1,
        serviceCapping: 2,
        quantity: 1,
        isSelected: false,
      } as any,
      [{ type: 'Meal', boundIndex: 0, passengerId: 'P1', flightId: 'F1', quantity: 1 }] as any,
      serviceInventory,
      'Meal',
      'Segment',
    )

    expect(result.remainingUnits).toBe(0)
    expect(result.isDisabled).toBe(true)
  })

  it('uses bound-level key when level is Bound', () => {
    const result = calculateUnitCapping(
      {
        serviceInventoryIndex: [0],
        unitCapping: 2,
        serviceCapping: 2,
        quantity: 1,
        isSelected: true,
      } as any,
      [{ type: 'Meal', boundIndex: 0, passengerId: 'P1', quantity: 1 }] as any,
      serviceInventory,
      'Meal',
      'Bound',
    )

    expect(result.remainingUnits).toBe(1)
    expect(result.isDisabled).toBe(false)
    expect(result.upperLimit).toBe(2)
  })
})
