# Payment Service Context

> **Context Tier**: DETAILED - Service (Tier 2)
> **Parent Context**: [../../../../.github/context/services/services.context.md](../../../../.github/context/services/services.context.md)
> **Last Updated**: 2026-05-06

## 🎯 Service Purpose

The Payment Service handles **payment processing** for bookings. It processes credit card payments and returns transaction results.

## 📁 Folder Structure

```
src/shared/services/payment/
├── CONTEXT.md                    # ← You are here
├── payment-service.ts            # Main payment service
├── paymentProcessingService.ts   # Additional payment processing
└── types.ts                      # TypeScript types
```

## 🏗️ Service Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     PaymentService                           │
│                                                              │
│  ┌──────────────────┐    ┌────────────────────────────────┐ │
│  │ processPayment() │───▶│ POST /api/payment-process      │ │
│  │   (static)       │    │ - validates input              │ │
│  └──────────────────┘    │ - sends payment request        │ │
│                          │ - returns PaymentResponse      │ │
│  ┌──────────────────┐    └────────────────────────────────┘ │
│  │getPaymentStatus()│───▶│ GET /api/payment-status        │ │
│  │   (static)       │    │ - checks transaction status    │ │
│  └──────────────────┘    └────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## 📜 API Reference

### processPayment (Static Method)

```typescript
import { PaymentService } from '@/shared/services/payment'

// Usage
const result = await PaymentService.processPayment({
  orderId: 'ORD-12345',
  amount: '499.99',
  currency: 'USD',
  paymentMethod: 'credit_card',
  cardDetails: {
    cardNumber: '4111111111111111',
    expiryMonth: '12',
    expiryYear: '2028',
    cvv: '123',
    cardholderName: 'John Doe'
  }
})

// Returns
{
  success: true,
  transactionId: 'TXN-67890',
  paymentStatus: 'completed',
  message: 'Payment processed successfully',
  orderId: 'ORD-12345'
}
```

### getPaymentStatus (Static Method)

```typescript
// Check payment status
const status = await PaymentService.getPaymentStatus('ORD-12345')

// Returns
{
  status: 'completed', // or 'pending', 'failed'
  transactionId: 'TXN-67890'
}
```

### Input Types

```typescript
interface PaymentRequest {
  orderId: string
  amount: string
  currency: string
  paymentMethod: string
  cardDetails?: {
    cardNumber: string
    expiryMonth: string
    expiryYear: string
    cvv: string
    cardholderName: string
  }
}
```

### Output Types

```typescript
interface PaymentResponse {
  success: boolean
  transactionId?: string
  paymentStatus: string
  message: string
  orderId: string
}
```

## 🔒 Security Considerations

⚠️ **CRITICAL SECURITY NOTES**:

1. **Never log card numbers** - Use masked values only
2. **CVV must not be stored** - Transmit only, never persist
3. **Use HTTPS only** - API routes enforce secure connections
4. **PCI DSS compliance** - Follow payment card security standards
5. **Tokenize when possible** - Use payment tokens instead of raw card data

```typescript
// ❌ WRONG: Never log full card details
console.log('Card:', cardDetails.cardNumber) // NEVER DO THIS

// ✅ CORRECT: Log masked version only
console.log('Card:', `****-****-****-${cardDetails.cardNumber.slice(-4)}`)
```

## 🔗 Dependencies

### Utilities
- `addTraceIdToHeaders` from `common/utils/traceUtils`
  - Adds request tracing for debugging

### API Routes
- `/api/payment-process` - Process payment
- `/api/payment-status` - Check status

## 🔍 Data Flow

```
PaymentService.processPayment(paymentData)
           │
           ▼
┌──────────────────────────┐
│ addTraceIdToHeaders()    │ ─── Add tracing headers
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│  fetch('/api/payment-    │
│    process', {           │
│    method: 'POST',       │ ─── Send payment request
│    body: paymentData     │
│  })                      │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│  API Route Handler       │ ─── /api/payment-process/route.ts
│  - Validate request      │
│  - Call payment gateway  │
│  - Return response       │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│  Return PaymentResponse  │
│  - success: boolean      │
│  - transactionId         │
│  - paymentStatus         │
└──────────────────────────┘
```

## 🐛 Debugging Guide

### Common Issues

| Issue | Check | Solution |
|-------|-------|----------|
| Payment declined | Response message | Check card details, funds |
| Timeout | Network tab | Increase timeout, check gateway |
| Auth error | API route logs | Check server-side auth |
| Invalid card | Validation | Implement client-side validation |

### Debug Logging

```typescript
// Safe debug logging (no sensitive data)
console.log('Payment request:', {
  orderId: paymentData.orderId,
  amount: paymentData.amount,
  currency: paymentData.currency,
  paymentMethod: paymentData.paymentMethod,
  cardLastFour: paymentData.cardDetails?.cardNumber.slice(-4)
  // NEVER log full card number, CVV, etc.
})
```

### Response Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Invalid request |
| 401 | Unauthorized |
| 402 | Payment failed |
| 500 | Server error |

## 🧩 Used By

| Consumer | How |
|----------|-----|
| `Payment` component | Calls on form submit |
| `OrderConfirmation` | Checks payment status |
| Checkout flow | Final step processing |

## 🔗 Related Services

| Service | Purpose |
|---------|---------|
| `initiateCheckoutService` | Creates checkout session before payment |
| `orderConfirmationService` | Gets order details after payment |
| `bookingService` | Manages booking state |

## 📝 Enhancement Notes

When enhancing this service:

1. **Test with sandbox** first, never production cards
2. **Handle all error codes** from payment gateway
3. **Implement retry logic** for transient failures
4. **Add proper logging** (without sensitive data)
5. **Update types.ts** for new payment methods
6. **Consider tokenization** for recurring payments

## Changelog

| Date | Change | Author |
|------|--------|--------|
| 2026-05-06 | Initial service context | Context Manager |
