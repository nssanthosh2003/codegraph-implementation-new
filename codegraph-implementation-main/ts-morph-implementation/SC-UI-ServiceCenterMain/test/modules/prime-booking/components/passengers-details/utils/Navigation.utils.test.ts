import {
  getPassengerDisplayName,
  getPassengerTypeAndSequence,
  shouldShowNavigationTabs,
  organizePassengersByType,
  createThrottledScrollHandler,
  createScrollNavigationHandler,
  createScrollEventHandler,
  createTabClickHandler,
  handleNavigationTabClick,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils'
import type { PassengerData } from '../../../../../../src/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/config/DynamicPassengers.config.impl', () => ({
  dynamicPassengerConfig: {
    getFieldConfig: (code: string) => {
      const map: Record<string, { typeName: string }> = {
        ADT: { typeName: 'Adult (ADT)' },
        CHD: { typeName: 'Child (CHD)' },
        INF: { typeName: 'Infant (INF)' },
        C15: { typeName: 'Child 12-15 (C15)' },
        INS: { typeName: 'Infant With Seat (INS)' },
      }
      return map[code]
    },
  },
}))

const makePassenger = (id: string, type: string, firstName = '', lastName = ''): PassengerData => ({
  id,
  typeIndex: 0,
  passengerType: type,
  isSecureFlight: false,
  personalDetails: { title: '', firstName, lastName, gender: '', dob: undefined, memberId: '', loyaltyProgram: '', associationId: '' },
})

