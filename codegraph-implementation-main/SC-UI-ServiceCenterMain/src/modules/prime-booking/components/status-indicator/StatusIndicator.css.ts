import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const statusCard = style({
  backgroundColor: themeVars.color.background,
  borderRadius: themeVars.border.radius,
  padding: themeVars.spacing.large,
  border: `1px solid ${themeVars.border.color}`,
  marginBottom: themeVars.spacing.medium,
  transition: 'all 0.2s ease-in-out'
})

export const completedCard = style([statusCard, {
  backgroundColor: themeVars.color.primary3,
  borderColor: themeVars.color.primary1
}])

export const statusHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: themeVars.spacing.medium
})

export const statusTitle = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: 600,
  color: themeVars.color.secondary,
  margin: 0
})

export const completedBadge = style({
  backgroundColor: themeVars.color.primary1,
  color: '#ffffff',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  borderRadius: themeVars.border.radius,
  fontSize: themeVars.fontSize.small,
  fontWeight: 500
})

export const contactInfo = style({
  display: 'grid',
  gap: themeVars.spacing.small
})

export const contactItem = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.mutedText,
  lineHeight: 1.5
})

export const contactLabel = style({
  fontWeight: 500,
  color: themeVars.color.body,
  marginRight: themeVars.spacing.small
})