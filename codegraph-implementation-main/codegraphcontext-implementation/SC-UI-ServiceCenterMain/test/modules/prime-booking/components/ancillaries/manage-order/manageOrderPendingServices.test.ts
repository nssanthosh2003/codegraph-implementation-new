import {
  planAddPending,
  planCancelPending,
  serviceKey,
} from '@/modules/prime-booking/components/ancillaries/manage-order/manageOrderPendingServices';

const service = (overrides: Record<string, unknown> = {}) => ({
  id: 'meal-1',
  passengerId: 'P1',
  flightId: 'F1',
  boundIndex: 0,
  type: 'Meals',
  ...overrides,
}) as any;

const isMealScope = (item: any) =>
  item.type === 'Meals' && item.passengerId === 'P1' && item.flightId === 'F1';

describe('manageOrderPendingServices', () => {
  it('creates a stable key for a service identity', () => {
    expect(serviceKey(service())).toBe('meal-1__P1__F1__0__Meals');
  });

  it('replaces pending services in the edit scope and preserves services outside it', () => {
    const scopedPending = service({ id: 'meal-old' });
    const preservedPending = service({ id: 'bag-1', type: 'Baggage' });
    const nextMeal = service({ id: 'meal-new' });

    const result = planAddPending({
      servicesToBeAdded: [nextMeal],
      pendingAdditionServices: [scopedPending, preservedPending],
      storedServices: [],
      isInScope: isMealScope,
    });

    expect(result.scopedPending).toEqual([scopedPending]);
    expect(result.preservedPending).toEqual([preservedPending]);
    expect(result.newlyAdded).toEqual([nextMeal]);
  });

  it('does not stage services that already exist on the order and de-duplicates new services', () => {
    const existingMeal = service({ id: 'meal-existing' });
    const newMeal = service({ id: 'meal-new' });

    const result = planAddPending({
      servicesToBeAdded: [existingMeal, newMeal, newMeal],
      pendingAdditionServices: [],
      storedServices: [existingMeal],
      isInScope: isMealScope,
    });

    expect(result.newlyAdded).toEqual([newMeal]);
  });

  it('clears only unsaved selections in the current scope', () => {
    const storedMeal = service({ id: 'meal-stored' });
    const pendingMeal = service({ id: 'meal-pending' });
    const pendingBag = service({ id: 'bag-pending', type: 'Baggage' });
    const localMeal = service({ id: 'meal-local' });

    const result = planCancelPending({
      pendingAdditionServices: [pendingMeal, pendingBag],
      storedServices: [storedMeal],
      selectedServices: [storedMeal, pendingMeal, pendingBag, localMeal],
      isInScope: isMealScope,
    });

    expect(result.scopedPending).toEqual([pendingMeal]);
    expect(result.preservedPending).toEqual([pendingBag]);
    expect(result.preservedSelections).toEqual([storedMeal, pendingBag]);
    expect(result.nextPendingKeys).toEqual(new Set(['bag-pending__P1__F1']));
  });
});
