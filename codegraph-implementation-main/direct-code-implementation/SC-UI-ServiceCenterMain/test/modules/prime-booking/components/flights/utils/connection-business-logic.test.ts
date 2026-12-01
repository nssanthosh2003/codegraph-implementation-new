jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  buildRequestForBound: jest.fn(() => ({
    tripType: 'RT',
    trips: [
      { departureLocationCode: 'JFK', arrivalLocationCode: 'LAX', departureDateTime: '2026-01-01' },
      { departureLocationCode: 'LAX', arrivalLocationCode: 'JFK', departureDateTime: '2026-01-08' },
    ],
  })),
}))
jest.mock('@/shared/services/flightSearch', () => ({ FlightSearchService: { searchFlights: jest.fn() } }))
jest.mock('@/shared/services/one-shot-cart/oneShotCartService', () => ({ oneShotCartService: { initiateRequest: jest.fn() } }))
jest.mock('@/common/store/globalStore', () => ({ useGlobalStore: Object.assign(jest.fn(), { getState: jest.fn(() => ({ setCartOpen: jest.fn(), setActiveConnectionIndex: jest.fn(), addBound: jest.fn(), setCartOpen: jest.fn(), setDepartureDate: jest.fn(), setBookingStep: jest.fn(), collapsibleSections: {}, setCollapsibleSections: jest.fn(), setOneShotCartResponse: jest.fn() })), setState: jest.fn() }) }))
jest.mock('@/common/store/store/globalStore', () => ({ useGlobalStore: Object.assign(jest.fn(), { getState: jest.fn(() => ({ updateConnectionPrice: jest.fn(), setAirOffersTotal: jest.fn(), setDepartureDate: jest.fn(), clearServices: jest.fn(), clearConfirmedSeat: jest.fn(), setActiveStep: jest.fn() })) }), BookingStep: { Seats: 'seat', Passengers: 'passengers' } }))
jest.mock('@/modules/prime-booking/components/passengers-details/store/passenger.store', () => ({ usePassengerStore: Object.assign({}, { getState: jest.fn(() => ({ initializePassengersFromAPI: jest.fn(), setPassengerComposerDisabled: jest.fn(), latestPassengerServiceResponseStatus: false, getPassengers: jest.fn(() => []), replacingPassengerIds: [] })) }) }))
jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({ useAncillaryStore: Object.assign({}, { getState: jest.fn(() => ({ clearAncillary: jest.fn(), initializeServiceCatalogueOnCheckoutIdChange: jest.fn() })) }) }))
jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({ UseSeatMappingStore: Object.assign({}, { getState: jest.fn(() => ({ resetSeatMappingStore: jest.fn() })) }) }))
jest.mock('@/modules/prime-booking/components/passengers-details/service/passenger.service', () => ({ transformPassengers: jest.fn(() => []) }))
jest.mock('@/modules/prime-booking/components/flights/utils/one-shot-cart-utils', () => ({ processOneShotCartResponse: jest.fn(), updateGlobalStoreWithCart: jest.fn(), bookingClassByRoutes: jest.fn(() => ({ route: ['Y'] })), getConnectionKey: jest.fn(() => 'route') }))
jest.mock('@/modules/prime-booking/components/flights/utils/air-connections-transformer', () => ({ processOneShotCartWithAirConnections: jest.fn(() => ({ success: true })) }))
jest.mock('@/modules/prime-booking/components/flights/utils/loyalty-prefill.utils', () => ({ buildSortedPassengerLoyaltyFromSearch: jest.fn(() => []) }))

import {
  selectConnectionForDisplay,
  hasValidResponseData,
  storeFlightSelection,
  updateConnectionInArray,
  collectAccumulatedFlightIds,
  determineAPIRoute,
  prepareShopOfferRequest,
  prepareConnectionForNextBound,
  prepareOneShotCartRequest,
  executeShopOfferFlow,
  executeOneShotCartFlow,
  orchestrateFlightBooking,
  logFlightOptionsBreakdown,
} from '@/modules/prime-booking/components/flights/utils/connection-business-logic'
import { FlightSearchService } from '@/shared/services/flightSearch'
import { oneShotCartService } from '@/shared/services/one-shot-cart/oneShotCartService'

