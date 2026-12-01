import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const tabsContainer = style({
  display: 'flex',
  gap: themeVars.spacing.medium,
  marginBottom: themeVars.spacing.large,
  borderBottom: `1px solid ${themeVars.border.color}`,
  overflowX: 'auto'
})

export const tabButton = style({
  padding: `${themeVars.spacing.medium} ${themeVars.spacing.large}`,
  border: 'none',
  backgroundColor: 'transparent',
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.mutedText,
  cursor: 'pointer',
  borderBottom: '2px solid transparent',
  transition: 'all 0.2s ease-in-out',
  whiteSpace: 'nowrap',
  fontWeight: 500,

  ':hover': {
    color: themeVars.color.body,
    backgroundColor: themeVars.color.mutedBackground
  },

  ':focus': {
    outline: `2px solid ${themeVars.color.primary11}`,
    outlineOffset: '2px'
  }
})

export const activeTab = style([tabButton, {
  color: themeVars.color.primary11,
  borderBottomColor: themeVars.color.primary11,
  fontWeight: 600
}])

export const tabContent = style({
  marginTop: themeVars.spacing.large
})