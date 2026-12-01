import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const mainContainer = style({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  minHeight: 0,
  overflow: 'hidden',
  position: 'relative',
  zIndex: 50
});

export const expandedMainContainer = style({
  display: 'flex',
  flexDirection: 'column',
  maxHeight: 'calc(100vh - 100px)',
  overflow: 'hidden',
  position: 'sticky',
  top: 0,
  zIndex: 50
});

export const journeyBarContainer = style({
  backgroundColor: '#FFFFFF',
  // boxShadow: '0 2px 4px rgba(0, 0, 0, 0.08)',
  flexShrink: 0,
  borderBottom:'1px solid #CCCCCC',
  borderTop:'1px solid #CCCCCC'
});

export const scrollableContent = style({
  flex: 1,
  overflowY: 'auto',
  overflowX: 'hidden',
  padding: '0',
  minHeight: 0,
  scrollbarWidth: 'thin',
  msOverflowStyle: 'none',
  selectors: {
    '&::-webkit-scrollbar': {
      display: 'none'
    }
  }
});

export const contentSection = style({
  borderBottomLeftRadius: themeVars.border.radius,
  borderBottomRightRadius: themeVars.border.radius,
  // padding: '16px'
});

export const stepsContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.medium
});

export const stepCard = style({
  backgroundColor: themeVars.color.background,
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: themeVars.border.radius,
  transition: 'all 0.2s ease-in-out'
})

export const completedStep = style([stepCard, {
  backgroundColor: themeVars.color.mutedBackground,
  borderColor: themeVars.color.primary1
}])

export const journeybar = style({
   borderTop: '1px solid #CCCCCC',
   borderBottomLeftRadius: themeVars.border.radius,
   borderBottomRightRadius: themeVars.border.radius,
   overflow: 'hidden',
})

export const lockedStep = style([stepCard, {
  opacity: 0.6,
  cursor: 'not-allowed'
}])

export const stepHeader = style({
  padding: themeVars.spacing.medium,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  cursor: 'pointer',

  selectors: {
    [`${lockedStep} &`]: {
      cursor: 'not-allowed'
    }
  }
})

export const stepTitle = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: 600,
  color: themeVars.color.secondary,
  margin: 0,
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.small
})

export const stepStatus = style({
  fontSize: themeVars.fontSize.small,
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  borderRadius: themeVars.border.radius,
  fontWeight: 500
})

export const completedStatus = style([stepStatus, {
  backgroundColor: themeVars.color.primary1,
  color: '#ffffff'
}])

export const lockedStatus = style([stepStatus, {
  backgroundColor: themeVars.color.mutedBackground,
  color: themeVars.color.mutedText
}])

export const pendingStatus = style([stepStatus, {
  backgroundColor: themeVars.color.primary3,
  color: themeVars.color.body
}])

export const stepContent = style({
  padding: `0 ${themeVars.spacing.medium} ${themeVars.spacing.medium}`,
  borderTop: `1px solid ${themeVars.border.color}`
})