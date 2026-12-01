import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.large,
  padding: themeVars.spacing.large,
  minHeight: '100vh',
  backgroundColor: themeVars.color.mutedBackground
})

export const mainContent = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.large,
  flex: 1
})

export const contentSection = style({
  backgroundColor: themeVars.color.background,
  borderRadius: themeVars.border.radius,
  padding: themeVars.spacing.large,
  border: `1px solid ${themeVars.border.color}`
})

export const orderConfirmationSection = style([contentSection, {
  backgroundColor: themeVars.color.primary3,
  border: `2px solid ${themeVars.color.primary1}`
}])

export const customerInfo = style({
  margin: '10px'
})


export const flightBooking = style({
  position: 'fixed'
})