import {
  degroupDisplayServices,
  getFilteredServiceList,
  getGroupedServiceQuantity,
  getMinPriceByCategory,
  getServiceUnitLabel,
  getValidatedServices,
  groupServicesByCode,
  hasServiceUpdates,
  prepareServices,
} from '@/modules/prime-booking/components/ancillaries/utils/ancillary.utils'
import type { AncillaryFilters, Service, ServiceDisplayOption } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model'

const makeService = (overrides: Partial<Service> = {}): Service => ({
  id: 'S1',
  code: 'MEAL-1',
  passengerId: 'P1',
  flightId: 'F1',
  boundIndex: 0,
  serviceCategory: 'Hot Meals',
  name: 'Hot Meal',
  unitCapping: 1,
  serviceCapping: 1,
  oncePerPassengerPerFlight: false,
  quantity: 1,
  price: {
    totalAmount: 25,
    baseAmount: 25,
    discount: null,
  },
  quota: 10,
  type: 'Meals',
  ...overrides,
})

const makeFilters = (overrides: Partial<AncillaryFilters> = {}): AncillaryFilters => ({
  serviceType: 'Meals',
  passengers: [{ id: 'P1' } as any, { id: 'P2' } as any],
  flightDetails: [
    { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' } as any,
  ],
  serviceCategory: 'Hot Meals',
  ...overrides,
})

describe('ancillary.utils', () => {
  describe('getMinPriceByCategory', () => {
    it('returns the minimum price for each category', () => {
      const services = [
        makeService({ id: 'S1', serviceCategory: 'Hot Meals', price: { totalAmount: 25, baseAmount: 25, discount: null } }),
        makeService({ id: 'S2', serviceCategory: 'Hot Meals', price: { totalAmount: 20, baseAmount: 20, discount: null } }),
        makeService({ id: 'S3', serviceCategory: 'Cold Meals', price: { totalAmount: 40, baseAmount: 40, discount: null } }),
      ]

      expect(getMinPriceByCategory(services)).toEqual({
        'Hot Meals': { minActual: '20.00', minDiscounted: undefined },
        'Cold Meals': { minActual: '40.00', minDiscounted: undefined },
      })
    })

    it('filters services by flight details before calculating minimums', () => {
      const services = [
        makeService({ id: 'S1', flightId: 'F1', serviceCategory: 'Hot Meals', price: { totalAmount: 25, baseAmount: 25, discount: null } }),
        makeService({ id: 'S2', flightId: 'F2', serviceCategory: 'Hot Meals', price: { totalAmount: 10, baseAmount: 10, discount: null } }),
      ]

      expect(
        getMinPriceByCategory(services, { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' } as any),
      ).toEqual({
        'Hot Meals': { minActual: '25.00', minDiscounted: undefined },
      })
    })

    it('uses boundIndex when flightId is wildcard', () => {
      const services = [
        makeService({ id: 'S1', flightId: '*', boundIndex: 0, serviceCategory: 'Baggage', price: { totalAmount: 30, baseAmount: 30, discount: { discountCode: null, discountCodes: [], originalTotal: 35, originalBase: 35, originalTotalTaxes: null } } }),
        makeService({ id: 'S2', flightId: 'F2', boundIndex: 1, serviceCategory: 'Baggage', price: { totalAmount: 50, baseAmount: 50, discount: null } }),
      ]

      expect(
        getMinPriceByCategory(services, { flightId: '*', boundIndex: 0, label: 'Bound 0' } as any),
      ).toEqual({
        Baggage: { minActual: '35.00', minDiscounted: '30.00' },
      })
    })
  })

  describe('getFilteredServiceList', () => {
    it('returns services only when all passenger and flight combinations are present', () => {
      const services = [
        makeService({ id: 'S1', code: 'MEAL-1', passengerId: 'P1', flightId: 'F1', serviceCategory: 'Hot Meals' }),
        makeService({ id: 'S2', code: 'MEAL-1', passengerId: 'P2', flightId: 'F1', serviceCategory: 'Hot Meals' }),
      ]

      expect(getFilteredServiceList(services, makeFilters())).toHaveLength(2)
    })

    it('returns an empty array when the group is incomplete', () => {
      const services = [makeService({ id: 'S1', code: 'MEAL-1', passengerId: 'P1', flightId: 'F1', serviceCategory: 'Hot Meals' })]

      expect(getFilteredServiceList(services, makeFilters())).toEqual([])
    })

    it('returns an empty array for empty inventory', () => {
      expect(getFilteredServiceList([], makeFilters())).toEqual([])
    })
  })

  describe('groupServicesByCode', () => {
    it('groups services by code and keeps selection state', () => {
      const inventory = [
        makeService({ id: 'S1', code: 'MEAL-1', passengerId: 'P1' }),
        makeService({ id: 'S2', code: 'MEAL-1', passengerId: 'P2' }),
      ]
      const grouped = groupServicesByCode(inventory, inventory, [inventory[0], inventory[1]])

      expect(grouped).toHaveLength(1)
      expect(grouped[0]).toMatchObject({
        code: 'MEAL-1',
        isSelected: true,
        quantity: 1,
        applicablePassengers: ['P1', 'P2'],
      })
    })
  })

  describe('degroupDisplayServices', () => {
    it('restores selected services with the grouped quantity', () => {
      const inventory = [makeService({ id: 'S1', code: 'MEAL-1' })]
      const displayOptions: ServiceDisplayOption[] = [
        {
          applicablePassengers: ['P1'],
          applicableSegments: ['F1'],
          applicableBounds: ['0'],
          isSelected: true,
          serviceInventoryIndex: [0],
          code: 'MEAL-1',
          quantity: 3,
          name: 'Hot Meal',
          unitCapping: 1,
          serviceCapping: 1,
          price: inventory[0].price,
          baseBound: 0,
          hasConflict: false,
        },
      ]

      expect(degroupDisplayServices(displayOptions, inventory, [])).toEqual([
        expect.objectContaining({ quantity: 3, id: 'S1' }),
      ])
    })
  })

  describe('getGroupedServiceQuantity', () => {
    it('returns zero when nothing is selected', () => {
      expect(getGroupedServiceQuantity([makeService()], [])).toEqual({ quantity: 0, hasConflict: false })
    })

    it('returns the smallest selected quantity and conflict state', () => {
      const services = [makeService({ id: 'S1' }), makeService({ id: 'S2' })]
      const selected = [
        makeService({ id: 'S1', quantity: 2 }),
        makeService({ id: 'S2', quantity: 4 }),
      ]

      expect(getGroupedServiceQuantity(services, selected)).toEqual({ quantity: 2, hasConflict: true })
    })
  })

  describe('getValidatedServices', () => {
    it('replaces selected services with degrouped versions when ids match', () => {
      const degrouped = [makeService({ id: 'S1', quantity: 5 })]
      const selected = [makeService({ id: 'S1', quantity: 1 })]

      expect(getValidatedServices(degrouped, selected)).toEqual([
        expect.objectContaining({ id: 'S1', quantity: 5 }),
      ])
    })
  })

  describe('prepareServices', () => {
    it('returns the selected services when there are no conflicts', () => {
      const selected = [makeService({ id: 'S1' })]

      expect(prepareServices([], [makeService()], selected)).toEqual({
        haveToDispatch: false,
        servicesToBeAdded: selected,
      })
    })

    it('returns validated services when degrouping is required', () => {
      const inventory = [makeService({ id: 'S1' })]
      const displayOptions: ServiceDisplayOption[] = [
        {
          applicablePassengers: ['P1'],
          applicableSegments: ['F1'],
          applicableBounds: ['0'],
          isSelected: true,
          serviceInventoryIndex: [0],
          code: 'MEAL-1',
          quantity: 2,
          name: 'Hot Meal',
          unitCapping: 1,
          serviceCapping: 1,
          price: inventory[0].price,
          baseBound: 0,
          hasConflict: true,
        },
      ]

      expect(prepareServices(displayOptions, inventory, [makeService({ id: 'S1', quantity: 1 })])).toEqual({
        haveToDispatch: true,
        servicesToBeAdded: [expect.objectContaining({ quantity: 2 })],
      })
    })
  })

  describe('hasServiceUpdates', () => {
    it('returns true when the lengths differ', () => {
      expect(hasServiceUpdates([makeService()], [])).toBe(true)
    })

    it('returns true when quantities differ', () => {
      expect(hasServiceUpdates([makeService({ quantity: 1 })], [makeService({ quantity: 2 })])).toBe(true)
    })

    it('returns false when services are identical', () => {
      const service = makeService({ quantity: 2 })
      expect(hasServiceUpdates([service], [service])).toBe(false)
    })
  })

  describe('getServiceUnitLabel', () => {
    it('maps baggage to bag', () => {
      expect(getServiceUnitLabel('Baggage')).toBe('bag')
    })

    it('lowercases other service types', () => {
      expect(getServiceUnitLabel('Meals')).toBe('meals')
    })

    it('returns an empty string when serviceType is missing', () => {
      expect(getServiceUnitLabel(undefined)).toBe('')
    })
  })
})