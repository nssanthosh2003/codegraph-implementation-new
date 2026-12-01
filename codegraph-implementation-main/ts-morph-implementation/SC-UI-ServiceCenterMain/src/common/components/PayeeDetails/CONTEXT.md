# PayeeDetails Component Context

> **Context Tier**: DETAILED (Tier 2)
> **Parent Context**: [common-components.context.md](/.github/context/components/common-components.context.md)
> **Last Updated**: 2026-05-06

## 🎯 Purpose

Reusable payment details panel that appears after "Proceed to Pay" in the booking flow. Collects payee information with passenger-based tabs, form validation, and countdown timer for payment expiry.

## 📁 Folder Structure

```
src/common/components/PayeeDetails/
├── PayeeDetails.tsx        # Main component with tabs, form, timer
├── PayeeDetails.css.ts     # Vanilla Extract styles with animations
├── PayeeDetailsTabs.tsx    # Passenger selection tabs
├── PayeeDetailsTabs.css.ts # Tab component styles
├── PayeeDetailsForm.tsx    # Form fields with validation display
├── PayeeDetailsForm.css.ts # Form styles with error states
├── types.ts                # TypeScript interfaces
├── utils.ts                # Utility functions (validation, formatting)
├── index.ts                # Public exports
└── CONTEXT.md              # This file
```

## 🔗 Relationships

```
┌─────────────────────────────────────────────────────────────┐
│                    BookingSteps                             │
│  (src/modules/prime-booking/components/booking-steps/)      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    PayeeDetails                             │
│  Props: isOpen, orderId, totalPayable, currency,            │
│         expiresIn, loading, onConfirm, onClose              │
└─────────────────────────────────────────────────────────────┘
          │                    │                    │
          ▼                    ▼                    ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│ PayeeDetailsTabs │ │ PayeeDetailsForm │ │  Timer Logic    │
│ (Passenger tabs) │ │ (Form fields)    │ │ (Countdown)     │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

## 📊 State Management

### Local State
| State | Type | Purpose |
|-------|------|---------|
| `timeRemaining` | `number` | Countdown timer seconds |
| `formErrors` | `PayeeFormErrors` | Form validation error messages |

### Zustand Store (usePaymentStore)
| Key | Read/Write | Purpose |
|-----|------------|---------|
| `payeeFormData` | R/W | Form field values |
| `selectedPassengerId` | R/W | Currently selected passenger tab |
| `orderId` | Write | Order ID for payment link creation |
| `updatePayeeFormField` | Action | Update single form field |
| `setPayeeFormData` | Action | Set entire form data |
| `setSelectedPassengerId` | Action | Change selected passenger |

### Zustand Store (usePassengers)
| Key | Read | Purpose |
|-----|------|---------|
| `passengers` | Read | List of passengers for tab generation |

## 🔌 Services Used

### Payment Flow Service
- **Path**: `src/shared/services/payment/paymentFlowService.ts`
- **Methods Used**:
  - `processPayeeConfirmation()` - Called via `onConfirm` callback
  
### API Routes
- **Payment Link Create**: `POST /api/payment-link/create`
  - Input: `orderId`, `orderCreatedAt`, `customerContactDetails`, `agentDetails`, `locale`, `country`, `documentIssuanceOfficeId`
  
- **Payment Link Status**: `POST /api/payment-link/status`
  - Input: `orderId`, `orderCreatedAt`
  - Returns: Payment status, link, expiry

## 📝 Props Interface

```typescript
interface PayeeDetailsProps {
  isOpen: boolean           // Control panel visibility
  orderId: string           // Order ID from confirmation
  totalPayable: string      // Amount to display
  currency: string          // Currency code (EUR, USD, etc.)
  expiresIn?: number        // Countdown seconds (default: 660)
  loading?: boolean         // Loading state for confirm button
  initialFormData?: Partial<PayeeFormData> // Pre-populate form (for resend)
  onConfirm: (data: PayeeFormData) => void  // Confirm callback
  onClose: () => void       // Close panel callback
}
```

## 🎭 Component Modes

### 1. Booking Mode (Default)
- Displays passenger tabs for selection
- Shows total payable amount and countdown timer
- Button text: "Confirm" / "Processing..."
- Used in: Prime booking flow after "Proceed to Pay"

### 2. Resend Mode (when `initialFormData` provided)
- Hides passenger tabs (single form only)
- Hides total payable and timer (not relevant for resend)
- Pre-populates form with existing payment data
- Button text: "Resend Payment Link" / "Sending..."
- Used in: Payment history for editing customer details

## 🔐 Form Validation

### Field Validations
| Field | Rules |
|-------|-------|
| `firstName` | Required, min 2 characters |
| `lastName` | Required, min 2 characters |
| `email` | Required, valid email format |
| `language` | Required |
| `country` | Required |
| `officeId` | Required |
| `remarks` | Required, min 10 characters |

### Validation Functions (from `utils.ts`)
- `validateField(field, value)` - Single field validation
- `validatePayeeForm(formData)` - Full form validation
- `isFormValid(formData)` - Check if form is valid
- `hasValidationErrors(errors)` - Check if errors exist

## ⏱️ Timer Logic

### Backend Timing Integration
- Uses `paymentTimeLimit` from order confirmation response
- `calculateExpirySeconds()` converts ISO datetime to remaining seconds
- Timer decrements every second, stops at 0

### Display Format
- `formatCountdownTime(seconds)` returns `"Xm XXs"` format
- Example: `660` → `"11m 00s"`

## 🐛 Debugging Guide

| Issue | Check | Solution |
|-------|-------|----------|
| Form not submitting | Check validation errors | Ensure all required fields are filled |
| Timer showing wrong time | Check `paymentTimeLimit` format | Should be ISO datetime string |
| Passenger tabs empty | Check `usePassengers()` hook | Verify passengers populated in store |
| Loading not showing | Check `loading` prop | Ensure `isPayeeProcessing` from hook is passed |
| Form values not persisting | Check `usePaymentStore` | Verify store actions are called |

## ✅ Testing Checklist

- [ ] Component renders when `isOpen` is true
- [ ] Component returns null when `isOpen` is false
- [ ] Passenger tabs display correctly
- [ ] Tab switching populates form with passenger data
- [ ] Form validation shows error messages
- [ ] Valid form submission calls `onConfirm`
- [ ] Invalid form submission shows errors, doesn't call `onConfirm`
- [ ] Countdown timer decrements correctly
- [ ] Loading state shows spinner and disables button
- [ ] Timer displays in correct format

## � Usage Examples

### Booking Flow Usage
```typescript
<PayeeDetails
  isOpen={isPayeeDetailsEnabled}
  orderId={orderId}
  totalPayable="500.00"
  currency="EUR"
  expiresIn={660}
  loading={isProcessing}
  onConfirm={handlePayeeConfirm}
  onClose={handleClose}
