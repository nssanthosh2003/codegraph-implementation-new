import {
  checkServiceAvailabilityForTheFlight,
  getLabelFromValue,
  getValueFromLabel,
  getValuesFromLabels,
  GetPassengersFieldProps,
  GetServicesFieldProps,
  getZeroedNumbers,
} from '@/modules/prime-booking/components/ancillaries/utils/ancillaryHeaders.utils'

const buildOptions = () => [
  { label: 'John Doe', value: 'P1' },
  { label: 'Jane Doe', value: 'P2' },
  { label: 'Baby Doe', value: 'P3' },
]

const buildPassengers = () => [
  {
    id: 'P1',
    passengerType: 'ADT',
    personalDetails: { firstName: 'John', lastName: 'Doe', title: 'Mr' },
  },
  {
    id: 'P2',
    passengerType: 'CHD',
    personalDetails: { firstName: 'Jane', lastName: 'Doe', title: 'Miss' },
  },
  {
    id: 'P3',
    passengerType: 'INF',
    personalDetails: { firstName: 'Baby', lastName: 'Doe', title: 'Master' },
  },
]

describe('AncillaryHeaders utils', () => {
  describe('getLabelFromValue', () => {
    it('returns the matching label', () => {
      expect(getLabelFromValue(buildOptions(), 'P1')).toBe('John Doe')
    })

    it('returns an empty string when the value is missing', () => {
      expect(getLabelFromValue(buildOptions(), 'P999')).toBe('')
    })
  })

  describe('getValueFromLabel', () => {
    it('returns the matching value', () => {
      expect(getValueFromLabel(buildOptions(), 'Jane Doe')).toBe('P2')
    })

    it('returns an empty string when the label is missing', () => {
      expect(getValueFromLabel(buildOptions(), 'Unknown')).toBe('')
    })
  })

  describe('getValuesFromLabels', () => {
    it('maps a list of labels to values', () => {
      expect(getValuesFromLabels(buildOptions(), ['John Doe', 'Jane Doe'])).toEqual(['P1', 'P2'])
    })

    it('keeps empty strings for labels that are not found', () => {
      expect(getValuesFromLabels(buildOptions(), ['Unknown'])).toEqual([''])
    })
  })

  describe('GetPassengersFieldProps', () => {
    it('filters out INF passengers', () => {
      const result = GetPassengersFieldProps(buildPassengers() as any)

      expect(result).toHaveLength(2)
      expect(result.find((item) => item.value === 'P3')).toBeUndefined()
    })

    it('formats passenger labels from first and last name', () => {
      expect(GetPassengersFieldProps(buildPassengers() as any)[0]).toEqual({
        label: 'John Doe',
        value: 'P1',
      })
    })
  })

  describe('GetServicesFieldProps', () => {
    it('maps service types to label/value pairs', () => {
      expect(GetServicesFieldProps(['Meals', 'Baggage'])).toEqual([
        { label: 'Meals', value: 'Meals' },
        { label: 'Baggage', value: 'Baggage' },
      ])
    })
  })

  describe('checkServiceAvailabilityForTheFlight', () => {
    const flight = { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' } as any

    it('reads availability using flightId for segment level services', () => {
      expect(
        checkServiceAvailabilityForTheFlight('Meals', 'Segment', flight, {
          F1: { Meals: true },
        } as any),
      ).toBe(true)
    })

    it('reads availability using boundIndex for bound level services', () => {
      expect(
        checkServiceAvailabilityForTheFlight('Baggage', 'Bound', flight, {
          0: { Baggage: false },
        } as any),
      ).toBe(false)
    })

    it('returns false and warns when availability is missing', () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined)

      expect(
        checkServiceAvailabilityForTheFlight('Wifi', 'Segment', flight, {} as any),
      ).toBe(false)
      expect(warnSpy).toHaveBeenCalled()

      warnSpy.mockRestore()
    })
  })

  describe('getZeroedNumbers', () => {
    it('pads single digit numbers', () => {
      expect(getZeroedNumbers(5)).toBe('05')
    })

    it('keeps double digit numbers unchanged', () => {
      expect(getZeroedNumbers(12)).toBe('12')
    })
  })
})