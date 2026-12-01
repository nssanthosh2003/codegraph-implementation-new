import {
  calculateLayoverMinutes,
  formatDateTimeWithDay,
  formatDuration,
  formatLayoverDisplay,
  formatOrderHeaderDateTime,
  formatPassengerTitle,
  formatTitleDisplayWithDot,
  generatePassengerInitials,
  getAirportDisplayNameFromLocation,
  getDisplayCityName,
  getServicesForPassenger,
  orderConfirmationUtils,
  toProperCase,
  toTitleCase,
} from '@/modules/prime-booking/components/order-confirmation/utils/orderConfirmationUtils'

describe('orderConfirmationUtils', () => {
  it('formats passenger title with mapping', () => {
    expect(formatPassengerTitle('MR')).toBe('Mr.')
    expect(formatPassengerTitle('miss')).toBe('Miss')
  })

  it('formats ISO duration and numeric duration', () => {
    expect(formatDuration('PT2H30M')).toBe('2h 30m')
    expect(formatDuration(3600)).toBe('1h')
    expect(formatDuration(0)).toBe('0m')
  })

  it('formats date-time with day', () => {
    expect(formatDateTimeWithDay('2026-09-10T08:30:00')).toMatch(/10 Sept, 08:30/) 
  })

  it('formats order header datetime and handles invalid input', () => {
    expect(formatOrderHeaderDateTime('2026-09-10T08:30:00Z')).toContain('10 Sept')
    expect(formatOrderHeaderDateTime(null)).toBe('')
  })

  it('formats text casing helpers', () => {
    expect(formatTitleDisplayWithDot('mR')).toBe('Mr.')
    expect(toProperCase('unIted kINGdom')).toBe('United Kingdom')
    expect(toTitleCase('new york')).toBe('New York')
  })

  it('resolves display city names from location and lookup', () => {
    expect(getDisplayCityName({ cityName: 'London' }, {})).toBe('London')
    expect(getDisplayCityName({ cityCode: 'LON' }, { LON: { cityName: 'London' } })).toBe('London')
  })

  it('resolves airport display name with fallback', () => {
    const fromAirport = getAirportDisplayNameFromLocation({ airportName: 'heathrow airport' }, {})
    const fromCity = getAirportDisplayNameFromLocation({ cityName: 'london' }, {})
    const unknown = getAirportDisplayNameFromLocation({ locationCode: 'LHR' }, {})

    expect(fromAirport).toBe('Heathrow Airport')
    expect(fromCity).toBe('London Airport')
    expect(unknown).toBe('LHR')
  })

  it('calculates layover in minutes', () => {
    const minutes = calculateLayoverMinutes(
      { arrival: { dateTime: '2026-09-10T10:00:00Z' } },
      { departure: { dateTime: '2026-09-10T12:30:00Z' } }
    )
    expect(minutes).toBe(150)
  })

  it('formats layover display string', () => {
    expect(formatLayoverDisplay(180, 'Heathrow')).toBe('3 hrs Layover in Heathrow')
  })

  it('groups services by passenger and connection flights', () => {
    const flights = [{ id: 'F1' }, { id: 'F2' }]
    const services = [
      { travelerId: 'P1', flightIds: ['F1'], categoryType: 'Meal', serviceName: 'Meal' },
      { travelerId: 'P1', flightIds: ['F2'], categoryType: 'Baggage', serviceName: 'Bag' },
      { travelerId: 'P2', flightIds: ['F1'], categoryType: 'Meal', serviceName: 'Other pax meal' },
    ]

    const grouped = getServicesForPassenger(flights, 'P1', services)

    expect(grouped.Meals).toHaveLength(1)
    expect(grouped.Baggage).toHaveLength(1)
  })

  it('generates passenger initials skipping title', () => {
    expect(generatePassengerInitials('Mr. John Doe')).toBe('JD')
  })

  it('exports expected helpers via object', () => {
    expect(typeof orderConfirmationUtils.formatDuration).toBe('function')
    expect(typeof orderConfirmationUtils.generatePassengerInitials).toBe('function')
  })
})
