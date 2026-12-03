import { PaymentService } from '@/shared/services/payment/payment-service'
import { BookingService } from '@/shared/services/booking/bookingService'

jest.mock('@/common/utils/traceUtils', () => ({
  addTraceIdToHeaders: jest.fn((h: any) => h),
}))

const mockFetch = jest.fn()
global.fetch = mockFetch

beforeEach(() => jest.clearAllMocks())

// ─── PaymentService ───────────────────────────────────────────────────────────
describe('PaymentService', () => {
  const paymentData = {
    orderId: 'ORD-001',
    amount: '100.00',
    currency: 'EUR',
    paymentMethod: 'card',
  }

  describe('processPayment', () => {
    it('returns payment result on success', async () => {
      const mockResult = { success: true, transactionId: 'TXN-123', paymentStatus: 'PAID', message: 'OK', orderId: 'ORD-001' }
      mockFetch.mockResolvedValueOnce({ ok: true, json: jest.fn().mockResolvedValue(mockResult) })
      const result = await PaymentService.processPayment(paymentData)
      expect(result).toEqual(mockResult)
      expect(mockFetch).toHaveBeenCalledWith('/api/payment-process', expect.objectContaining({ method: 'POST' }))
    })

    it('throws when response is not ok', async () => {
      mockFetch.mockResolvedValueOnce({ ok: false, status: 500, text: jest.fn().mockResolvedValue('Server Error') })
      await expect(PaymentService.processPayment(paymentData)).rejects.toThrow('Payment processing failed: 500')
    })

    it('throws when fetch fails', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'))
      await expect(PaymentService.processPayment(paymentData)).rejects.toThrow('Network error')
    })

    it('sends correct Content-Type header', async () => {
      mockFetch.mockResolvedValueOnce({ ok: true, json: jest.fn().mockResolvedValue({}) })
      await PaymentService.processPayment(paymentData)
      expect(mockFetch).toHaveBeenCalledWith('/api/payment-process', expect.objectContaining({
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      }))
    })
  })

  describe('getPaymentStatus', () => {
    it('returns payment status on success', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockResolvedValue({ status: 'PAID', transactionId: 'TXN-123' }),
      })
      const result = await PaymentService.getPaymentStatus('ORD-001')
      expect(result.status).toBe('PAID')
      expect(mockFetch).toHaveBeenCalledWith('/api/payment-status?orderId=ORD-001', expect.objectContaining({ method: 'GET' }))
    })

    it('throws when response is not ok', async () => {
      mockFetch.mockResolvedValueOnce({ ok: false, status: 404 })
      await expect(PaymentService.getPaymentStatus('ORD-001')).rejects.toThrow('Failed to get payment status: 404')
    })

    it('throws when fetch fails', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Timeout'))
      await expect(PaymentService.getPaymentStatus('ORD-001')).rejects.toThrow('Timeout')
    })
  })
})

// ─── BookingService ───────────────────────────────────────────────────────────
// BookingService always falls back to mock data on any error (by design).
// Static URL fields are evaluated at class load time so env vars set in beforeEach have no effect.
describe('BookingService', () => {
  const mockCartItem = {
    flight: {},
    segments: [],
    sku: { prices: { totalPrices: [{ totalAmount: 100, curCode: 'EUR' }] } },
    flights: {},
  }
  const bookingRequest = { cartItems: [mockCartItem] }

  describe('createBooking', () => {
    it('always returns a booking with orderId (fallback mock behaviour)', async () => {
      const result = await BookingService.createBooking(bookingRequest as any)
      expect(result.orderId).toBeDefined()
    })

    it('returns mock booking when fetch fails', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'))
      const result = await BookingService.createBooking(bookingRequest as any)
      expect(result.orderId).toBeDefined()
    })

    it('returns mock booking when response is not ok', async () => {
      mockFetch.mockResolvedValueOnce({ ok: false, status: 500 })
      const result = await BookingService.createBooking(bookingRequest as any)
      expect(result.orderId).toBeDefined()
    })

    it('returns mock booking when GraphQL errors are returned', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockResolvedValue({ errors: [{ message: 'GraphQL error' }] }),
      })
      const result = await BookingService.createBooking(bookingRequest as any)
      expect(result.orderId).toBeDefined()
    })

    it('mock booking contains expected fields', async () => {
      const result = await BookingService.createBooking(bookingRequest as any)
      expect(result).toHaveProperty('orderId')
      expect(result).toHaveProperty('referenceId')
      expect(result).toHaveProperty('paymentStatus')
      expect(result).toHaveProperty('priceSummary')
    })

    it('mock booking priceSummary total matches cart item amount', async () => {
      const result = await BookingService.createBooking(bookingRequest as any)
      expect(result.priceSummary.total).toBe(100)
      expect(result.priceSummary.currency).toBe('EUR')
    })
  })
})
