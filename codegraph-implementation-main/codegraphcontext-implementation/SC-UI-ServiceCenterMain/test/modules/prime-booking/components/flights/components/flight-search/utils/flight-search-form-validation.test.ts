import {
  getPassengerCount,
  isFormValid,
  validatePassenger,
  validatePassengerCount,
} from '@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-form-validation'
import {
  getAvailableDiscountCodes,
  getAvailableLoyaltyPrograms,
  getAvailablePassengerTypes,
} from '@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-data-utils'
import type {
  AdditionalPassengerData,
  FlightSearchFormData,
} from '@/modules/prime-booking/components/flights/components/flight-search/models/flight-search.model'

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (_key: string, fallback: string) => fallback,
  }),
}))

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-data-utils', () => ({
  getAvailablePassengerTypes: jest.fn(),
  getAvailableDiscountCodes: jest.fn(),
  getAvailablePromocodes: jest.fn(),
  getAvailableLoyaltyPrograms: jest.fn(),
}))

const passengerTypes = [
  { name: 'Adult (ADT)', code: 'ADT', count: 9 },
  { name: 'Child (CHD)', code: 'CHD', count: 8 },
  { name: 'Infant (INF)', code: 'INF', count: 4 },
  { name: 'Infant Seat (INS)', code: 'INS', count: 4 },
]

const searchPanelData = {
  passengertypes: passengerTypes,
  countries: [{ countrycode: 'US' }],
}

const baseSearch: FlightSearchFormData = {
  from: 'JFK',
  to: 'LAX',
  departureDate: '2026-10-01',
  returnDate: '2026-10-10',
  classTypes: ['Economy'],
  promoCode: '',
  guestType: 'Adult (ADT)',
  count: 1,
  loyaltyProgram: '',
  memberId: '',
  discountCode: '',
  isMulticity: false,
  isRoundTrip: true,
}

const passenger = (
  guestType: string,
  count: number,
  overrides: Partial<AdditionalPassengerData> = {},
): AdditionalPassengerData => ({
  guestType,
  count,
  discountCode: '',
  loyaltyProgram: '',
  memberId: '',
  ...overrides,
})

