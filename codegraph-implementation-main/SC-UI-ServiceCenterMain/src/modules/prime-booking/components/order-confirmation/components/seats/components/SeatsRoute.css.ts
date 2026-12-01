import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})

export const openPopupButton = style({
  border: 'none',
  borderRadius: '8px',
  padding: '12px 20px',
  cursor: 'pointer',
  backgroundColor: themeVars.color.primary1,
  color: '#FFFFFF',
  fontSize: '14px',
  fontWeight: 600,
  selectors: {
    '&:focus-visible': {
      outline: `2px solid ${themeVars.color.heading}`,
      outlineOffset: '2px',
    },
  },
})