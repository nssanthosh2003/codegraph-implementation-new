import { style, keyframes } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

const spin = keyframes({
  '0%': { transform: 'rotate(0deg)' },
  '100%': { transform: 'rotate(360deg)' }
})

export const container = style({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: themeVars.color.primary3,
  padding: '3rem 1rem'
})

export const card = style({
  maxWidth: '24rem',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '2rem'
})

export const header = style({
  textAlign: 'center'
})

export const title = style({
  marginTop: '1.5rem',
  fontSize: '1.875rem',
  fontWeight: '800',
  color: themeVars.color.body,
  fontFamily: 'Calibri'
})

export const subtitle = style({
  marginTop: '0.5rem',
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.body
})

export const errorBanner = style({
  padding: '1rem',
  backgroundColor: '#FEF2F2',
  borderRadius: themeVars.border.radius,
  border: '1px solid #FECACA'
})

export const errorText = style({
  fontSize: themeVars.fontSize.small,
  color: '#DC2626',
  fontWeight: '500'
})

export const providerSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem'
})

export const button = style({
  position: 'relative',
  width: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '0.75rem 1rem',
  border: 'none',
  fontSize: themeVars.fontSize.medium,
  fontWeight: '500',
  borderRadius: themeVars.border.radius,
  cursor: 'pointer',
  transition: 'all 0.15s ease-in-out'
})

export const primaryButton = style([button, {
  backgroundColor: themeVars.color.primary1,
  color: 'white',
  ':hover': {
    backgroundColor: themeVars.color.secondary,
    transform: 'translateY(-1px)'
  },
  ':focus': {
    outline: '2px solid',
    outlineColor: themeVars.color.primary1,
    outlineOffset: '2px'
  }
}])

export const loadingContainer = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '0.75rem'
})

export const spinner = style({
  width: '2rem',
  height: '2rem',
  border: '2px solid #E5E7EB',
  borderTop: '2px solid',
  borderTopColor: themeVars.color.primary1,
  borderRadius: '50%',
  animation: `${spin} 1s linear infinite`
})

export const loadingText = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.body
})

export const formSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem'
})

export const fieldGroup = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.25rem'
})

export const fieldLabel = style({
  fontSize: themeVars.fontSize.small,
  fontWeight: '600',
  color: themeVars.color.body,
  fontFamily: 'Calibri'
})

export const requiredMarker = style({
  color: '#DC2626'
})

export const permissionList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  padding: '0.75rem',
  backgroundColor: 'white',
  border: '1px solid #D1D5DB',
  borderRadius: themeVars.border.radius
})

export const permissionGroup = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem'
})

export const checkboxLabel = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  fontSize: themeVars.fontSize.small,
  fontWeight: '600',
  color: themeVars.color.body
})

export const childCheckboxLabel = style([
  checkboxLabel,
  {
    paddingLeft: '1.5rem',
    fontWeight: '400'
  }
])

export const inputField = style({
  width: '100%',
  padding: '0.625rem 0.75rem',
  fontSize: themeVars.fontSize.medium,
  fontFamily: 'Calibri',
  color: themeVars.color.body,
  backgroundColor: 'white',
  border: '1px solid #D1D5DB',
  borderRadius: themeVars.border.radius,
  outline: 'none',
  transition: 'border-color 0.15s ease-in-out',
  ':focus': {
    borderColor: themeVars.color.primary1,
    boxShadow: `0 0 0 2px ${themeVars.color.primary1}33`
  },
  '::placeholder': {
    color: '#9CA3AF'
  }
})

export const selectField = style({
  width: '100%',
  padding: '0.625rem 0.75rem',
  fontSize: themeVars.fontSize.medium,
  fontFamily: 'Calibri',
  color: themeVars.color.body,
  backgroundColor: 'white',
  border: '1px solid #D1D5DB',
  borderRadius: themeVars.border.radius,
  outline: 'none',
  cursor: 'pointer',
  appearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236B7280' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 0.75rem center',
  transition: 'border-color 0.15s ease-in-out',
  ':focus': {
    borderColor: themeVars.color.primary1,
    boxShadow: `0 0 0 2px ${themeVars.color.primary1}33`
  }
})