/>
```

### Resend Payment Usage
```typescript
<PayeeDetails
  isOpen={isModalOpen}
  orderId={payment.orderId}
  totalPayable="0.00" // Not relevant for resend
  currency="EUR"
  loading={isResending}
  initialFormData={{
    firstName: payment.customerContactDetails.firstName,
    lastName: payment.customerContactDetails.lastName,
    email: payment.customerContactDetails.email,
    remarks: payment.comment
  }}
  onConfirm={handleResendConfirm}
  onClose={handleModalClose}
/>
```

## 🔄 Integration Flows

### Booking Flow
```
1. User clicks "Proceed to Pay" in FareSummary
   ↓
2. OrderConfirmation API called (sets paymentTimeLimit)
   ↓
3. PayeeDetails panel opens (collapsibleSections.payeeDetails = true)
   ↓
4. User selects passenger tab → form populated
   ↓
5. User fills/edits form fields (validated in real-time)
   ↓
6. User clicks "Confirm"
   ↓
7. Full validation → if valid, onConfirm(payeeFormData)
   ↓
8. processPayeeConfirmation() → Order Retrieve + Payment Link Create
   ↓
9. Redirect to Order Confirmation page
```

### Resend Payment Flow  
```
1. User clicks "Resend" button in Payment History
   ↓
2. PayeeDetails opens with initialFormData from existing payment
   ↓
3. Form pre-populated with customer details (no passenger tabs)
   ↓
4. User edits customer information as needed
   ↓
5. User clicks "Resend Payment Link"
   ↓
6. Validation → if valid, onConfirm(payeeFormData)
   ↓
7. Payment link resend API called with updated details
   ↓
8. Modal closes, payment history refreshes
```

## Changelog

| Date | Change | Author |
|------|--------|--------|
| 2026-05-07 | Fixed resend payment 400 error by using payeeData values | Agent |
| 2026-05-07 | Added null safety checks to prevent Object.values errors | Agent |
| 2026-05-06 | Added resend payment mode with initialFormData | Agent |
| 2026-05-06 | Added LINK_OPENED status to resend permissions | Agent |
| 2026-05-06 | Replaced ResendPaymentModal with PayeeDetails | Agent |
| 2026-05-06 | Added loading state with spinner | Agent |
| 2026-05-06 | Added form validation | Agent |
| 2026-05-06 | Integrated backend timing data | Agent |
| 2026-05-06 | Initial component creation | Agent |
