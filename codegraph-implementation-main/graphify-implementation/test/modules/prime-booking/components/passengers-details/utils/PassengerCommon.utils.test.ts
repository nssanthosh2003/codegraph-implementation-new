// ─── PassengerCommon.utils ────────────────────────────────────────────────────
import {
  getErrorScenario,
  isFieldValid,
  isRequiredFieldValid,
  validateDateOfBirth,
  getValueFromAllowedValues,
  getNameFromAllowedValues,
  getValuesFromAllowedValues,
  getNamesFromAllowedValues,
  getMultiValueErrorScenario,
  getSelectedValue,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerCommon.utils'
import { PassengerErrorType } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

const alwaysPass = (_: string): [boolean, string?] => [true]
const alwaysFail = (_: string): [boolean, string?] => [false, 'error msg']
const allowedValues = [
  { name: 'Mr', value: 'mr' },
  { name: 'Ms', value: 'ms' },
]

describe('PassengerCommon.utils', () => {
  // ── getErrorScenario ──────────────────────────────────────────────────────
  describe('getErrorScenario', () => {
    it('returns condition:false when validator passes', () => {
      const result = getErrorScenario([alwaysPass])('John')
      expect(result[0].condition).toBe(false)
    })

    it('returns condition:true when validator fails', () => {
      const result = getErrorScenario([alwaysFail])('bad')
      expect(result[0].condition).toBe(true)
      expect(result[0].message).toBe('error msg')
    })

    it('forces condition:true when errorStatus is INITIAL', () => {
      const result = getErrorScenario([alwaysPass])('John', PassengerErrorType.INITIAL)
      expect(result[0].condition).toBe(true)
      expect(result[0].message).toBe('')
    })

    it('handles multiple validators', () => {
      const result = getErrorScenario([alwaysPass, alwaysFail])('x')
      expect(result).toHaveLength(2)
      expect(result[0].condition).toBe(false)
      expect(result[1].condition).toBe(true)
    })
  })

  // ── getMultiValueErrorScenario ────────────────────────────────────────────
  describe('getMultiValueErrorScenario', () => {
    it('maps each value through each validator', () => {
      const result = getMultiValueErrorScenario([alwaysFail])(['a', 'b'])
      expect(result).toHaveLength(2)
      expect(result.every(r => r.condition)).toBe(true)
    })

    it('returns empty array for empty values', () => {
      expect(getMultiValueErrorScenario([alwaysPass])([])).toEqual([])
    })
  })

  // ── isFieldValid ──────────────────────────────────────────────────────────
  describe('isFieldValid', () => {
    it('returns true when no error conditions are true', () => {
      expect(isFieldValid('x', [{ condition: false, message: '' }])).toBe(true)
    })

    it('returns false when any error condition is true', () => {
      expect(isFieldValid('x', [{ condition: true, message: 'err' }])).toBe(false)
    })

    it('returns true for empty scenarios array', () => {
      expect(isFieldValid('x', [])).toBe(true)
    })
  })

  // ── isRequiredFieldValid ──────────────────────────────────────────────────
  describe('isRequiredFieldValid', () => {
    it('returns true when field is not required', () => {
      expect(isRequiredFieldValid('', false)).toBe(true)
    })

    it('returns false when required and empty', () => {
      expect(isRequiredFieldValid('', true)).toBe(false)
    })

    it('returns false when required and whitespace only', () => {
      expect(isRequiredFieldValid('   ', true)).toBe(false)
    })

    it('returns true when required and has value', () => {
      expect(isRequiredFieldValid('John', true)).toBe(true)
    })

    it('returns false when required and null', () => {
      expect(isRequiredFieldValid(null, true)).toBe(false)
    })

    it('returns false when required and undefined', () => {
      expect(isRequiredFieldValid(undefined, true)).toBe(false)
    })
  })

  // ── validateDateOfBirth ───────────────────────────────────────────────────
  describe('validateDateOfBirth', () => {
    it('returns true when not required and empty', () => {
      expect(validateDateOfBirth('', false)).toBe(true)
    })

    it('returns false when required and empty', () => {
      expect(validateDateOfBirth('', true)).toBe(false)
    })

    it('returns false for invalid date format', () => {
      expect(validateDateOfBirth('01-01-1990', true)).toBe(false)
    })

    it('returns false for future date', () => {
      expect(validateDateOfBirth('2099-01-01', true)).toBe(false)
    })

    it('returns true for valid past date', () => {
      expect(validateDateOfBirth('1990-06-15', true)).toBe(true)
    })

    it('returns false for age > 150 years', () => {
      expect(validateDateOfBirth('1800-01-01', true)).toBe(false)
    })
  })

  // ── getValueFromAllowedValues ─────────────────────────────────────────────
  describe('getValueFromAllowedValues', () => {
    it('returns matched value for a known name', () => {
      expect(getValueFromAllowedValues('Mr', allowedValues)).toBe('mr')
    })

    it('returns original name when no match found', () => {
      expect(getValueFromAllowedValues('Dr', allowedValues)).toBe('Dr')
    })

    it('returns original name when allowedValues is undefined', () => {
      expect(getValueFromAllowedValues('Mr', undefined)).toBe('Mr')
    })
  })

  // ── getNameFromAllowedValues ──────────────────────────────────────────────
  describe('getNameFromAllowedValues', () => {
    it('returns matched name for a known value', () => {
      expect(getNameFromAllowedValues('mr', allowedValues)).toBe('Mr')
    })

    it('returns original value when no match found', () => {
      expect(getNameFromAllowedValues('dr', allowedValues)).toBe('dr')
    })

    it('returns original value when allowedValues is undefined', () => {
      expect(getNameFromAllowedValues('mr', undefined)).toBe('mr')
    })
  })

  // ── getValuesFromAllowedValues ────────────────────────────────────────────
  describe('getValuesFromAllowedValues', () => {
    it('maps names to values', () => {
      expect(getValuesFromAllowedValues(['Mr', 'Ms'], allowedValues)).toEqual(['mr', 'ms'])
    })

    it('returns original names when allowedValues is undefined', () => {
      expect(getValuesFromAllowedValues(['Mr'], undefined)).toEqual(['Mr'])
    })

    it('returns original name for unmatched entry', () => {
      expect(getValuesFromAllowedValues(['Dr'], allowedValues)).toEqual(['Dr'])
    })
  })

  // ── getNamesFromAllowedValues ─────────────────────────────────────────────
  describe('getNamesFromAllowedValues', () => {
    it('maps values to names', () => {
      expect(getNamesFromAllowedValues(['mr', 'ms'], allowedValues)).toEqual(['Mr', 'Ms'])
    })

    it('returns original values when allowedValues is undefined', () => {
      expect(getNamesFromAllowedValues(['mr'], undefined)).toEqual(['mr'])
    })

    it('returns original value for unmatched entry', () => {
      expect(getNamesFromAllowedValues(['dr'], allowedValues)).toEqual(['dr'])
    })
  })

  // ── getSelectedValue ──────────────────────────────────────────────────────
  describe('getSelectedValue', () => {
    it('returns the value when it is non-empty', () => {
      expect(getSelectedValue('mr', allowedValues)).toBe('mr')
    })

    it('returns first allowedValue when value is empty', () => {
      expect(getSelectedValue('', allowedValues)).toBe('mr')
    })

    it('returns empty string when value is empty and no allowedValues', () => {
      expect(getSelectedValue('', [])).toBe('')
    })

    it('returns empty string when value is undefined and no allowedValues', () => {
      expect(getSelectedValue(undefined, [])).toBe('')
    })
  })
})
