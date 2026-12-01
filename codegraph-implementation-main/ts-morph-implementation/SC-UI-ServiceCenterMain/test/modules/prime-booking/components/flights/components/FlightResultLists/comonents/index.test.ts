import {
  FlightResultLists,
  FlightData,
  FlightPriceData,
  FlightFarecard,
  FlightFarecardPopup,
  FlightTooltip,
} from '@/modules/prime-booking/components/flights/components/FlightResultLists'

jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/FlightResultLists', () => ({ FlightResultLists: () => null }))
jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightData', () => ({ FlightData: () => null }))
jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightPriceData', () => ({ FlightPriceData: () => null }))
jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightFarecard', () => ({ FlightFarecard: () => null }))
jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightFarecardPopup', () => ({ FlightFarecardPopup: () => null }))
jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightTooltip', () => ({ FlightTooltip: () => null }))

describe('FlightResultLists barrel exports', () => {
  it('exports the main list and all sub-components', () => {
    expect(FlightResultLists).toBeDefined()
    expect(FlightData).toBeDefined()
    expect(FlightPriceData).toBeDefined()
    expect(FlightFarecard).toBeDefined()
    expect(FlightFarecardPopup).toBeDefined()
    expect(FlightTooltip).toBeDefined()
  })
})
