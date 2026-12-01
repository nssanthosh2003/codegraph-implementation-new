import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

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

export const iconContainer = style({
  margin: '0 auto',
  height: '3rem',
  width: '3rem',
  color: '#DC2626'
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

export const errorDescription = style({
  padding: '1rem',
  backgroundColor: '#FEF2F2',
  borderRadius: themeVars.border.radius,
  border: '1px solid #FECACA'
})

export const errorText = style({
  fontSize: themeVars.fontSize.small,
  color: '#DC2626'
})

export const errorCode = style({
  padding: '1rem',
  backgroundColor: '#F9FAFB',
  borderRadius: themeVars.border.radius,
  border: '1px solid #E5E7EB'
})

export const errorCodeText = style({
  fontSize: '0.75rem',
  color: '#6B7280'
})

export const buttonGroup = style({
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
  transition: 'all 0.15s ease-in-out',
  textDecoration: 'none'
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

export const secondaryButton = style([button, {
  backgroundColor: 'white',
  color: themeVars.color.body,
  border: '1px solid #D1D5DB',
  ':hover': {
    backgroundColor: '#F9FAFB',
    transform: 'translateY(-1px)'
  },
  ':focus': {
    outline: '2px solid',
    outlineColor: themeVars.color.primary1,
    outlineOffset: '2px'
  }
}])