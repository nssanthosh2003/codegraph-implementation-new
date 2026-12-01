import { style } from '@vanilla-extract/css'
// Note: Using hardcoded values as fallback since theme imports may not be available

// Continue button container
export const continueButtonContainer = style({
 display: 'flex',
  justifyContent: 'flex-end',
  marginTop: '1rem',
  marginRight:'1.5rem',
  paddingBottom: '8px'
})

// Continue button base styles
export const continueButton = style({
  padding: '12px 24px',
  borderRadius: '8px',
  fontSize: '16px',
  fontWeight: '600',
  cursor: 'pointer',
  border: 'none',
  transition: 'all 0.2s ease-in-out',
  minHeight: '44px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
})

// Enabled continue button
export const continueButtonEnabled = style({
  backgroundColor: '#10B981',
  color: 'white',
  ':hover': {
    backgroundColor: '#059669',
    transform: 'translateY(-1px)',
    boxShadow: '0 4px 8px rgba(16, 185, 129, 0.3)'
  },
  ':active': {
    transform: 'translateY(0)',
    boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)'
  }
})

// Disabled continue button
export const continueButtonDisabled = style({
  backgroundColor: '#D1D5DB',
  color: '#6B7280',
  cursor: 'not-allowed',
  opacity: 0.6
})

// Validation status styles
export const validationStatus = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '14px',
  fontWeight: '500'
})

export const validationSuccess = style({
  color: '#10B981',
  display: 'flex',
  alignItems: 'center',
  gap: '8px'
})

export const validationError = style({
  color: '#EF4444',
  display: 'flex',
  alignItems: 'center',
  gap: '8px'
})