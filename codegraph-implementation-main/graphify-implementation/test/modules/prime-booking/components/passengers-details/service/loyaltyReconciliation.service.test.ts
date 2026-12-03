import type { AddedSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types'
import type { Service, ServicesMap } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model'

const deleteSeatMap = jest.fn()
const removeConfirmedSeatBySeatId = jest.fn()
const removeSelectedSeat = jest.fn()
const removeServicesCatalogue = jest.fn()
const setSelectedServices = jest.fn()
const setCartServiceData = jest.fn()
const removePendingServicesFromCartData = jest.fn()
const ancillarySetState = jest.fn()
const handleDeleteBundle = jest.fn()

const globalState = {
  removeConfirmedSeatBySeatId,
  setSelectedServices,
  setCartServiceData,
  removePendingServicesFromCartData,
}

jest.mock('@/shared/services/deleteSeat/deleteSeat', () => ({
  DeleteSeatService: { deleteSeatMap },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/service/ancillary.remove.service', () => ({
  removeServicesCatalogue,
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: { getState: jest.fn(() => globalState) },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: {
    getState: jest.fn(() => ({
      storedServices: [],
      createCartData: jest.fn(() => ({ rebuilt: true })),
    })),
    setState: ancillarySetState,
  },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: { getState: jest.fn(() => ({ removeSelectedSeat })) },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteBundle', () => ({
  handleDeleteBundle,
}))

import {
  buildReconciliationPlan,
  executeReconciliation,
  getSeatEntriesForPassenger,
  getServiceEntriesForPassenger,
  hasLoyaltyEligibilityChanged,
} from '@/modules/prime-booking/components/passengers-details/service/loyaltyReconciliation.service'

const makeSeat = (travelerId: string, seatID: string | null = '12A', bundleId?: string): AddedSeat => ({
  flightID: 'flight-1',
  noSelection: false,
  operationAirline: 'XX',
  seat: [{
    travelerId,
    seatID,
    seatNumber: seatID ?? '',
    price: 10,
    currencyCode: 'USD',
    seatCharacteristics: [],
    isExempted: false,
    isChargeable: true,
    bundleId,
  }],
})

const makeService = (id: string, passengerId: string): Service => ({
  id,
  code: 'MEAL',
  passengerId,
  flightId: 'flight-1',
  boundIndex: 0,
  serviceCategory: 'meal',
  name: 'Meal',
  unitCapping: 1,
  serviceCapping: 1,
  oncePerPassengerPerFlight: true,
  quantity: 1,
  price: {
    totalAmount: 10,
    baseAmount: 10,
    discount: null,
  },
  quota: null,
  type: 'Meal',
})

describe('hasLoyaltyEligibilityChanged', () => {
  it('returns false when both states are empty', () => {
    expect(hasLoyaltyEligibilityChanged({}, {})).toBe(false)
    expect(hasLoyaltyEligibilityChanged({ memberId: ' ', loyaltyProgram: ' ' }, {})).toBe(false)
  })

  it('returns true when a filled loyalty state becomes empty or vice versa', () => {
    expect(hasLoyaltyEligibilityChanged({}, { memberId: '123', loyaltyProgram: 'Sky' })).toBe(true)
    expect(hasLoyaltyEligibilityChanged({ memberId: '123', loyaltyProgram: 'Sky' }, {})).toBe(true)
  })

  it.each([
    [{}, { memberId: '123', loyaltyProgram: 'Sky' }],
    [{ memberId: '123', loyaltyProgram: 'Sky' }, {}],
    [{ memberId: '123', loyaltyProgram: 'Sky' }, { memberId: '456', loyaltyProgram: 'Sky' }],
    [{ memberId: '123', loyaltyProgram: 'Sky' }, { memberId: '123', loyaltyProgram: 'One' }],
  ])('returns true when eligibility changes from %o to %o', (previous, current) => {
    expect(hasLoyaltyEligibilityChanged(previous, current)).toBe(true)
  })

  it('trims values before comparing filled states', () => {
    expect(hasLoyaltyEligibilityChanged(
      { memberId: ' 123 ', loyaltyProgram: ' Sky ' },
      { memberId: '123', loyaltyProgram: 'Sky' },
    )).toBe(false)
  })
})

describe('buildReconciliationPlan', () => {
  it('keeps only passenger seats, ignores null seats, and removes duplicates', () => {
    const duplicateSeat = makeSeat('p1')
    const plan = buildReconciliationPlan('p1', [
      duplicateSeat,
      duplicateSeat,
      makeSeat('p1', 'null'),
      makeSeat('p2', '14C'),
    ], [makeService('svc-1', 'p1'), makeService('svc-2', 'p2')])

    expect(plan.seatsToDelete).toEqual([{ seatId: '12A', flightId: 'flight-1' }])
    expect(plan.servicesToDelete.map(service => service.id)).toEqual(['svc-1'])
    expect(plan.deleteSeatRequired).toBe(true)
    expect(plan.deleteServiceRequired).toBe(true)
  })

  it('returns an empty plan when no matching entries exist', () => {
    expect(buildReconciliationPlan('p1', [], []).deleteSeatRequired).toBe(false)
    expect(buildReconciliationPlan('p1', [], []).deleteServiceRequired).toBe(false)
  })

  it('routes bundle seats to bundlesToDelete instead of seatsToDelete', () => {
    const plan = buildReconciliationPlan('p1', [
      makeSeat('p1', 'null', 'bundle-1'),
    ], [])

    expect(plan.bundlesToDelete).toEqual([{ bundleId: 'bundle-1', flightId: 'flight-1' }])
    expect(plan.seatsToDelete).toEqual([])
    expect(plan.deleteBundleRequired).toBe(true)
    expect(plan.deleteSeatRequired).toBe(false)
  })

  it('treats a bundle seat as a bundle even when a seatID is also present', () => {
    const plan = buildReconciliationPlan('p1', [
      makeSeat('p1', '12A', 'bundle-1'),
    ], [])

    expect(plan.bundlesToDelete).toEqual([{ bundleId: 'bundle-1', flightId: 'flight-1' }])
    expect(plan.seatsToDelete).toEqual([])
    expect(plan.deleteBundleRequired).toBe(true)
    expect(plan.deleteSeatRequired).toBe(false)
  })

  it('deduplicates repeated bundle entries for the same flight', () => {
    const duplicateBundleSeat = makeSeat('p1', 'null', 'bundle-1')
    const plan = buildReconciliationPlan('p1', [duplicateBundleSeat, duplicateBundleSeat], [])

    expect(plan.bundlesToDelete).toEqual([{ bundleId: 'bundle-1', flightId: 'flight-1' }])
  })
})

describe('entry extraction', () => {
  it('finds seat entries containing the passenger', () => {
    expect(getSeatEntriesForPassenger([makeSeat('p1'), makeSeat('p2')], 'p1')).toHaveLength(1)
    expect(getSeatEntriesForPassenger([makeSeat('p2')], 'p1')).toEqual([])
  })

  it('extracts services from both bound and segment collections', () => {
    const directService = makeService('direct', 'p1')
    const segmentService = makeService('segment', 'p1')
    const otherService = makeService('other', 'p2')
    const cart: ServicesMap = {
      meals: [{
        routeLabel: 'A-B',
        serviceAvailable: true,
        level: 'Bound',
        services: [directService, otherService],
        segments: [{
          id: 'segment-1',
          routeLabel: 'A-B',
          airlineName: 'XX',
          isServiceAvailable: true,
          services: [segmentService],
        }],
      }],
    }

    expect(getServiceEntriesForPassenger(cart, 'p1').map(service => service.id)).toEqual(['direct', 'segment'])
  })

  it('handles missing segment service arrays', () => {
    const cart: ServicesMap = {
      meals: [{ routeLabel: 'A-B', serviceAvailable: true, level: 'Bound', services: undefined as unknown as Service[], segments: [{
        id: 'segment-1',
        routeLabel: 'A-B',
        airlineName: 'XX',
        isServiceAvailable: true,
        services: undefined as unknown as Service[],
      }] }],
    }
    expect(getServiceEntriesForPassenger(cart, 'p1')).toEqual([])
  })
})

describe('executeReconciliation', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    deleteSeatMap.mockResolvedValue({ success: true })
    removeServicesCatalogue.mockResolvedValue(undefined)
    handleDeleteBundle.mockResolvedValue(undefined)
    ancillarySetState.mockImplementation((update: (state: Record<string, unknown>) => void) => update({ ancillaryInitialState: {} }))
  })

  it('deletes seats and mirrors successful seat removal in both stores', async () => {
    await executeReconciliation({
      passengerId: 'p1',
      seatsToDelete: [{ seatId: '12A', flightId: 'flight-1' }],
      bundlesToDelete: [],
      servicesToDelete: [],
      deleteSeatRequired: true,
      deleteBundleRequired: false,
      deleteServiceRequired: false,
    }, 'checkout-1')

    expect(deleteSeatMap).toHaveBeenCalledWith({ checkoutId: 'checkout-1', seatIds: ['12A'] })
    expect(removeConfirmedSeatBySeatId).toHaveBeenCalledWith('12A', 'flight-1')
    expect(removeSelectedSeat).toHaveBeenCalledWith('p1', 'flight-1')
  })

  it('deletes bundles via handleDeleteBundle', async () => {
    await executeReconciliation({
      passengerId: 'p1',
      seatsToDelete: [],
      bundlesToDelete: [{ bundleId: 'bundle-1', flightId: 'flight-1' }],
      servicesToDelete: [],
      deleteSeatRequired: false,
      deleteBundleRequired: true,
      deleteServiceRequired: false,
    }, 'checkout-1')

    expect(handleDeleteBundle).toHaveBeenCalledWith([{ bundleId: 'bundle-1', flightId: 'flight-1' }])
  })

  it('throws a bundle removal error when handleDeleteBundle rejects', async () => {
    handleDeleteBundle.mockRejectedValue(new Error('bundle api failed'))

    await expect(executeReconciliation({
      passengerId: 'p1',
      seatsToDelete: [],
      bundlesToDelete: [{ bundleId: 'bundle-1', flightId: 'flight-1' }],
      servicesToDelete: [],
      deleteSeatRequired: false,
      deleteBundleRequired: true,
      deleteServiceRequired: false,
    }, 'checkout-1')).rejects.toThrow('Bundle removal failed for one or more seat bundles.')
  })

  it('continues after an unsuccessful seat response and throws the collected error', async () => {
    deleteSeatMap.mockResolvedValue({ success: false })

    await expect(executeReconciliation({
      passengerId: 'p1',
      seatsToDelete: [{ seatId: '12A', flightId: 'flight-1' }],
      bundlesToDelete: [],
      servicesToDelete: [],
      deleteSeatRequired: true,
      deleteBundleRequired: false,
      deleteServiceRequired: false,
    }, 'checkout-1')).rejects.toThrow('Seat removal failed for seat 12A.')
    expect(removeConfirmedSeatBySeatId).not.toHaveBeenCalled()
  })

  it('reports thrown seat API errors', async () => {
    deleteSeatMap.mockRejectedValue(new Error('network'))

    await expect(executeReconciliation({
      passengerId: 'p1',
      seatsToDelete: [{ seatId: '12A', flightId: 'flight-1' }],
      bundlesToDelete: [],
      servicesToDelete: [],
      deleteSeatRequired: true,
      deleteBundleRequired: false,
      deleteServiceRequired: false,
    }, 'checkout-1')).rejects.toThrow('Seat removal failed for seat 12A.')
  })

  it('removes services and synchronizes ancillary and global cart state', async () => {
    const service = makeService('svc-1', 'p1')
    const createCartData = jest.fn(() => ({ rebuilt: true }))
    const ancillaryStore = require('@/modules/prime-booking/components/ancillaries/store/ancillary.store').useAncillaryStore
    ancillaryStore.getState.mockReturnValue({ storedServices: [service], createCartData })

    await executeReconciliation({
      passengerId: 'p1',
      seatsToDelete: [],
      bundlesToDelete: [],
      servicesToDelete: [service],
      deleteSeatRequired: false,
      deleteBundleRequired: false,
      deleteServiceRequired: true,
    }, 'checkout-1')

    expect(removeServicesCatalogue).toHaveBeenCalledWith('checkout-1', [service])
    expect(ancillarySetState).toHaveBeenCalled()
    expect(setSelectedServices).toHaveBeenCalledWith([])
    expect(setCartServiceData).toHaveBeenCalledWith({ rebuilt: true })
    expect(removePendingServicesFromCartData).toHaveBeenCalledWith([service])
  })

  it('throws a service removal error without mutating service state when the API fails', async () => {
    removeServicesCatalogue.mockRejectedValue(new Error('failed'))
    const service = makeService('svc-1', 'p1')

    await expect(executeReconciliation({
      passengerId: 'p1',
      seatsToDelete: [],
      bundlesToDelete: [],
      servicesToDelete: [service],
      deleteSeatRequired: false,
      deleteBundleRequired: false,
      deleteServiceRequired: true,
    }, 'checkout-1')).rejects.toThrow('Service removal failed for one or more services.')
    expect(ancillarySetState).not.toHaveBeenCalled()
  })

  it('aggregates seat, bundle, and service failures from the same reconciliation', async () => {
    deleteSeatMap.mockResolvedValue({ success: false })
    handleDeleteBundle.mockRejectedValue(new Error('bundle api failed'))
    removeServicesCatalogue.mockRejectedValue(new Error('failed'))

    await expect(executeReconciliation({
      passengerId: 'p1',
      seatsToDelete: [{ seatId: '12A', flightId: 'flight-1' }],
      bundlesToDelete: [{ bundleId: 'bundle-1', flightId: 'flight-1' }],
      servicesToDelete: [makeService('svc-1', 'p1')],
      deleteSeatRequired: true,
      deleteBundleRequired: true,
      deleteServiceRequired: true,
    }, 'checkout-1')).rejects.toThrow(
      'Seat removal failed for seat 12A. Bundle removal failed for one or more seat bundles. Service removal failed for one or more services.',
    )
  })

  it('resolves immediately when no deletion is required', async () => {
    await expect(executeReconciliation({
      passengerId: 'p1',
      seatsToDelete: [],
      bundlesToDelete: [],
      servicesToDelete: [],
      deleteSeatRequired: false,
      deleteBundleRequired: false,
      deleteServiceRequired: false,
    }, 'checkout-1')).resolves.toBeUndefined()
    expect(deleteSeatMap).not.toHaveBeenCalled()
    expect(handleDeleteBundle).not.toHaveBeenCalled()
    expect(removeServicesCatalogue).not.toHaveBeenCalled()
  })
})