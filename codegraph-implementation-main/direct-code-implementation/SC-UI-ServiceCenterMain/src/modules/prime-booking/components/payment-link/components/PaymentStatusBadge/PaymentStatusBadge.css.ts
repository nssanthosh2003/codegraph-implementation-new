import { style } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: themeVars.spacing.small
})

export const dot = recipe({
  base: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0
  },
  variants: {
    status: {
      PAID: { backgroundColor: '#3A662E' },
      EMAIL_SENT: { backgroundColor: '#3A662E' },
      CHECKOUT_CREATED: { backgroundColor: '#3A662E' },
      LINK_OPENED: { backgroundColor: themeVars.color.primary1 },
      INITIALIZING: { backgroundColor: '#3A662E' },
      ERROR: { backgroundColor: '#DC2626' },
      CANCELLED: { backgroundColor: '#DC2626' }
    }
  },
  defaultVariants: {
    status: 'INITIALIZING'
  }
})

export const label = style({
    fontSize: themeVars.fontSize.small,
    fontWeight: 500,
    lineHeight: '1.2'
})
