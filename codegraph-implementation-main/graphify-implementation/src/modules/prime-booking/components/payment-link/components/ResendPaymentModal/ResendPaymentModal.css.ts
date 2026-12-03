/**
 * Resend Payment Modal Styles
 * Modal for editing customer details before resending payment link
 */
import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

// Modal Overlay
export const overlay = style({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: `${themeVars.spacing.large} ${themeVars.spacing.large}`
})

// Modal Container
export const modal = style({
  backgroundColor: '#FFFFFF',
  borderRadius: '8px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
  width: '100%',
  maxWidth: '500px',
  maxHeight: '90vh',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  margin: themeVars.spacing.large
})

// Modal Header
export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: `${themeVars.spacing.large} ${themeVars.spacing.large} ${themeVars.spacing.medium}`,
  borderBottom: `1px solid ${themeVars.border.color}`
})

export const title = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: '500',
  color: themeVars.color.heading,
  margin: 0
})

export const closeButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '32px',
  height: '32px',
  borderRadius: '4px',
  border: 'none',
  backgroundColor: 'transparent',
  color: themeVars.color.mutedText,
  cursor: 'pointer',
  transition: 'background-color 0.15s ease-in-out',
  
  ':hover': {
    backgroundColor: themeVars.color.mutedBackground,
    color: themeVars.color.body
  }
})

// Form Styles
export const form = style({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'auto'
})

export const formGrid = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: themeVars.spacing.medium,
  marginBottom: themeVars.spacing.medium
})

export const formGroup = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  padding: `0 ${themeVars.spacing.large}`,
  marginBottom: themeVars.spacing.medium
})

export const label = style({
  fontSize: themeVars.fontSize.small,
  fontWeight: '500',
  color: themeVars.color.body
})

export const input = style({
  padding: '10px 12px',
  fontSize: themeVars.fontSize.medium,
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: '6px',
  backgroundColor: '#FFFFFF',
  color: themeVars.color.heading,
  transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
  
  ':focus': {
    outline: 'none',
    borderColor: themeVars.color.primary1,
    boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)'
  },
  
  '::placeholder': {
    color: themeVars.color.mutedText
  }
})

export const textarea = style([input, {
  resize: 'vertical',
  minHeight: '76px'
}])

// Modal Footer
export const footer = style({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: themeVars.spacing.medium,
  padding: `${themeVars.spacing.medium} ${themeVars.spacing.large} ${themeVars.spacing.large}`,
  borderTop: `1px solid ${themeVars.border.color}`,
  marginTop: 'auto'
})

export const cancelButton = style({
  padding: '10px 16px',
  fontSize: themeVars.fontSize.small,
  fontWeight: '500',
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: '6px',
  backgroundColor: '#FFFFFF',
  color: themeVars.color.body,
  cursor: 'pointer',
  transition: 'all 0.15s ease-in-out',
  
  ':hover': {
    backgroundColor: themeVars.color.mutedBackground,
    borderColor: themeVars.color.mutedText
  },
  
  ':disabled': {
    opacity: 0.5,
    cursor: 'not-allowed'
  }
})

export const submitButton = style({
  padding: '10px 16px',
  fontSize: themeVars.fontSize.small,
  fontWeight: '500',
  border: 'none',
  borderRadius: '6px',
  backgroundColor: themeVars.color.primary1,
  color: '#FFFFFF',
  cursor: 'pointer',
  transition: 'background-color 0.15s ease-in-out',
  
  ':hover': {
    backgroundColor: '#2563EB'
  },
  
  ':disabled': {
    backgroundColor: themeVars.color.mutedText,
    cursor: 'not-allowed'
  }
})