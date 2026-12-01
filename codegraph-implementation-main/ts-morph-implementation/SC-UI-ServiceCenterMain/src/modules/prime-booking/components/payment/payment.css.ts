import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  // wrapper div
})

export const contentWrapper = style({
  paddingLeft: themeVars.spacing.small,
  paddingRight: themeVars.spacing.small,
  paddingTop: themeVars.spacing.large,
  paddingBottom: themeVars.spacing.medium
})

export const header = style({
  fontWeight: 600
})

export const formSection = style({
  paddingTop: themeVars.spacing.medium
})

export const formGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',
  gap: themeVars.spacing.medium
})

export const remarksSection = style({
  paddingTop: themeVars.spacing.medium
})

export const remarksLabel = style({
  fontSize: themeVars.fontSize.small
})

export const requiredIndicator = style({
  color: themeVars.color.primary3
})

export const remarksInputWrapper = style({
  marginTop: themeVars.spacing.small
})

export const remarksTextarea = style({
  width: '100%',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: themeVars.border.radius,
  fontSize: themeVars.fontSize.small,
  ':focus': {
    outline: 'none',
    boxShadow: `0 0 0 1px ${themeVars.border.color}`
  }
})

export const errorContainer = style({
  marginBottom: themeVars.spacing.medium,
  padding: themeVars.spacing.medium,
  backgroundColor: '#FEF2F2',
  border: '1px solid #DC2626',
  borderRadius: themeVars.border.radius
})

export const errorText = style({
  fontSize: themeVars.fontSize.small,
  color: '#DC2626'
})
