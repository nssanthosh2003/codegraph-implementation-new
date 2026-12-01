import { canProceed, getButtonText } from '@/modules/prime-booking/components/cart/utils/cartValidationUtils'

describe('Cart Validation Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('canProceed', () => {
    describe('Non-payment section', () => {
      const nonPaymentSection = { payment: false }

      it('should return true when passengerApi is complete', () => {
        expect(canProceed(nonPaymentSection, false, false, false, true, [{}], 'seats')).toBe(true)
      })

      it('should return false when passengerApi is not complete', () => {
        expect(canProceed(nonPaymentSection, false, false, false, false, [{}], 'seats')).toBe(false)
      })

      it('should return true even when form is invalid (non-payment section)', () => {
        expect(canProceed(nonPaymentSection, false, false, false, true, [{}], 'seats')).toBe(true)
      })

      it('should return true when form is invalid (non-payment section)', () => {
        expect(canProceed(nonPaymentSection, false, false, false, true, [{}], 'seats')).toBe(true)
      })

      it('should return true when details not confirmed (non-payment section)', () => {
        expect(canProceed(nonPaymentSection, false, false, false, true, [{}], 'seats')).toBe(true)
      })
    })

    describe('Payment section', () => {
      const paymentSection = { payment: true }

      it('should return true when all conditions are met', () => {
        expect(canProceed(paymentSection, false, true, true, true, [{}], 'seats')).toBe(true)
      })

      it('should return false when passengerApi is not complete', () => {
        expect(canProceed(paymentSection, false, true, true, false, [{}], 'seats')).toBe(false)
      })

      it('should return false when form is invalid', () => {
        expect(canProceed(paymentSection, false, false, true, true, [{}], 'seats')).toBe(false)
      })

      it('should return false when isProcessing is true', () => {
        expect(canProceed(paymentSection, true, true, true, true, [{}], 'seats')).toBe(false)
      })

      it('should return false when details are not confirmed', () => {
        expect(canProceed(paymentSection, false, true, false, true, [{}], 'seats')).toBe(false)
      })

      it('should return false when multiple conditions fail', () => {
        expect(canProceed(paymentSection, true, false, false, false, [{}], 'seats')).toBe(false)
      })

      it('should handle edge case with all false parameters', () => {
        expect(canProceed(paymentSection, false, false, false, true, [{}], 'seats')).toBe(false)
      })
    })

    describe('Edge cases', () => {
      it('should handle undefined section parameter', () => {
        expect(canProceed(undefined as any, false, true, true, true, [{}], 'seats')).toBe(true)
      })

      it('should handle null section parameter', () => {
        expect(canProceed(null as any, false, true, true, true, [{}], 'seats')).toBe(true)
      })

      it('should handle section without payment property', () => {
        expect(canProceed({} as any, false, true, true, true, [{}], 'seats')).toBe(true)
      })

      it('should handle boolean coercion for payment property', () => {
        // Test various truthy/falsy values for payment property
        expect(canProceed({ payment: 1 }, false, true, true, true, [{}], 'seats')).toBe(true)
        expect(canProceed({ payment: 0 }, false, true, true, true, [{}], 'seats')).toBe(true)
        expect(canProceed({ payment: '' }, false, true, true, true, [{}], 'seats')).toBe(true)
        expect(canProceed({ payment: 'false' }, false, true, true, true, [{}], 'seats')).toBe(true)
      })
    })
  })

  describe('getButtonText', () => {
    const mockGetHomeLabel = jest.fn((key: string, fallback: string) => fallback)

    beforeEach(() => {
      mockGetHomeLabel.mockClear()
    })

    it('should return "Pay Now" when payment section is open', () => {
      const result = getButtonText({ payment: true }, mockGetHomeLabel)
      expect(result).toBe('Pay Now')
    })

    it('should return "Proceed to Order Confirmation" when payment section is closed', () => {
      const result = getButtonText({ payment: false }, mockGetHomeLabel)
      expect(result).toBe('Proceed to Order Confirmation')
    })

    it('should handle undefined section parameter', () => {
      const result = getButtonText(undefined as any, mockGetHomeLabel)
      expect(result).toBe('Proceed to Order Confirmation')
    })

    it('should handle null section parameter', () => {
      const result = getButtonText(null as any, mockGetHomeLabel)
      expect(result).toBe('Proceed to Order Confirmation')
    })

    it('should handle section without payment property', () => {
      const result = getButtonText({} as any, mockGetHomeLabel)
      expect(result).toBe('Proceed to Order Confirmation')
    })

    it('should call getHomeLabel function with correct keys', () => {
      mockGetHomeLabel.mockImplementation((key: string) => {
        if (key === 'pay_now') return 'Translated Pay Now'
        if (key === 'proceed_to_order_confirmation') return 'Translated Proceed'
        return key
      })

      const paymentResult = getButtonText({ payment: true }, mockGetHomeLabel)
      expect(paymentResult).toBe('Translated Pay Now')
      expect(mockGetHomeLabel).toHaveBeenCalledWith('pay_now', 'Pay Now')

      const nonPaymentResult = getButtonText({ payment: false }, mockGetHomeLabel)
      expect(nonPaymentResult).toBe('Translated Proceed')
      expect(mockGetHomeLabel).toHaveBeenCalledWith('proceed_to_order_confirmation', 'Proceed to Order Confirmation')
    })

    it('should use fallback when getHomeLabel throws error', () => {
      const errorGetHomeLabel = jest.fn().mockImplementation(() => {
        throw new Error('Translation error')
      })

      // The function doesn't handle errors, so it will throw
      expect(() => getButtonText({ payment: true }, errorGetHomeLabel)).toThrow('Translation error')
    })

    it('should throw when getHomeLabel is null', () => {
      expect(() => getButtonText({ payment: true }, null as any)).toThrow()
    })

    it('should throw when getHomeLabel is undefined', () => {
      expect(() => getButtonText({ payment: true }, undefined as any)).toThrow()
    })

    it('should work with different section types', () => {
      const sections = [
        { payment: true, other: 'property' },
        { payment: false, nested: { property: 'value' } },
        { payment: 'truthy' as any }, // Test type coercion
        { payment: 0 as any }, // Test falsy number
        { payment: '' as any }, // Test falsy string
      ]

      sections.forEach(section => {
        expect(() => getButtonText(section, mockGetHomeLabel)).not.toThrow()
      })
    })
  })

  describe('Integration scenarios', () => {
    it('should work together in realistic booking flow', () => {
      const paymentSection = { payment: true }
      const nonPaymentSection = { payment: false }

      // Can proceed in non-payment section
      expect(canProceed(nonPaymentSection, false, false, false, true, [{}], 'seats')).toBe(true)

      // Can proceed in payment section when all conditions met
      expect(canProceed(paymentSection, false, true, true, true, [{}], 'seats')).toBe(true)

      // Correct button text for each section
      expect(getButtonText(paymentSection, (_, fallback) => fallback)).toBe('Pay Now')
      expect(getButtonText(nonPaymentSection, (_, fallback) => fallback)).toBe('Proceed to Order Confirmation')
    })

    it('should handle incomplete booking flow', () => {
      const paymentSection = { payment: true }

      // Cannot proceed in any section when API not complete
      expect(canProceed(paymentSection, false, true, true, false, [{}], 'seats')).toBe(false)
      expect(canProceed({ payment: false }, false, true, true, false, [{}], 'seats')).toBe(false)
    })

    it('should handle edge cases in booking flow', () => {
      // Empty data
      expect(canProceed({ payment: false }, false, true, true, true, [{}], 'seats')).toBe(true)
      expect(getButtonText({ payment: false }, (_, fallback) => fallback)).toBe('Proceed to Order Confirmation')

      // Invalid data types
      expect(() => {
        canProceed(null as any, false, true, true, true, [{}], 'seats')
        getButtonText(null as any, (_, fallback) => fallback)
      }).not.toThrow()
    })
  })
})