describe('flight-search-form-validation', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(getAvailablePassengerTypes as jest.Mock).mockReturnValue(passengerTypes)
    ;(getAvailableLoyaltyPrograms as jest.Mock).mockReturnValue([{ code: 'UA' }])
    ;(getAvailableDiscountCodes as jest.Mock).mockReturnValue([{ code: 'DISC' }])
  })

  describe('validatePassenger', () => {
    it('does not validate without passenger configuration', () => {
      expect(validatePassenger('Child (CHD)', {}, baseSearch, [])).toEqual([])
    })

    it('does not validate when the adult passenger type is unavailable', () => {
      ;(getAvailablePassengerTypes as jest.Mock).mockReturnValue([{ name: 'Child', code: 'CHD' }])

      expect(validatePassenger('Child', searchPanelData, baseSearch, [])).toEqual([])
    })

    it('requires an adult when selecting a non-adult type', () => {
      const search = { ...baseSearch, guestType: 'Child (CHD)' }

      expect(validatePassenger('Child (CHD)', searchPanelData, search, [
        passenger('Infant (INF)', 1),
      ])).toEqual([{
        condition: true,
        message: 'At least one adult is required',
      }])
    })

    it('accepts a non-adult when an additional adult exists', () => {
      const search = { ...baseSearch, guestType: 'Child (CHD)' }

      expect(validatePassenger('Child (CHD)', searchPanelData, search, [
        passenger('Adult (ADT)', 2),
      ])[0].condition).toBe(false)
    })
  })

  describe('validatePassengerCount', () => {
    it('does not validate without passenger configuration', () => {
      expect(validatePassengerCount(1, 'Adult (ADT)', {}, baseSearch, [])).toEqual([])
    })

    it('does not validate without both required API types', () => {
      ;(getAvailablePassengerTypes as jest.Mock).mockReturnValue(passengerTypes.slice(0, 1))

      expect(validatePassengerCount(1, 'Adult (ADT)', searchPanelData, baseSearch, []))
        .toEqual([])
    })

    it('flags more than nine capped passengers', () => {
      const result = validatePassengerCount(1, 'Child (CHD)', searchPanelData, {
        ...baseSearch,
        count: 8,
      }, [passenger('Child (CHD)', 2)])

      expect(result[0]).toMatchObject({ condition: true })
      expect(result[0].message).toContain('maximum of 9')
    })

    it('excludes lap infants from the nine-passenger cap', () => {
      const result = validatePassengerCount(1, 'Infant (INF)', searchPanelData, {
        ...baseSearch,
        count: 9,
      }, [passenger('Infant (INF)', 1)])

      expect(result[0].condition).toBe(false)
    })

    it('flags more lap infants than adults', () => {
      const result = validatePassengerCount(2, 'Infant (INF)', searchPanelData, baseSearch, [
        passenger('Infant (INF)', 2),
      ])

      expect(result[1].condition).toBe(true)
      expect(result[1].message).toContain('one infant seat')
    })

    it('accepts one lap infant per adult', () => {
      const result = validatePassengerCount(1, 'Infant (INF)', searchPanelData, {
        ...baseSearch,
        count: 2,
      }, [passenger('Infant (INF)', 2)])

      expect(result[1].condition).toBe(false)
    })
  })

  describe('getPassengerCount', () => {
    it('returns zero without passenger configuration', () => {
      expect(getPassengerCount({}, 'Adult (ADT)', 1, 'Adult (ADT)', [])).toBe(0)
    })

    it('uses API limits and remaining capped capacity', () => {
      expect(getPassengerCount(searchPanelData, 'Child (CHD)', 2, 'Adult (ADT)', [
        passenger('Child (CHD)', 3),
      ])).toBe(4)
    })

    it('excludes the main passenger while editing it', () => {
      expect(getPassengerCount(
        searchPanelData,
        'Child (CHD)',
        7,
        'Adult (ADT)',
        [passenger('Child (CHD)', 1)],
        undefined,
        true,
      )).toBe(8)
    })

    it('excludes the current additional passenger while editing it', () => {
      expect(getPassengerCount(
        searchPanelData,
        'Child (CHD)',
        2,
        'Adult (ADT)',
        [passenger('Child (CHD)', 5), passenger('Infant (INF)', 1)],
        0,
      )).toBe(7)
    })

    it('caps lap infants by the current adult count', () => {
      expect(getPassengerCount(searchPanelData, 'Infant (INF)', 2, 'Adult (ADT)', [
        passenger('Adult (ADT)', 2),
      ])).toBe(4)
    })

    it('subtracts the main adult while changing the main passenger to infant', () => {
      expect(getPassengerCount(
        searchPanelData,
        'Infant (INF)',
        2,
        'Adult (ADT)',
        [passenger('Adult (ADT)', 1)],
        undefined,
        true,
      )).toBe(1)
    })

    it('subtracts the current additional adult from the infant limit', () => {
      expect(getPassengerCount(
        searchPanelData,
        'Infant (INF)',
        2,
        'Adult (ADT)',
        [passenger('Adult (ADT)', 3)],
        0,
      )).toBe(2)
    })

    it('uses the fallback limit for an unknown passenger type', () => {
      expect(getPassengerCount(searchPanelData, 'Unknown', 1, 'Adult (ADT)', [])).toBe(8)
    })
  })

  describe('isFormValid', () => {
    const locationValidator = jest.fn(() => true)

    beforeEach(() => {
      locationValidator.mockClear()
      locationValidator.mockReturnValue(true)
    })

    it('accepts a complete round trip and delegates location validation', () => {
      expect(isFormValid(baseSearch, [], searchPanelData, locationValidator)).toBe(true)
      expect(locationValidator).toHaveBeenCalledWith(
        expect.objectContaining({ from: 'JFK', to: 'LAX' }),
        searchPanelData.countries,
      )
    })

    it('accepts a complete one-way trip without a return date', () => {
      expect(isFormValid({
        ...baseSearch,
        isRoundTrip: false,
        returnDate: '',
      }, [], searchPanelData, locationValidator)).toBe(true)
    })

    it.each([
      ['missing origin', { from: '' }],
      ['missing destination', { to: '' }],
      ['missing departure date', { departureDate: '' }],
      ['no cabin classes', { classTypes: [] }],
      ['too many cabin classes', { classTypes: ['A', 'B', 'C', 'D'] }],
      ['missing round-trip return date', { returnDate: '' }],
    ])('rejects %s', (_name, overrides) => {
      expect(isFormValid({ ...baseSearch, ...overrides }, [], searchPanelData, locationValidator))
        .toBe(false)
    })

    it.each([
      ['loyalty without member ID', { loyaltyProgram: 'UA' }],
      ['member ID without loyalty', { memberId: '123' }],
      ['unknown loyalty', { loyaltyProgram: 'BAD', memberId: '123' }],
      ['unknown discount', { discountCode: 'BAD' }],
    ])('rejects main passenger with %s', (_name, overrides) => {
      expect(isFormValid({ ...baseSearch, ...overrides }, [], searchPanelData, locationValidator))
        .toBe(false)
    })

    it.each([
      passenger('Child (CHD)', 1, { loyaltyProgram: 'UA' }),
      passenger('Child (CHD)', 1, { memberId: '123' }),
      passenger('Child (CHD)', 1, { loyaltyProgram: 'BAD', memberId: '123' }),
      passenger('Child (CHD)', 1, { discountCode: 'BAD' }),
    ])('rejects invalid additional passenger data', (additionalPassenger) => {
      expect(isFormValid(baseSearch, [additionalPassenger], searchPanelData, locationValidator))
        .toBe(false)
    })

    it('rejects a search without an adult', () => {
      expect(isFormValid({ ...baseSearch, guestType: 'Child (CHD)' }, [], searchPanelData, locationValidator))
        .toBe(false)
    })

    it('rejects more than nine capped passengers', () => {
      expect(isFormValid({ ...baseSearch, count: 9 }, [
        passenger('Child (CHD)', 1),
      ], searchPanelData, locationValidator)).toBe(false)
    })

    it('rejects more lap infants than adults', () => {
      expect(isFormValid(baseSearch, [
        passenger('Infant (INF)', 2),
      ], searchPanelData, locationValidator)).toBe(false)
    })

    it('returns the delegated location validation result', () => {
      locationValidator.mockReturnValue(false)

      expect(isFormValid(baseSearch, [], searchPanelData, locationValidator)).toBe(false)
    })

    it('does not delegate when countries are unavailable', () => {
      expect(isFormValid(baseSearch, [], { passengertypes: passengerTypes }, locationValidator))
        .toBe(true)
      expect(locationValidator).not.toHaveBeenCalled()
    })
  })
})