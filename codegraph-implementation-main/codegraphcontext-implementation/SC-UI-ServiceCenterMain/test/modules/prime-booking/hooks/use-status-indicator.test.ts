/**
 * useStatusIndicator Hook Tests
 * Test suite for status indicator data logic
 */
import { renderHook } from '@testing-library/react'
import { useStatusIndicator } from '@/modules/prime-booking/hooks/use-status-indicator'

describe('useStatusIndicator', () => {
  const defaultContactInfo = {
    phone: '1234567890',
    email: 'test@example.com',
    address: '123 Main St, NYC, NY, 10001'
  }

  describe('Primary Contact Data', () => {
    it('returns primary contact information', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: false,
          isOrderComplete: false
        })
      )

      expect(result.current.primaryContact).toEqual(defaultContactInfo)
    })

    it('handles empty contact info', () => {
      const emptyContact = {
        phone: '',
        email: '',
        address: ''
      }

      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: emptyContact,
          hasOrderConfirmation: false,
          isOrderComplete: false
        })
      )

      expect(result.current.primaryContact).toEqual(emptyContact)
    })
  })

  describe('Booking Complete State', () => {
    it('shows booking complete when both flags are true', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: true,
          isOrderComplete: true
        })
      )

      expect(result.current.showBookingComplete).toBe(true)
    })

    it('does not show booking complete when hasOrderConfirmation is false', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: false,
          isOrderComplete: true
        })
      )

      expect(result.current.showBookingComplete).toBe(false)
    })

    it('does not show booking complete when isOrderComplete is false', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: true,
          isOrderComplete: false
        })
      )

      expect(result.current.showBookingComplete).toBe(false)
    })

    it('does not show booking complete when both flags are false', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: false,
          isOrderComplete: false
        })
      )

      expect(result.current.showBookingComplete).toBe(false)
    })
  })

  describe('Card Class Styling', () => {
    it('returns completed-booking-card class when booking is complete', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: true,
          isOrderComplete: true
        })
      )

      expect(result.current.cardClass).toBe('completed-booking-card')
    })

    it('returns active-booking-card class when booking is not complete', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: false,
          isOrderComplete: false
        })
      )

      expect(result.current.cardClass).toBe('active-booking-card')
    })

    it('returns active-booking-card when only hasOrderConfirmation is true', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: true,
          isOrderComplete: false
        })
      )

      expect(result.current.cardClass).toBe('active-booking-card')
    })

    it('returns active-booking-card when only isOrderComplete is true', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: false,
          isOrderComplete: true
        })
      )

      expect(result.current.cardClass).toBe('active-booking-card')
    })
  })

  describe('State Transitions', () => {
    it('updates showBookingComplete when flags change', () => {
      const { result, rerender } = renderHook(
        (props) => useStatusIndicator(props),
        {
          initialProps: {
            primaryContact: defaultContactInfo,
            hasOrderConfirmation: false,
            isOrderComplete: false
          }
        }
      )

      expect(result.current.showBookingComplete).toBe(false)

      rerender({
        primaryContact: defaultContactInfo,
        hasOrderConfirmation: true,
        isOrderComplete: true
      })

      expect(result.current.showBookingComplete).toBe(true)
    })

    it('updates cardClass when showBookingComplete changes', () => {
      const { result, rerender } = renderHook(
        (props) => useStatusIndicator(props),
        {
          initialProps: {
            primaryContact: defaultContactInfo,
            hasOrderConfirmation: false,
            isOrderComplete: false
          }
        }
      )

      expect(result.current.cardClass).toBe('active-booking-card')

      rerender({
        primaryContact: defaultContactInfo,
        hasOrderConfirmation: true,
        isOrderComplete: true
      })

      expect(result.current.cardClass).toBe('completed-booking-card')
    })

    it('maintains contact info during state transitions', () => {
      const { result, rerender } = renderHook(
        (props) => useStatusIndicator(props),
        {
          initialProps: {
            primaryContact: defaultContactInfo,
            hasOrderConfirmation: false,
            isOrderComplete: false
          }
        }
      )

      const initialContact = result.current.primaryContact

      rerender({
        primaryContact: defaultContactInfo,
        hasOrderConfirmation: true,
        isOrderComplete: true
      })

      expect(result.current.primaryContact).toEqual(initialContact)
    })
  })

  describe('Memoization', () => {
    it('returns same reference when inputs unchanged', () => {
      const { result, rerender } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: false,
          isOrderComplete: false
        })
      )

      const firstResult = result.current
      rerender()

      expect(result.current).toBe(firstResult)
    })

    it('returns new reference when hasOrderConfirmation changes', () => {
      const { result, rerender } = renderHook(
        (props) => useStatusIndicator(props),
        {
          initialProps: {
            primaryContact: defaultContactInfo,
            hasOrderConfirmation: false,
            isOrderComplete: false
          }
        }
      )

      const firstResult = result.current

      rerender({
        primaryContact: defaultContactInfo,
        hasOrderConfirmation: true,
        isOrderComplete: false
      })

      expect(result.current).not.toBe(firstResult)
    })

    it('returns new reference when isOrderComplete changes', () => {
      const { result, rerender } = renderHook(
        (props) => useStatusIndicator(props),
        {
          initialProps: {
            primaryContact: defaultContactInfo,
            hasOrderConfirmation: false,
            isOrderComplete: false
          }
        }
      )

      const firstResult = result.current

      rerender({
        primaryContact: defaultContactInfo,
        hasOrderConfirmation: false,
        isOrderComplete: true
      })

      expect(result.current).not.toBe(firstResult)
    })

    it('returns new reference when contact info changes', () => {
      const { result, rerender } = renderHook(
        (props) => useStatusIndicator(props),
        {
          initialProps: {
            primaryContact: defaultContactInfo,
            hasOrderConfirmation: false,
            isOrderComplete: false
          }
        }
      )

      const firstResult = result.current

      const newContact = {
        ...defaultContactInfo,
        phone: '9876543210'
      }

      rerender({
        primaryContact: newContact,
        hasOrderConfirmation: false,
        isOrderComplete: false
      })

      expect(result.current).not.toBe(firstResult)
    })
  })

  describe('Edge Cases', () => {
    it('handles contact with special characters', () => {
      const specialContact = {
        phone: '+1 (234) 567-8900',
        email: 'test+tag@example.co.uk',
        address: "O'Brien St., Müller-Schmidt Apt. #5"
      }

      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: specialContact,
          hasOrderConfirmation: false,
          isOrderComplete: false
        })
      )

      expect(result.current.primaryContact).toEqual(specialContact)
    })

    it('handles very long contact strings', () => {
      const longContact = {
        phone: '1'.repeat(100),
        email: 'a'.repeat(100) + '@example.com',
        address: 'A'.repeat(500)
      }

      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: longContact,
          hasOrderConfirmation: false,
          isOrderComplete: false
        })
      )

      expect(result.current.primaryContact).toEqual(longContact)
    })

    it('handles null-like values in contact', () => {
      const nullishContact = {
        phone: null as any,
        email: undefined as any,
        address: '' as any
      }

      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: nullishContact,
          hasOrderConfirmation: false,
          isOrderComplete: false
        })
      )

      expect(result.current.primaryContact).toEqual(nullishContact)
    })
  })

  describe('Return Value Structure', () => {
    it('returns all expected properties', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: false,
          isOrderComplete: false
        })
      )

      expect(result.current).toHaveProperty('primaryContact')
      expect(result.current).toHaveProperty('showBookingComplete')
      expect(result.current).toHaveProperty('cardClass')
    })

    it('returns correct types for all properties', () => {
      const { result } = renderHook(() =>
        useStatusIndicator({
          primaryContact: defaultContactInfo,
          hasOrderConfirmation: false,
          isOrderComplete: false
        })
      )

      expect(typeof result.current.primaryContact).toBe('object')
      expect(typeof result.current.showBookingComplete).toBe('boolean')
      expect(typeof result.current.cardClass).toBe('string')
    })
  })
})
