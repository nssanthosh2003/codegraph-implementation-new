import { globalStyle, style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  display: 'flex',
  flexDirection: 'column',
})

export const content = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  height: '36px',
  borderTop: `1px solid ${themeVars.border.color}`,
  borderBottom: `1px solid ${themeVars.border.color}`,

  ':hover': {
    backgroundColor: themeVars.color.mutedBackground,
  }
})

export const nameSection = style({
  display: 'flex',
  alignItems: 'center',
  flex: 1,
  gap: themeVars.spacing.small,
})

export const expandButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '24px',
  height: '24px',
  border: 'none',
  background: 'transparent',
  cursor: 'pointer',
  borderRadius: themeVars.border.radius,
  
  ':focus-visible': {
    outline: `2px solid ${themeVars.color.primary1}`,
    outlineOffset: '2px',
  }
})

export const expandPlaceholder = style({
  width: '24px',
  height: '24px',
})

export const expandIcon = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.secondary,
})

export const name = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'normal',
  color: themeVars.color.body,
  lineHeight: '1.5',
})

export const disabledName = style({
  color: '#999999',
})

export const permission = style({
  fontSize: themeVars.fontSize.small,
  fontWeight: 'normal',
  color: themeVars.color.mutedText,
  lineHeight: '1.5',
})

export const checkboxSection = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  width: '170px', // Fixed width for each checkbox column (as per design requirement)
  paddingRight: themeVars.spacing.medium,
  paddingLeft: '5px',
})

export const checkbox = style({
  width: '18px',
  height: '18px',
  cursor: 'pointer',
  accentColor: themeVars.color.primary1,

  ':disabled': {
    cursor: 'not-allowed',
    opacity: 0.6,
  }
})

export const checkboxPlaceholder = style({
  width: '18px',
  height: '18px',
})

export const children = style({
  display: 'flex',
  flexDirection: 'column',
})

export const checkboxTooltip = style({
  position: 'relative',
  display: 'inline-flex',
  selectors: {
    '&[data-tooltip]:hover::before': {
      content: 'attr(data-tooltip)',
      position: 'absolute',
      top: 'calc(100% + 10px)',
      right: '0',
      backgroundColor: '#1a1a2e',
      color: '#fff',
      padding: '8px 12px',
      borderRadius: '4px',
      whiteSpace: 'normal',
      width: '220px',
      fontSize: themeVars.fontSize.medium,
      zIndex: 1000,
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
      textAlign: 'left',
      lineHeight: '1.4',
    },
    '&[data-tooltip]:hover::after': {
      content: '""',
      position: 'absolute',
      top: 'calc(100% + 4px)',
      right: '8px',
      border: '6px solid transparent',
      borderBottomColor: '#1a1a2e',
      zIndex: 1000,
    },
  },
})

globalStyle(`${checkboxTooltip} input`, {
  borderWidth: '2px !important',
})

globalStyle(`${checkboxTooltip} input:disabled:checked`, {
  border: '2px solid #999999 !important',
  backgroundColor: '#999999 !important',
})