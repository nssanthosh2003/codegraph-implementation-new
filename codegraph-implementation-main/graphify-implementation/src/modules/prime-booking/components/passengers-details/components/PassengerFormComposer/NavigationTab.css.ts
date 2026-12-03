import { style, globalStyle } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

// Responsive navigation styles
export const responsiveNavigationContainer = style({
  '@media': {
    [`screen and (max-width: ${'768px'})`]: {
      padding: `${themeVars.spacing.small} 0`
    }
  }
})

export const responsiveNavigationTabs = style({
  '@media': {
    [`screen and (max-width: ${'768px'})`]: {
      flexWrap: 'nowrap',
      gap: themeVars.spacing.small
    },
    
    [`screen and (max-width: ${'480px'})`]: {
      flexWrap: 'nowrap',
      gap: themeVars.spacing.small
    }
  }
})

export const responsiveNavigationTab = style({
  '@media': {
    [`screen and (max-width: ${'768px'})`]: {
      minWidth: 'fit-content',
      padding: `${themeVars.spacing.small} ${themeVars.spacing.small}`,
      maxWidth: '120px',
      fontSize: themeVars.fontSize.small,
      flexShrink: 0
    },
    
    [`screen and (max-width: ${'480px'})`]: {
      minWidth: 'fit-content',
      padding: `${themeVars.spacing.small} ${themeVars.spacing.small}`,
      maxWidth: '100px',
      fontSize: themeVars.fontSize.small,
      flexShrink: 0
    }
  }
})

// Navigation styles
export const navigationContainer = style({
  position: 'sticky',
  top: 0,
  backgroundColor: 'white',
  // borderBottom: `1px solid ${themeVars.border.color}`,
  zIndex: 20,
  padding: `${themeVars.spacing.medium} 0`
})

export const navigationTabsWrapper = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.small,
  padding: `0 ${themeVars.spacing.medium}`,
  overflow: 'hidden',
  paddingLeft: '13px',
  paddingRight: '0px'
})

export const navigationTabs = style({
  display: 'flex',
  flexWrap: 'nowrap',
  gap: themeVars.spacing.medium,
  overflow: 'hidden',
})

export const navArrowButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  // padding: `${themeVars.spacing.small} 4px`,
  flexShrink: 0,
  borderRadius: themeVars.border.radius,
  transition: 'background-color 0.2s ease',
    height:'2rem'

})

export const navArrowGroup = style({
  display: 'flex',
  alignItems: 'center',
  gap: '2px',
  flexShrink: 0,
  position: 'relative',
  paddingRight: '8px'
})

globalStyle(`${navArrowGroup}::before`, {
  content: '""',
  position: 'absolute',
  right: '100%',
  top: 0,
  width: '8rem',
  height: '100%',
  pointerEvents: 'none',
  background: 'linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 100%)',
})

export const navArrowButtonDisabled = style({
  opacity: 0.35,
  cursor: 'default',
  pointerEvents: 'none',
  // background: 'linear-gradient(to right, rgba(23, 234, 66, 0.87) 0%, rgba(205, 36, 36, 0.87) 100%)'

})

export const navigationTab = style({
  minWidth: '80px',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium} `,
  maxWidth: '100px',
  border: `2px solid ${themeVars.border.color}`,
  borderRadius: themeVars.border.radius,
  backgroundColor: 'white',
  color: themeVars.color.body,
  fontSize: themeVars.fontSize.medium,
  fontWeight: '500',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  overflow: 'hidden',
  flexShrink: 0,
  
  
  // ':hover': {
  //   backgroundColor: themeVars.color.mutedBackground,
  //   borderColor: themeVars.color.primary1
  // }
})

export const navigationTabLabel = style({
  display: 'block',
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
})

export const activeTab = style({
  // backgroundColor: themeVars.color.primary1,
  color: 'black',
  borderColor: '#2093da',
  
  ':hover': {
    // backgroundColor: themeVars.color.primary1,
    borderColor: '#2093da'
  }
})

// Fixed-position tooltip that renders outside overflow containers
export const fixedTooltip = style({
  position: 'fixed',
  paddingLeft: '0.5rem',
  paddingRight: '0.5rem',
  paddingTop: '0.25rem',
  paddingBottom: '0.25rem',
  backgroundColor: '#1f2937',
  color: '#f3f4f6',
  fontSize: themeVars.fontSize.small,
  borderRadius: '0.25rem',
  whiteSpace: 'nowrap',
  zIndex: 50,
  pointerEvents: 'none',
  transform: 'translateX(-50%)',
  transition: 'opacity 0.15s ease',
})