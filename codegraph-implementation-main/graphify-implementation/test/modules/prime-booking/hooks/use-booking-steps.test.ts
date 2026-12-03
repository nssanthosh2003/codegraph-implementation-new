/**
 * useBookingSteps Hook Tests
 * Test suite for booking steps logic
 */
import { renderHook } from '@testing-library/react'
import { useBookingSteps } from '@/modules/prime-booking/hooks/use-booking-steps'

describe('useBookingSteps', () => {
  const defaultProps = {
    hasOrderConfirmation: false,
    cartItemsLength: 1,
    isPaxComplete: false,
    paymentComplete: false,
    isOrderComplete: false,
    locale: 'en'
  }

  describe('Basic Steps', () => {
    it('returns passengers and payment steps by default', () => {
      const { result } = renderHook(() => useBookingSteps(defaultProps))

      expect(result.current).toHaveLength(2)
      expect(result.current[0].key).toBe('passengers')
      expect(result.current[1].key).toBe('payment')
    })

    it('includes order confirmation step when hasOrderConfirmation is true', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          hasOrderConfirmation: true
        })
      )

      expect(result.current).toHaveLength(3)
      expect(result.current[2].key).toBe('order-confirmation')
      expect(result.current[2].isOrderConfirmation).toBe(true)
    })
  })

  describe('Step Completion State', () => {
    it('marks passengers step as complete when isPaxComplete is true', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          isPaxComplete: true
        })
      )

      expect(result.current[0].completed).toBe(true)
    })

    it('marks payment step as complete when paymentComplete is true', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          paymentComplete: true
        })
      )

      expect(result.current[1].completed).toBe(true)
    })

    it('marks order confirmation as complete when isOrderComplete is true', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          hasOrderConfirmation: true,
          isOrderComplete: true
        })
      )

      expect(result.current[2].completed).toBe(true)
    })

    it('handles all steps incomplete', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          hasOrderConfirmation: true
        })
      )

      expect(result.current[0].completed).toBe(false)
      expect(result.current[1].completed).toBe(false)
      expect(result.current[2].completed).toBe(false)
    })

    it('handles all steps complete', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          hasOrderConfirmation: true,
          isPaxComplete: true,
          paymentComplete: true,
          isOrderComplete: true
        })
      )

      expect(result.current[0].completed).toBe(true)
      expect(result.current[1].completed).toBe(true)
      expect(result.current[2].completed).toBe(true)
    })
  })

  describe('Step Locked State', () => {
    it('locks passengers step when cart is empty', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          cartItemsLength: 0
        })
      )

      expect(result.current[0].locked).toBe(true)
    })

    it('unlocks passengers step when cart has items', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          cartItemsLength: 2
        })
      )

      expect(result.current[0].locked).toBe(false)
    })

    it('locks payment step when passengers incomplete', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          isPaxComplete: false
        })
      )

      expect(result.current[1].locked).toBe(true)
    })

    it('unlocks payment step when passengers complete', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          isPaxComplete: true
        })
      )

      expect(result.current[1].locked).toBe(false)
    })

    it('locks order confirmation when payment incomplete', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          hasOrderConfirmation: true,
          paymentComplete: false
        })
      )

      expect(result.current[2].locked).toBe(true)
    })

    it('unlocks order confirmation when payment complete', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          hasOrderConfirmation: true,
          paymentComplete: true
        })
      )

      expect(result.current[2].locked).toBe(false)
    })
  })

  describe('Step Properties', () => {
    it('includes correct titleKey for each step', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          hasOrderConfirmation: true
        })
      )

      expect(result.current[0].titleKey).toBe('passengerDetailsTitle')
      expect(result.current[1].titleKey).toBe('paymentTitle')
      expect(result.current[2].titleKey).toBe('orderConfirmationTitle')
    })

    it('includes correct key for each step', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          hasOrderConfirmation: true
        })
      )

      expect(result.current[0].key).toBe('passengers')
      expect(result.current[1].key).toBe('payment')
      expect(result.current[2].key).toBe('order-confirmation')
    })

    it('marks only order confirmation with isOrderConfirmation flag', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          hasOrderConfirmation: true
        })
      )

      expect(result.current[0].isOrderConfirmation).toBeUndefined()
      expect(result.current[1].isOrderConfirmation).toBeUndefined()
      expect(result.current[2].isOrderConfirmation).toBe(true)
    })
  })

  describe('Hook Memoization', () => {
    it('returns same reference when props unchanged', () => {
      const { result, rerender } = renderHook(() => useBookingSteps(defaultProps))

      const firstResult = result.current
      rerender()
      const secondResult = result.current

      expect(firstResult).toBe(secondResult)
    })

    it('returns new reference when hasOrderConfirmation changes', () => {
      const { result, rerender } = renderHook(
        (props) => useBookingSteps(props),
        { initialProps: defaultProps }
      )

      const firstResult = result.current

      rerender({
        ...defaultProps,
        hasOrderConfirmation: true
      })

      expect(result.current).not.toBe(firstResult)
    })

    it('returns new reference when completion state changes', () => {
      const { result, rerender } = renderHook(
        (props) => useBookingSteps(props),
        { initialProps: defaultProps }
      )

      const firstResult = result.current

      rerender({
        ...defaultProps,
        isPaxComplete: true
      })

      expect(result.current).not.toBe(firstResult)
    })
  })

  describe('Locale Handling', () => {
    it('accepts different locales', () => {
      const { result: enResult } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          locale: 'en'
        })
      )

      const { result: esResult } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          locale: 'es'
        })
      )

      // Locale doesn't affect step structure
      expect(enResult.current).toHaveLength(2)
      expect(esResult.current).toHaveLength(2)
    })
  })

  describe('Edge Cases', () => {
    it('handles negative cart items', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          cartItemsLength: -1
        })
      )

      expect(result.current[0].locked).toBe(true)
    })

    it('handles large cart items count', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          cartItemsLength: 999
        })
      )

      expect(result.current[0].locked).toBe(false)
    })

    it('handles all false flags', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          hasOrderConfirmation: false,
          cartItemsLength: 0,
          isPaxComplete: false,
          paymentComplete: false,
          isOrderComplete: false,
          locale: 'en'
        })
      )

      expect(result.current).toHaveLength(2)
      expect(result.current[0].locked).toBe(true)
      expect(result.current[1].locked).toBe(true)
    })

    it('handles all true flags', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          hasOrderConfirmation: true,
          cartItemsLength: 5,
          isPaxComplete: true,
          paymentComplete: true,
          isOrderComplete: true,
          locale: 'en'
        })
      )

      expect(result.current).toHaveLength(3)
      expect(result.current.every((step) => step.completed)).toBe(true)
      expect(result.current.every((step) => !step.locked)).toBe(true)
    })
  })

  describe('Step Sequence Logic', () => {
    it('prevents payment before passengers complete', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          cartItemsLength: 1,
          isPaxComplete: false,
          paymentComplete: true // Invalid state
        })
      )

      expect(result.current[0].completed).toBe(false)
      expect(result.current[1].locked).toBe(true)
      expect(result.current[1].completed).toBe(true) // Still marked complete but locked
    })

    it('prevents order confirmation before payment complete', () => {
      const { result } = renderHook(() =>
        useBookingSteps({
          ...defaultProps,
          hasOrderConfirmation: true,
          isPaxComplete: true,
          paymentComplete: false,
          isOrderComplete: true // Invalid state
        })
      )

      expect(result.current[2].locked).toBe(true)
      expect(result.current[2].completed).toBe(true) // Still marked complete but locked
    })

    it('allows sequential completion', () => {
      const { result, rerender } = renderHook(
        (props) => useBookingSteps(props),
        { initialProps: defaultProps }
      )

      // Start: nothing complete
      expect(result.current[0].completed).toBe(false)
      expect(result.current[1].completed).toBe(false)

      // Complete passengers
      rerender({
        ...defaultProps,
        isPaxComplete: true
      })

      expect(result.current[0].completed).toBe(true)
      expect(result.current[1].locked).toBe(false)

      // Complete payment
      rerender({
        ...defaultProps,
        hasOrderConfirmation: true,
        isPaxComplete: true,
        paymentComplete: true
      })

      expect(result.current[1].completed).toBe(true)
      expect(result.current[2].locked).toBe(false)

      // Complete order
      rerender({
        ...defaultProps,
        hasOrderConfirmation: true,
        isPaxComplete: true,
        paymentComplete: true,
        isOrderComplete: true
      })

      expect(result.current[2].completed).toBe(true)
    })
  })
})
