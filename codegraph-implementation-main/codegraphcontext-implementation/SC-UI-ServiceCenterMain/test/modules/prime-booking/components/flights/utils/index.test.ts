jest.mock('@/modules/prime-booking/components/flights/utils/flightData', () => ({
  processFlightSearchData: jest.fn(), createConnectionsArray: jest.fn(), executeSecondShopOfferAPICall: jest.fn(), updateConnectionResponse: jest.fn(), storeApiResponseInConnections: jest.fn(), buildRequestForBound: jest.fn(),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/date-utils', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/flight-tooltip-utils', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/flight-leg-utils', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/filter-operations', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/response-mapper', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/flightSearchResponseMapper', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/data-testids', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/price-processor', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/ui-data-extractor', () => ({
  getCabinColumns: jest.fn(),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/checkout-data-utils', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/flight-tooltip-mapper', () => ({
  mapToFlightTooltips: jest.fn(),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/tooltip-helpers', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/one-shot-cart-utils', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/air-connections-transformer', () => ({}))
jest.mock('@/modules/prime-booking/components/flights/utils/farecard-connection-mapper', () => ({
  mapFareCardToConnection: jest.fn(),
}))
jest.mock('@/modules/prime-booking/components/flights/utils/connection-state-manager', () => ({
  getConnectionButtonStates: jest.fn(),
}))

import {
  getCabinColumns,
  getConnectionButtonStates,
  mapFareCardToConnection,
  processFlightSearchData,
} from '@/modules/prime-booking/components/flights/utils'

describe('flights utilities barrel export', () => {
  it('exports flight search processing utilities', () => {
    expect(processFlightSearchData).toBeDefined()
    expect(typeof processFlightSearchData).toBe('function')
  })

  it('exports cabin and connection utilities', () => {
    expect(getCabinColumns).toBeDefined()
    expect(typeof getCabinColumns).toBe('function')
    expect(getConnectionButtonStates).toBeDefined()
    expect(typeof getConnectionButtonStates).toBe('function')
  })

  it('exports farecard mapping utilities', () => {
    expect(mapFareCardToConnection).toBeDefined()
    expect(typeof mapFareCardToConnection).toBe('function')
  })
})