describe('Navigation.utils', () => {
  // ── getPassengerDisplayName ───────────────────────────────────────────────
  describe('getPassengerDisplayName', () => {
    it('returns "firstName lastName" when both are non-empty', () => {
      const p = makePassenger('p1', 'ADT', 'John', 'Doe')
      expect(getPassengerDisplayName(p, 'Adult', 1)).toBe('John Doe')
    })

    it('returns "type sequence" when firstName is empty', () => {
      const p = makePassenger('p1', 'ADT', '', 'Doe')
      expect(getPassengerDisplayName(p, 'Adult', 1)).toBe('Adult 1')
    })

    it('returns "type sequence" when lastName is empty', () => {
      const p = makePassenger('p1', 'ADT', 'John', '')
      expect(getPassengerDisplayName(p, 'Adult', 1)).toBe('Adult 1')
    })

    it('returns "type sequence" when both names are empty', () => {
      const p = makePassenger('p1', 'ADT')
      expect(getPassengerDisplayName(p, 'Child', 2)).toBe('Child 2')
    })

    it('returns "type sequence" when names are whitespace only', () => {
      const p = makePassenger('p1', 'ADT', '  ', '  ')
      expect(getPassengerDisplayName(p, 'Adult', 1)).toBe('Adult 1')
    })

    it('capitalizes mixed-case names', () => {
      const p = makePassenger('p1', 'ADT', 'jOhN', 'doE')
      expect(getPassengerDisplayName(p, 'Adult', 1)).toBe('John Doe')
    })
  })

  describe('getPassengerShortDisplayName', () => {
    it('returns shortened name when first and last names exist', () => {
      const { getPassengerShortDisplayName } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      expect(getPassengerShortDisplayName(makePassenger('p1', 'ADT', 'john', 'doe'), 'Adult', 1)).toBe('John D...')
    })

    it('falls back to type and sequence when a name is missing', () => {
      const { getPassengerShortDisplayName } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      expect(getPassengerShortDisplayName(makePassenger('p1', 'ADT', 'john', ''), 'Adult', 1)).toBe('Adult 1')
    })
  })

  // ── getPassengerTypeAndSequence ───────────────────────────────────────────
  describe('getPassengerTypeAndSequence', () => {
    const adults = [makePassenger('a1', 'ADT'), makePassenger('a2', 'ADT')]
    const children = [makePassenger('c1', 'CHD')]
    const infants = [makePassenger('i1', 'INF')]
    const youths = [makePassenger('y1', 'C15')]
    const infantsWithSeat = [makePassenger('is1', 'INS')]

    it('returns Adult type and correct sequence for ADT', () => {
      const { type, sequence } = getPassengerTypeAndSequence(adults[1], adults, children, infants, youths, infantsWithSeat)
      expect(type).toBe('Adult (ADT)')
      expect(sequence).toBe(2)
    })

    it('returns Child type and sequence for CHD', () => {
      const { type, sequence } = getPassengerTypeAndSequence(children[0], adults, children, infants, youths, infantsWithSeat)
      expect(type).toBe('Child (CHD)')
      expect(sequence).toBe(1)
    })

    it('returns Infant type and sequence for INF', () => {
      const { type, sequence } = getPassengerTypeAndSequence(infants[0], adults, children, infants, youths, infantsWithSeat)
      expect(type).toBe('Infant (INF)')
      expect(sequence).toBe(1)
    })

    it('returns Youth type and sequence for C15', () => {
      const { type, sequence } = getPassengerTypeAndSequence(youths[0], adults, children, infants, youths, infantsWithSeat)
      expect(type).toBe('Child 12-15 (C15)')
      expect(sequence).toBe(1)
    })

    it('returns Infant With Seat type and sequence for INS', () => {
      const { type, sequence } = getPassengerTypeAndSequence(infantsWithSeat[0], adults, children, infants, youths, infantsWithSeat)
      expect(type).toBe('Infant With Seat (INS)')
      expect(sequence).toBe(1)
    })

    it('returns Passenger type for unknown type code', () => {
      const unknown = makePassenger('u1', 'UNKNOWN')
      const { type } = getPassengerTypeAndSequence(unknown, adults, children, infants, youths, infantsWithSeat)
      expect(type).toBe('Passenger')
    })
  })

  // ── shouldShowNavigationTabs ──────────────────────────────────────────────
  describe('shouldShowNavigationTabs', () => {
    const p = makePassenger('p1', 'ADT')

    it('returns false for single passenger', () => {
      expect(shouldShowNavigationTabs([p], [], [], [], [])).toBe(false)
    })

    it('returns true for two adults', () => {
      expect(shouldShowNavigationTabs([p, p], [], [], [], [])).toBe(true)
    })

    it('returns true for one adult and one child', () => {
      expect(shouldShowNavigationTabs([p], [makePassenger('c1', 'CHD')], [], [], [])).toBe(true)
    })

    it('returns false for empty arrays', () => {
      expect(shouldShowNavigationTabs([], [], [], [], [])).toBe(false)
    })
  })

  // ── organizePassengersByType ──────────────────────────────────────────────
  describe('organizePassengersByType', () => {
    it('correctly separates passengers by type', () => {
      const passengers = [
        makePassenger('a1', 'ADT'),
        makePassenger('c1', 'CHD'),
        makePassenger('i1', 'INF'),
        makePassenger('y1', 'C15'),
        makePassenger('is1', 'INS'),
      ]
      const result = organizePassengersByType(passengers)
      expect(result.adults).toHaveLength(1)
      expect(result.children).toHaveLength(1)
      expect(result.infants).toHaveLength(1)
      expect(result.youths).toHaveLength(1)
      expect(result.infantsWithSeat).toHaveLength(1)
    })

    it('returns empty arrays for empty input', () => {
      const result = organizePassengersByType([])
      expect(result.adults).toHaveLength(0)
      expect(result.children).toHaveLength(0)
    })

    it('groups multiple passengers of same type together', () => {
      const passengers = [makePassenger('a1', 'ADT'), makePassenger('a2', 'ADT')]
      expect(organizePassengersByType(passengers).adults).toHaveLength(2)
    })
  })

  // ── createThrottledScrollHandler ──────────────────────────────────────────
  describe('createThrottledScrollHandler', () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())

    it('calls callback immediately on first invocation', () => {
      const cb = jest.fn()
      const throttled = createThrottledScrollHandler(cb, 100)
      throttled()
      expect(cb).toHaveBeenCalledTimes(1)
    })

    it('does not call callback again within delay window', () => {
      const cb = jest.fn()
      const throttled = createThrottledScrollHandler(cb, 100)
      throttled()
      throttled()
      expect(cb).toHaveBeenCalledTimes(1)
    })

    it('calls callback again after delay has elapsed', () => {
      const cb = jest.fn()
      const throttled = createThrottledScrollHandler(cb, 100)
      throttled()
      jest.advanceTimersByTime(150)
      throttled()
      expect(cb).toHaveBeenCalledTimes(2)
    })

    it('schedules a deferred call when invoked within delay window', () => {
      const cb = jest.fn()
      const throttled = createThrottledScrollHandler(cb, 100)
      throttled()
      throttled() // within window — schedules deferred
      jest.advanceTimersByTime(200)
      expect(cb).toHaveBeenCalledTimes(2)
    })
  })

  // ── scrollToPassengerForm ─────────────────────────────────────────────────
  describe('scrollToPassengerForm', () => {
    it('does nothing when scrollContainerRef is null', () => {
      const { scrollToPassengerForm } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      const mockEl = document.createElement('div')
      const refs = { current: { p1: mockEl } }
      expect(() => scrollToPassengerForm('p1', refs, { current: null })).not.toThrow()
    })

    it('does nothing when target element is not in refs', () => {
      const { scrollToPassengerForm } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      const container = document.createElement('div')
      const refs = { current: {} as Record<string, HTMLDivElement | null> }
      expect(() => scrollToPassengerForm('p1', refs, { current: container })).not.toThrow()
    })

    it('calls scrollTo on container when both refs are valid', () => {
      const { scrollToPassengerForm } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      const container = document.createElement('div')
      const target = document.createElement('div')
      const scrollToMock = jest.fn()
      container.scrollTo = scrollToMock
      Object.defineProperty(container, 'scrollHeight', { value: 1000, configurable: true })
      Object.defineProperty(container, 'clientHeight', { value: 500, configurable: true })
      const refs = { current: { p1: target } }
      scrollToPassengerForm('p1', refs, { current: container })
      expect(scrollToMock).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }))
    })

    it('clamps desiredScrollTop to 0 when calculated value is negative', () => {
      const { scrollToPassengerForm } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      const container = document.createElement('div')
      const target = document.createElement('div')
      const scrollToMock = jest.fn()
      container.scrollTo = scrollToMock
      Object.defineProperty(container, 'scrollHeight', { value: 100, configurable: true })
      Object.defineProperty(container, 'clientHeight', { value: 500, configurable: true })
      Object.defineProperty(container, 'scrollTop', { value: 0, configurable: true })
      jest.spyOn(container, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 500, left: 0, right: 100, width: 100, height: 500 } as DOMRect)
      jest.spyOn(target, 'getBoundingClientRect').mockReturnValue({ top: -200, bottom: 0, left: 0, right: 100, width: 100, height: 200 } as DOMRect)
      const refs = { current: { p1: target } }
      scrollToPassengerForm('p1', refs, { current: container })
      expect(scrollToMock).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }))
    })
  })

  // ── detectActivePassengerFromScroll ───────────────────────────────────────
  describe('detectActivePassengerFromScroll', () => {
    it('returns null when scrollContainerRef is null', () => {
      const { detectActivePassengerFromScroll } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      expect(detectActivePassengerFromScroll(['p1'], { current: {} }, { current: null })).toBeNull()
    })

    it('returns null when passengerIds is empty', () => {
      const { detectActivePassengerFromScroll } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      const container = document.createElement('div')
      expect(detectActivePassengerFromScroll([], { current: {} }, { current: container })).toBeNull()
    })

    it('returns null when no element is sufficiently visible', () => {
      const { detectActivePassengerFromScroll } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      const container = document.createElement('div')
      Object.defineProperty(container, 'scrollTop', { value: 0, configurable: true })
      Object.defineProperty(container, 'scrollHeight', { value: 500, configurable: true })
      Object.defineProperty(container, 'clientHeight', { value: 500, configurable: true })
      const el = document.createElement('div')
      const refs = { current: { p1: el } }
      const result = detectActivePassengerFromScroll(['p1'], refs, { current: container }, 100)
      expect(result).toBeNull()
    })

    it('returns last passenger id when near bottom with multiple passengers', () => {
      const { detectActivePassengerFromScroll } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      const container = document.createElement('div')
      Object.defineProperty(container, 'scrollTop', { value: 900, configurable: true })
      Object.defineProperty(container, 'scrollHeight', { value: 1000, configurable: true })
      Object.defineProperty(container, 'clientHeight', { value: 100, configurable: true })
      const el1 = document.createElement('div')
      const el2 = document.createElement('div')
      jest.spyOn(el2, 'getBoundingClientRect').mockReturnValue({ top: 50, bottom: 150, left: 0, right: 100, width: 100, height: 100 } as DOMRect)
      jest.spyOn(container, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 200, left: 0, right: 100, width: 100, height: 200 } as DOMRect)
      const refs = { current: { p1: el1, p2: el2 } }
      const result = detectActivePassengerFromScroll(['p1', 'p2'], refs, { current: container }, 0)
      expect(result).toBe('p2')
    })

    it('returns the passenger id when element is sufficiently visible', () => {
      const { detectActivePassengerFromScroll } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      const container = document.createElement('div')
      Object.defineProperty(container, 'scrollTop', { value: 0, configurable: true })
      Object.defineProperty(container, 'scrollHeight', { value: 1000, configurable: true })
      Object.defineProperty(container, 'clientHeight', { value: 500, configurable: true })
      jest.spyOn(container, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 500, left: 0, right: 100, width: 100, height: 500 } as DOMRect)
      const el = document.createElement('div')
      jest.spyOn(el, 'getBoundingClientRect').mockReturnValue({ top: 50, bottom: 350, left: 0, right: 100, width: 100, height: 300 } as DOMRect)
      const refs = { current: { p1: el } }
      const result = detectActivePassengerFromScroll(['p1'], refs, { current: container }, 0)
      expect(result).toBe('p1')
    })

    it('returns the most visible passenger when multiple are visible', () => {
      const { detectActivePassengerFromScroll } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      const container = document.createElement('div')
      Object.defineProperty(container, 'scrollTop', { value: 0, configurable: true })
      Object.defineProperty(container, 'scrollHeight', { value: 1000, configurable: true })
      Object.defineProperty(container, 'clientHeight', { value: 500, configurable: true })
      jest.spyOn(container, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 500, left: 0, right: 100, width: 100, height: 500 } as DOMRect)
      const el1 = document.createElement('div')
      const el2 = document.createElement('div')
      jest.spyOn(el1, 'getBoundingClientRect').mockReturnValue({ top: 50, bottom: 150, left: 0, right: 100, width: 100, height: 200 } as DOMRect)
      jest.spyOn(el2, 'getBoundingClientRect').mockReturnValue({ top: 50, bottom: 350, left: 0, right: 100, width: 100, height: 300 } as DOMRect)
      const refs = { current: { p1: el1, p2: el2 } }
      const result = detectActivePassengerFromScroll(['p1', 'p2'], refs, { current: container }, 0)
      expect(result).toBe('p2')
    })
  })

  // ── createScrollNavigationHandler ────────────────────────────────────────
  describe('createScrollNavigationHandler', () => {
    it('returns a function', () => {
      const handler = createScrollNavigationHandler([], { current: {} }, { current: null }, '', false, jest.fn())
      expect(typeof handler).toBe('function')
    })

    it('does not call setActiveTab when scrollContainerRef is null', () => {
      const setActiveTab = jest.fn()
      const handler = createScrollNavigationHandler([makePassenger('p1', 'ADT')], { current: { p1: null } }, { current: null }, '', true, setActiveTab)
      handler()
      expect(setActiveTab).not.toHaveBeenCalled()
    })

    it('does not call setActiveTab when isUserScrolling is false', () => {
      const setActiveTab = jest.fn()
      const container = document.createElement('div')
      const handler = createScrollNavigationHandler([makePassenger('p1', 'ADT')], { current: { p1: null } }, { current: container }, '', false, setActiveTab)
      handler()
      expect(setActiveTab).not.toHaveBeenCalled()
    })

    it('does not call setActiveTab when detected passenger equals activeTab', () => {
      const setActiveTab = jest.fn()
      const container = document.createElement('div')
      const handler = createScrollNavigationHandler([makePassenger('p1', 'ADT')], { current: { p1: null } }, { current: container }, 'p1', true, setActiveTab)
      handler()
      expect(setActiveTab).not.toHaveBeenCalled()
    })

    it('calls setActiveTab when a different passenger is detected during user scrolling', () => {
      const { createScrollNavigationHandler } = require('../../../../../../src/modules/prime-booking/components/passengers-details/utils/Navigation.utils')
      const setActiveTab = jest.fn()
      const container = document.createElement('div')
      Object.defineProperty(container, 'scrollTop', { value: 0, configurable: true })
      Object.defineProperty(container, 'scrollHeight', { value: 1000, configurable: true })
      Object.defineProperty(container, 'clientHeight', { value: 500, configurable: true })
      jest.spyOn(container, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 500, left: 0, right: 100, width: 100, height: 500 } as DOMRect)
      const el = document.createElement('div')
      jest.spyOn(el, 'getBoundingClientRect').mockReturnValue({ top: 50, bottom: 350, left: 0, right: 100, width: 100, height: 300 } as DOMRect)
      const handler = createScrollNavigationHandler([makePassenger('p1', 'ADT')], { current: { p1: el } }, { current: container }, 'other', true, setActiveTab)
      handler()
      expect(setActiveTab).toHaveBeenCalledWith('p1')
    })
  })

  // ── handleNavigationTabClick ──────────────────────────────────────────────
  describe('handleNavigationTabClick', () => {
    it('calls setActiveTab with the passengerId', () => {
      const setActiveTab = jest.fn()
      handleNavigationTabClick('p1', setActiveTab, { current: {} }, { current: null })
      expect(setActiveTab).toHaveBeenCalledWith('p1')
    })
  })

  // ── createTabClickHandler ─────────────────────────────────────────────────
  describe('createTabClickHandler', () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())

    it('returns a function', () => {
      const handler = createTabClickHandler(jest.fn(), { current: {} }, { current: null }, jest.fn())
      expect(typeof handler).toBe('function')
    })

    it('calls setIsUserScrolling(false) immediately on click', () => {
      const setIsUserScrolling = jest.fn()
      const handler = createTabClickHandler(jest.fn(), { current: {} }, { current: null }, setIsUserScrolling)
      handler('p1')
      expect(setIsUserScrolling).toHaveBeenCalledWith(false)
    })

    it('calls setActiveTab with the passengerId', () => {
      const setActiveTab = jest.fn()
      const handler = createTabClickHandler(setActiveTab, { current: {} }, { current: null }, jest.fn())
      handler('p1')
      expect(setActiveTab).toHaveBeenCalledWith('p1')
    })

    it('re-enables scrolling after 500ms', () => {
      const setIsUserScrolling = jest.fn()
      const handler = createTabClickHandler(jest.fn(), { current: {} }, { current: null }, setIsUserScrolling)
      handler('p1')
      jest.advanceTimersByTime(500)
      expect(setIsUserScrolling).toHaveBeenCalledWith(true)
    })
  })

  // ── createScrollEventHandler ──────────────────────────────────────────────
  describe('createScrollEventHandler', () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())

    it('returns a function', () => {
      const scrollTimeoutRef = { current: undefined as NodeJS.Timeout | undefined }
      const handler = createScrollEventHandler(jest.fn(), scrollTimeoutRef, jest.fn())
      expect(typeof handler).toBe('function')
    })

    it('calls setIsUserScrolling(true) immediately', () => {
      const setIsUserScrolling = jest.fn()
      const scrollTimeoutRef = { current: undefined as NodeJS.Timeout | undefined }
      const handler = createScrollEventHandler(jest.fn(), scrollTimeoutRef, setIsUserScrolling)
      handler()
      expect(setIsUserScrolling).toHaveBeenCalledWith(true)
    })

    it('calls scrollNavigationHandler', () => {
      const scrollNavigationHandler = jest.fn()
      const scrollTimeoutRef = { current: undefined as NodeJS.Timeout | undefined }
      const handler = createScrollEventHandler(scrollNavigationHandler, scrollTimeoutRef, jest.fn())
      handler()
      expect(scrollNavigationHandler).toHaveBeenCalled()
    })

    it('calls setIsUserScrolling(false) after 150ms', () => {
      const setIsUserScrolling = jest.fn()
      const scrollTimeoutRef = { current: undefined as NodeJS.Timeout | undefined }
      const handler = createScrollEventHandler(jest.fn(), scrollTimeoutRef, setIsUserScrolling)
      handler()
      jest.advanceTimersByTime(150)
      expect(setIsUserScrolling).toHaveBeenCalledWith(false)
    })

    it('clears previous timeout on repeated calls', () => {
      const setIsUserScrolling = jest.fn()
      const scrollTimeoutRef = { current: undefined as NodeJS.Timeout | undefined }
      const handler = createScrollEventHandler(jest.fn(), scrollTimeoutRef, setIsUserScrolling)
      handler()
      handler()
      jest.advanceTimersByTime(150)
      const falseCalls = setIsUserScrolling.mock.calls.filter(c => c[0] === false)
      expect(falseCalls).toHaveLength(1)
    })
  })
})
