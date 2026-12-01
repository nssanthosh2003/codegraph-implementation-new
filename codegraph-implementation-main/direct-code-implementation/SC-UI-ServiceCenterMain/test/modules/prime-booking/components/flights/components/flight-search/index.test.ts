import { FlightSearchForm } from '@/modules/prime-booking/components/flights/components/flight-search'

jest.mock(
  '@/modules/prime-booking/components/flights/components/flight-search/components/FlightSearchForm/FlightSearchForm',
  () => ({ FlightSearchForm: function MockFlightSearchForm() { return null } }),
)

describe('flight-search barrel exports', () => {
  it('exports FlightSearchForm', () => {
    expect(FlightSearchForm).toBeDefined()
  })
})
