# Payment Component Context

> **Context Tier**: DETAILED - Component (Tier 2)
> **Parent Context**: [../../CONTEXT.md](../../CONTEXT.md)
> **Last Updated**: 2026-05-06

## 🎯 Component Purpose

The Payment component handles **payment processing** for bookings. This is Step 6 of the booking flow, the final step before order confirmation.

## 📁 Folder Structure

```
src/modules/prime-booking/components/payment/
├── CONTEXT.md              # ← You are here
├── payment.tsx             # Main payment component
└── payment.css.ts          # Vanilla Extract styles
```

## 🔗 Component Relationships

```
┌─────────────────────┐     ┌─────────────────────┐
│  PassengersDetails  │ ──▶ │   Seats/Services    │
│      (Step 4)       │     │      (Step 5)       │
└─────────────────────┘     └──────────┬──────────┘
                                       │
                                       ▼
                            ┌─────────────────────┐
                            │      Payment        │
                            │      (Step 6)       │
                            │  ┌───────────────┐  │
                            │  │ PaymentForm   │  │
                            │  │ PriceBreakdown│  │
                            │  │ PayeeDetails  │  │
                            │  └───────────────┘  │
                            └──────────┬──────────┘
                                       │
                                       ▼
                            ┌─────────────────────┐
                            │  OrderConfirmation  │
                            │      (Step 7)       │
                            └─────────────────────┘
```

## 📊 State Management

### Global Store Keys Used

| Key | Read/Write | Purpose |
|-----|------------|---------|
| `checkoutData` | R | Checkout session data |
| `checkoutInitiate` | R | Initiation response |
| `initiateResIds` | R | Resource IDs for payment |
| `isPaymentDetailsConfirmed` | R/W | User confirmed details |
| `isPaymentFormValid` | R/W | Form validation state |
| `isPassengerApiComplete` | R | Passenger API done |
| `bounds` | R | Selected flights |
| `passengers` | R | Passenger details |
| `boundSeats` | R | Seat selections |
| `boundServices` | R | Service selections |
| `isSecureFlight` | R | Secure flight flag |

### Key Actions

```typescript
// Mark payment details as confirmed
setPaymentDetailsConfirmed(true)

// Set form validation state
setPaymentFormValid(isValid)

// Complete order
await confirmOrder(checkoutId)

// Set order completion
setOrderCompleted(true)
setBookingStep('order-confirmation')
```

## 🔌 Services Used

### paymentService

```typescript
import { paymentService } from '@/shared/services/payment'

// Process payment
const result = await paymentService.processPayment({
  checkoutId: checkoutData.id,
  paymentMethod: 'credit_card',
  cardDetails: {
    number: '****',
    expiry: 'MM/YY',
    cvv: '***'
  }
})
```

### initiateCheckoutService

```typescript
import { initiateCheckoutService } from '@/shared/services/initiateCheckout'

// Already called before payment, data in store
// checkoutData contains: id, totalAmount, currency, etc.
```

## 🎨 Styling

- **CSS File**: `payment.css.ts`
- **Design Tokens**: Import from `@nevioservicecenter/design-system/theme`

```typescript
// payment.css.ts
import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const paymentContainer = style({
  padding: themeVars.spacing.lg,
  // ... styles
})
```

## 📥 Props Interface

```typescript
interface PaymentProps {
  // Props if any passed from parent
}
```

## 🔍 Data Flow

```
┌─────────────────────────────────────────────────────────┐
│                    Prerequisites                         │
│  checkoutData ✓  passengers ✓  bounds ✓  seats/services ✓│
└────────────────────────────┬────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────┐
│                    Payment Component                     │
│                                                          │
│  1. Display PriceBreakdown (from checkoutData)          │
│  2. Display PayeeDetails (payment form)                  │
│  3. Validate form → setPaymentFormValid()               │
│  4. User confirms → setPaymentDetailsConfirmed()        │
│                                                          │
└────────────────────────────┬────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────┐
│               paymentService.processPayment()            │
│                                                          │
│  Input: checkoutId, paymentMethod, cardDetails          │
│  Output: PaymentResponse (success/failure)              │
└────────────────────────────┬────────────────────────────┘
                             │
              ┌──────────────┴──────────────┐
              ▼                             ▼
        ┌──────────┐                  ┌──────────┐
        │ Success  │                  │ Failure  │
        └────┬─────┘                  └────┬─────┘
             │                             │
             ▼                             ▼
   confirmOrder(checkoutId)         Show error message
   setOrderCompleted(true)          Allow retry
   setBookingStep('order-confirmation')
```

## 🔒 Security Considerations

- **Never log card details** - Use masked values
- **Validate server-side** - Don't trust client validation alone
- **Secure connection** - API routes use HTTPS
- **PCI compliance** - Card handling follows standards

## 🐛 Debugging Guide

### Common Issues

| Issue | Debug Steps |
|-------|-------------|
| Payment button disabled | 1. Check `isPaymentFormValid`<br>2. Check `isPaymentDetailsConfirmed`<br>3. Verify `checkoutData` exists |
| Payment failing | 1. Check API response in network tab<br>2. Verify `initiateResIds`<br>3. Check payment service logs |
| Not advancing to confirmation | 1. Verify `confirmOrder` succeeded<br>2. Check `setBookingStep` called<br>3. Check for errors in response |

### Debug Logging

```typescript
// Add to component for debugging
useEffect(() => {
  console.log('[Payment] checkoutData:', checkoutData)
  console.log('[Payment] isPaymentFormValid:', isPaymentFormValid)
  console.log('[Payment] isPaymentDetailsConfirmed:', isPaymentDetailsConfirmed)
}, [checkoutData, isPaymentFormValid, isPaymentDetailsConfirmed])
```

## 🧩 Related Components

| Component | Path | Purpose |
|-----------|------|---------|
| PriceBreakdown | `common/components/PriceBreakdown/` | Display price itemization |
| PayeeDetails | `common/components/PayeeDetails/` | Payment form fields |
| NotificationBanner | `common/components/NotificationBanner/` | Error/success messages |

## ✅ Testing Checklist

- [ ] Valid payment submission
- [ ] Invalid card number handling
- [ ] Expired card handling
- [ ] Network error handling
- [ ] Loading state during processing
- [ ] Success redirect to confirmation
- [ ] Error display and retry
- [ ] Price calculation accuracy
- [ ] Secure data handling (no card logging)

## 📝 Enhancement Notes

When enhancing this component:

1. **Check checkoutData** structure from initiateCheckoutService
2. **Review PayeeDetails** component for form fields
3. **Test with mock payment** before real integration
4. **Update error handling** for new error codes
5. **Consider payment methods** - card, wallet, etc.

## Changelog

| Date | Change | Author |
|------|--------|--------|
| 2026-05-06 | Initial component context | Context Manager |