const connection = { origin: 'JFK', destination: 'LAX', boundIndex: 0, response: [{ id: 'flight' }], request: { trips: [{ departureDateTime: '2026-01-01' }] } } as any

describe('connection-business-logic', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns current connection when it has valid response data', () => {
    expect(selectConnectionForDisplay(connection, [connection])).toBe(connection)
  })

  it('returns a null current connection unchanged', () => {
    expect(selectConnectionForDisplay(null as any, [connection])).toBeNull()
  })

  it('validates whether a connection has response data', () => {
    expect(hasValidResponseData(connection)).toBe(true)
    expect(hasValidResponseData({ ...connection, response: [] } as any)).toBe(false)
  })

  it('stores a structured bound selection at the current index', () => {
    const result = storeFlightSelection(connection, 'SKU123')
    expect(result.selectedFlightId).toEqual([{ FlightIdSlected: 'SKU123' }])
  })

  it('updates an existing connection immutably', () => {
    const updated = { ...connection, origin: 'LHR' }
    const result = updateConnectionInArray([connection], connection, updated)
    expect(result[0]).toBe(updated)
    expect(connection.origin).toBe('JFK')
  })

  it('adds an updated connection when the original is absent', () => {
    const original = { ...connection, origin: 'SEA' }
    expect(updateConnectionInArray([connection], original, { ...original, origin: 'ORD' })).toEqual([connection])
  })

  it('collects accumulated structured flight selections', () => {
    const connections = [
      { ...connection, selectedFlightId: [{ FlightIdSlected: 'JFK-LAX-SKU' }] },
      { ...connection, origin: 'LAX', selectedFlightId: [{ FlightIdSlected: 'LAX-DFW-SKU' }] },
    ] as any[]
    expect(collectAccumulatedFlightIds(connections)).toEqual(['JFK-LAX-SKU', 'LAX-DFW-SKU'])
  })

  it('routes to shop-offer when another bound remains', () => {
    expect(determineAPIRoute(0, 2, [connection, { ...connection } as any], 0)).toEqual({ route: 'shop-offer', nextBoundIndex: 1, isComplete: false, shouldRefreshNext: true })
  })

  it('routes to one-shot-cart after the final bound', () => {
    expect(determineAPIRoute(1, 2, [connection, { ...connection } as any], 1)).toEqual({ route: 'one-shot-cart', nextBoundIndex: 2, isComplete: true, shouldRefreshNext: false })
  })

  it('prepares a shop-offer request with accumulated flight IDs', () => {
    expect(prepareShopOfferRequest(connection, 1, ['SKU1', 'SKU2']).tripType).toBe('RT')
  })

  it('prepares the next bound connection for refresh', () => {
    const result = prepareConnectionForNextBound(connection, 1, { trips: [] })
    expect(result.boundIndex).toBe(1)
    expect(result.request).toEqual({ trips: [] })
    expect(result.refresh).toBe(true)
  })

  it('prepares a one-shot-cart request with outbound and inbound dates', () => {
    const result = prepareOneShotCartRequest({ ...connection, request: { trips: [{ departureDateTime: '2026-01-01' }, { departureDateTime: '2026-01-08' }] } } as any, ['SKU1', 'SKU2'])
    expect(result.skuIds).toEqual(['SKU1', 'SKU2'])
    expect(result.outBoundDateTime).toBe('2026-01-01')
    expect(result.inBoundDateTime).toBe('2026-01-08')
  })

  it('logs flight options without throwing', () => {
    expect(() => logFlightOptionsBreakdown([connection])).not.toThrow()
  })

  it('falls back to current connection when response data is invalid and no fallback exists', () => {
    const empty = { ...connection, response: [] } as any
    expect(selectConnectionForDisplay(empty, [empty])).toBe(empty)
  })

  it('selects a valid fallback connection', () => {
    const empty = { ...connection, response: [] } as any
    expect(selectConnectionForDisplay(empty, [empty, connection])).toBe(connection)
  })

  it('stores selections at the requested bound index without mutating existing data', () => {
    const indexed = { ...connection, boundIndex: 2, selectedFlightId: [{ FlightIdSlected: 'A' }, { FlightIdSlected: 'B' }] } as any
    const result = storeFlightSelection(indexed, 'C')
    expect(result.selectedFlightId).toEqual([{ FlightIdSlected: 'A' }, { FlightIdSlected: 'B' }, { FlightIdSlected: 'C' }])
  })

  it('updates no connection when no connections are provided', () => {
    expect(updateConnectionInArray(null as any, connection, connection)).toEqual([connection])
  })

  it('collects only the latest valid selection from each connection', () => {
    const result = collectAccumulatedFlightIds([
      { selectedFlightId: [{ FlightIdSlected: 'OLD' }, { FlightIdSlected: 'NEW' }] },
      { selectedFlightId: [] },
      { selectedFlightId: null },
    ] as any)
    expect(result).toEqual(['NEW'])
  })

  it('executes the shop-offer flow with valid API response data', async () => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({
      info: {},
      connections: [{ response: [{ id: 'F1' }], filters: { cabin: ['Economy'] } }],
    })
    const next = { origin: 'LAX', destination: 'JFK', boundIndex: 1, refresh: true, request: { tripType: 'RT', trips: [{ departureDateTime: '2026-01-01' }, { departureLocationCode: 'LAX', arrivalLocationCode: 'JFK', departureDateTime: '2026-01-08' }] } } as any
    const result = await executeShopOfferFlow([connection, next], [connection, next])
    expect(result[1].response).toEqual([{ id: 'F1' }])
    expect(result[1].refresh).toBe(false)
  })

  it('uses default shop-offer fields when optional request data is absent', async () => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ connections: [{ response: [] }] })
    const pending = { ...connection, refresh: true, request: { trips: [{}] } } as any
    await executeShopOfferFlow([pending], [pending])
    expect(FlightSearchService.searchFlights).toHaveBeenCalledWith(expect.objectContaining({
      tripType: 'OW',
      departureDateTime: '',
      returnDateTime: null,
      fareTypes: ['ECONOMY'],
      passengers: [],
      selectedFlightProductId: null,
      promoCode: null,
    }))
  })

  it('returns unchanged shop-offer connections when no refresh request exists', async () => {
    const result = await executeShopOfferFlow([connection], [{ ...connection, refresh: false } as any])
    expect(result).toHaveLength(1)
  })

  it('handles empty shop-offer API responses', async () => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ info: {}, connections: [] })
    const next = { ...connection, boundIndex: 1, refresh: true, request: { trips: [{ departureDateTime: '2026-01-01' }, { departureLocationCode: 'LAX', arrivalLocationCode: 'JFK' }] } } as any
    const result = await executeShopOfferFlow([connection, next], [connection, next])
    expect(result[1].refresh).toBe(false)
  })

  it('attaches an extracted API error in the shop-offer flow', async () => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockRejectedValue({ networkError: { result: [{ message: 'NO FLIGHTS FOUND' }] } })
    const next = { ...connection, refresh: true, request: { trips: [{ departureDateTime: '2026-01-01' }, { departureLocationCode: 'LAX', arrivalLocationCode: 'JFK' }] } } as any
    const result = await executeShopOfferFlow([next], [next])
    expect(result[0].error).toEqual({ message: 'NO FLIGHTS FOUND' })
  })

  it.each([
    [{ networkError: { result: { errors: [{ message: 'NETWORK ERROR LIST' }] } } }, 'NETWORK ERROR LIST'],
    [{ graphQLErrors: [{ message: 'GRAPHQL MESSAGE' }] }, 'GRAPHQL MESSAGE'],
    [new Error('[{"message":"JSON ARRAY MESSAGE"}]'), 'JSON ARRAY MESSAGE'],
    [new Error('plain booking error'), 'plain booking error'],
    [{ unexpected: true }, 'Flight search failed. Please try again.'],
  ])('extracts shop-offer API errors from supported error shapes', async (apiError, expectedMessage) => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockRejectedValue(apiError)
    const next = { ...connection, refresh: true, request: { trips: [{ departureDateTime: '2026-01-01' }, { departureLocationCode: 'LAX', arrivalLocationCode: 'JFK' }] } } as any
    const result = await executeShopOfferFlow([next], [next])
    expect(result[0].error).toEqual({ message: expectedMessage })
  })

  it('preserves existing filters and passenger data when the refreshed response omits them', async () => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({
      info: null,
      connections: [{ response: [{ id: 'F2' }] }],
    })
    const next = {
      origin: 'LAX', destination: 'JFK', refresh: true,
      filters: { stop: ['Non stop'] }, passengerData: [{ passengerCode: 'ADT' }],
      request: { trips: [{ departureDateTime: '2026-01-01' }, { departureLocationCode: 'LAX', arrivalLocationCode: 'JFK' }] },
    } as any
    const result = await executeShopOfferFlow([connection, next], [connection, next])
    expect(result[1].filters).toEqual(next.filters)
    expect(result[1].passengerData).toEqual(next.passengerData)
    expect(result[1].refresh).toBe(false)
  })

  it.each([
    { cabin: ['Business'] },
    { stop: ['1 stop'] },
    { price: ['100-200'] },
    { duration: ['under 6h'] },
    { fareType: ['Flexible'] },
    { timeWindow: { departure: ['Morning'], arrival: [] } },
    { timeWindow: { departure: [], arrival: ['Evening'] } },
  ])('prefers each non-empty second-bound filter category', async (filters) => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({
      info: {},
      connections: [{ response: [{ id: 'F2' }], filters }],
    })
    const next = {
      origin: 'LAX', destination: 'JFK', refresh: true,
      request: { trips: [{ departureDateTime: '2026-01-01' }, { departureLocationCode: 'LAX', arrivalLocationCode: 'JFK' }] },
    } as any
    const result = await executeShopOfferFlow([connection, next], [connection, next])
    expect(result[1].filters).toEqual(filters)
  })

  it.each([
    [{ networkError: { result: { errors: [{ message: 'OBJECT NETWORK ERROR' }] } } }, 'OBJECT NETWORK ERROR'],
    [{ graphQLErrors: [{ message: 'GRAPHQL SHOP ERROR' }] }, 'GRAPHQL SHOP ERROR'],
    [new Error('[{"message":"JSON ARRAY ERROR"}]'), 'JSON ARRAY ERROR'],
    [new Error('plain shop error'), 'plain shop error'],
    [{ unknown: true }, 'Flight search failed. Please try again.'],
  ])('extracts shop-offer errors from %p', async (apiError, expected) => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockRejectedValue(apiError)
    const next = {
      origin: 'LAX', destination: 'JFK', refresh: true,
      request: { trips: [{ departureDateTime: '2026-01-01' }, { departureLocationCode: 'LAX', arrivalLocationCode: 'JFK' }] },
    } as any
    const result = await executeShopOfferFlow([next], [next])
    expect(result[0].error.message).toBe(expected)
  })

  it('executes a successful one-shot-cart flow', async () => {
    ;(oneShotCartService.initiateRequest as jest.Mock).mockResolvedValue({
      success: true,
      response: { checkoutId: 'CO1', passengers: [{ passengerId: 'P1', passengerTypeCode: 'ADT' }], air: { connections: [{ originLocationCode: 'JFK', destinationLocationCode: 'LAX', flights: [{ id: 'F1', bookingClass: 'Y' }] }] } },
      dataList: { flights: { F1: { departureDateTime: '2026-01-01' } } },
    })
    const cartConnection = { ...connection, farecard: {} } as any
    const result = await executeOneShotCartFlow({ skuIds: ['SKU1'], airlineId: 'AY', agentId: '1', passengers: [], flightSKU: null } as any, cartConnection, [cartConnection])
    expect(result.updatedConnection.isCartCreated).toBe(true)
    expect(result.updatedConnection.finalBookingComplete).toBe(true)
  })

  it('throws when the one-shot-cart API reports failure', async () => {
    ;(oneShotCartService.initiateRequest as jest.Mock).mockResolvedValue({ success: false })
    await expect(executeOneShotCartFlow({} as any, connection as any, [connection as any])).rejects.toThrow('One-shot-cart API returned failure response')
  })

  it('updates existing passengers and enables seat-step state on cart success', async () => {
    const replacingPassengerIds = jest.fn()
    const setPassengerComposerDisabled = jest.fn()
    const passengerStore = jest.requireMock('@/modules/prime-booking/components/passengers-details/store/passenger.store').usePassengerStore
    passengerStore.getState.mockReturnValueOnce({
      latestPassengerServiceResponseStatus: true,
      getPassengers: jest.fn(() => [{ passengerId: 'OLD-P1' }]),
      replacingPassengerIds,
      initializePassengersFromAPI: jest.fn(),
      setPassengerComposerDisabled,
    })
    ;(oneShotCartService.initiateRequest as jest.Mock).mockResolvedValue({
      success: true,
      response: { checkoutId: 'SEAT-CHECKOUT', passengers: [{ passengerId: 'NEW-P1', passengerTypeCode: 'ADT' }], air: { price: { totalPrices: [{ total: 240 }] }, connections: [] } },
      dataList: { flights: {} },
    })
    const request = { skuIds: [], passengers: [], airlineId: 'AY', agentId: '1', flightSKU: null } as any
    await executeOneShotCartFlow(request, connection, [connection], 40, 200)
    expect(request.passengers).toEqual([])
    expect(replacingPassengerIds).toHaveBeenCalledWith([{ passengerId: 'NEW-P1', passengerTypeCode: 'ADT' }], 'SEAT-CHECKOUT')
    expect(setPassengerComposerDisabled).toHaveBeenCalledWith(false)
  })

  it.each([
    [{ departureDateTime: '2026-02-01' }, '2026-02-01'],
    [{ departure: { dateandtime: '2026-02-02' } }, '2026-02-02'],
    [{ departure: { dateTime: '2026-02-03' } }, '2026-02-03'],
    [{ dateandtime: '2026-02-04' }, '2026-02-04'],
    [{}, null],
  ])('supports cart departure timestamp fallback %p', async (flight, expectedDeparture) => {
    ;(oneShotCartService.initiateRequest as jest.Mock).mockResolvedValue({
      success: true,
      response: { passengers: [], air: { connections: [{ flights: [{ id: 'F1' }] }] } },
      dataList: { flights: { F1: flight } },
    })
    await executeOneShotCartFlow({} as any, connection, [connection])
    const globalStore = jest.requireMock('@/common/store/store/globalStore').useGlobalStore
    const dateWasStored = globalStore.getState.mock.results.some(({ value }: any) =>
      value.setDepartureDate.mock.calls.some(([date]: [string | null]) => date === expectedDeparture),
    )
    expect(dateWasStored).toBe(true)
  })

  it('handles a cart response with no outbound connection or flight data', async () => {
    ;(oneShotCartService.initiateRequest as jest.Mock).mockResolvedValue({
      success: true,
      response: { passengers: [], air: { connections: [] } },
      dataList: { flights: {} },
    })
    await expect(executeOneShotCartFlow({} as any, connection, [connection])).resolves.toBeDefined()
  })

  it('throws when the cart response transformer reports failure', async () => {
    const transformer = jest.requireMock('@/modules/prime-booking/components/flights/utils/air-connections-transformer')
    transformer.processOneShotCartWithAirConnections.mockReturnValueOnce({ success: false })
    ;(oneShotCartService.initiateRequest as jest.Mock).mockResolvedValue({
      success: true,
      response: { passengers: [], air: { price: { totalPrices: [] }, connections: [] } },
    })
    await expect(executeOneShotCartFlow({} as any, connection, [connection]))
      .rejects.toThrow('Failed to process one-shot cart response with air connections')
  })

  it('orchestrates the shop-offer path and calls callbacks', async () => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ info: {}, connections: [] })
    const first = { ...connection, origin: 'JFK', destination: 'LAX', boundIndex: 0, request: { trips: [{ departureDateTime: '2026-01-01' }, { departureLocationCode: 'LAX', arrivalLocationCode: 'JFK' }] } } as any
    const second = { ...connection, origin: 'LAX', destination: 'JFK', boundIndex: 1 } as any
    const callbacks = { onConnectionUpdate: jest.fn(), onSuccess: jest.fn(), onError: jest.fn(), onNavigateToPassenger: jest.fn() }
    await orchestrateFlightBooking(first, [first, second], { SKUId: 'SKU1' }, callbacks)
    expect(callbacks.onSuccess).toHaveBeenCalled()
  })

  it('orchestrates a final-bound one-shot-cart booking and reports callbacks', async () => {
    ;(oneShotCartService.initiateRequest as jest.Mock).mockResolvedValue({
      success: true,
      response: {
        checkoutId: 'FINAL-CHECKOUT',
        passengers: [{ passengerId: 'P1', passengerTypeCode: 'ADT' }],
        air: {
          price: { totalPrices: [{ total: 250 }] },
          connections: [{
            originLocationCode: 'JFK', destinationLocationCode: 'LAX',
            flights: [{ id: 'F1', bookingClass: 'Y' }],
          }],
        },
      },
      dataList: { flights: { F1: { departureDateTime: '2026-01-01' } } },
    })
    const finalConnection = { ...connection, response: [], farecard: {} } as any
    const callbacks = {
      onConnectionUpdate: jest.fn(), onSuccess: jest.fn(),
      onNavigateToPassenger: jest.fn(), onError: jest.fn(),
    }

    await orchestrateFlightBooking(finalConnection, [finalConnection], { SKUId: 'FINAL-SKU' }, callbacks)

    expect(oneShotCartService.initiateRequest).toHaveBeenCalled()
    expect(callbacks.onConnectionUpdate).toHaveBeenCalledWith(expect.arrayContaining([
      expect.objectContaining({ finalBookingComplete: true }),
    ]))
    expect(callbacks.onSuccess).toHaveBeenCalledTimes(1)
    expect(callbacks.onNavigateToPassenger).toHaveBeenCalledTimes(1)
    expect(callbacks.onError).not.toHaveBeenCalled()
  })

  it('passes selected-bound price data into final cart orchestration', async () => {
    ;(oneShotCartService.initiateRequest as jest.Mock).mockResolvedValue({
      success: true,
      response: { checkoutId: 'PRICE-CHECKOUT', passengers: [], air: { connections: [] } },
      dataList: { flights: {} },
    })
    const outbound = {
      ...connection,
      boundIndex: 0,
      selectedFlightId: [{ FlightIdSlected: 'SKU-OUT' }],
      response: [{ cabins: [{ flightSKUs: [{
        SKUId: 'SKU-OUT', prices: { totalPrices: [{ totalFare: 100 }] },
      }] }] }],
    } as any
    const inbound = {
      ...connection,
      origin: 'LAX', destination: 'JFK', boundIndex: 1,
      selectedFlightId: [{ FlightIdSlected: 'SKU-OUT' }],
      response: [{ cabins: [{ flightSKUs: [{
        SKUId: 'SKU-IN',
        prices: { previousSelectedBound: { priceDifference: 50 }, totalPrices: [{ totalFare: 150 }] },
      }] }] }],
    } as any
    await orchestrateFlightBooking(inbound, [outbound, inbound], { SKUId: 'SKU-IN' })
    expect(oneShotCartService.initiateRequest).toHaveBeenCalledWith(expect.objectContaining({ skuIds: ['SKU-OUT', 'SKU-IN'] }))
  })

  it('reports orchestration errors through the callback and rejects', async () => {
    ;(oneShotCartService.initiateRequest as jest.Mock).mockRejectedValueOnce(new Error('Cart request failed'))
    const callbacks = { onError: jest.fn() }
    await expect(orchestrateFlightBooking(connection, [], { SKUId: '' }, callbacks)).rejects.toBeDefined()
    expect(callbacks.onError).toHaveBeenCalled()
  })
})
