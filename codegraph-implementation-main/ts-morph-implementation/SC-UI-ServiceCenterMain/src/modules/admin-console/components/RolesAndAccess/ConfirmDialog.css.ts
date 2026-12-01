import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const overlay = style({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.4)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 9999,
})

export const dialog = style({
  backgroundColor: themeVars.color.teritary,
  borderRadius: '12px',
  padding: '32px 40px',
  width: '380px',
  maxWidth: '90vw',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '20px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.18)',
})

export const message = style({
  fontSize: '16px',
  fontWeight: 500,
  color: themeVars.color.body,
  textAlign: 'center',
  margin: 0,
  lineHeight: '1.5',
})

export const actions = style({
  display: 'flex',
  gap: '12px',
  justifyContent: 'center',
  width: '100%',
})
