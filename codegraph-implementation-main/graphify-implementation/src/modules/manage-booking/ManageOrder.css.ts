import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  backgroundColor: themeVars.color.neutral1,
  padding: '1rem',
  paddingTop:'0.5rem'
})

export const content = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5rem',
  width: '100%'
})

export const title = style({
  fontSize: '14px',
  fontWeight: '600',
  color: themeVars.color.neutral9,
  marginBottom: '0'
})

export const formGroup = style({
  display: 'flex',
  flexDirection: 'row',
  gap: '1rem',
  width: '100%',
  alignItems: 'flex-start'
})

export const inputWrapper = style({
  flex: '0 0 auto',
  width: '200px',
  display: 'flex',
  flexDirection: 'column'
})


export const divider = style({
  border: 'none',
  borderTop: '1px solid #CCCCCC',
  width: '100%'
})

export const searchButton = style({
  backgroundColor: themeVars.color.primary1,
  color: '#FFFFFF',
  padding: '0.4rem 1.25rem',
  borderRadius: themeVars.border.radius,
  fontSize: themeVars.fontSize.medium,
  fontWeight: '500',
  border: 'none',
  cursor: 'pointer',
  height: '2rem',
  marginTop: '1.44rem',
  whiteSpace: 'nowrap',
  transition: 'background-color 0.2s ease',
  
  selectors: {
    '&:hover:not(:disabled)': {
      backgroundColor: themeVars.color.primary2
    },
    '&:active:not(:disabled)': {
      backgroundColor: themeVars.color.primary3
    },
    '&:disabled': {
      backgroundColor: '#CCCCCC',
      color: '#808080',
      cursor: 'not-allowed',
      opacity: 0.8
    }
  }
});