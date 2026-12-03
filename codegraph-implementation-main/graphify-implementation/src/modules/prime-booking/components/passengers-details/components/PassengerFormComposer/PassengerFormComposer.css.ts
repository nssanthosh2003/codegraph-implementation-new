import { style, globalStyle } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

// Main composer container
export const composerContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.large,
  padding: themeVars.spacing.large,
  borderRadius: themeVars.border.radius,
  backgroundColor: themeVars.color.teritary,
  border: `1px solid ${themeVars.border.color}`
})

// Scrollable main wrapper
export const scrollableWrapper = style({
  display: 'flex',
  flexDirection: 'column',
  height: 'auto',
  maxHeight: 'none',
  overflow: 'visible',
  position: 'relative',
  marginTop:'0'
})

// Scrollable content area for forms
export const scrollableContent = style({
  flex: '1',
  // overflowY: 'auto',
  // overflowX: 'hidden',
  // padding: `0 ${themeVars.spacing.medium}`,
  marginBottom: themeVars.spacing.large,
  paddingBottom: themeVars.spacing.large,
  overflowY: 'visible',
  overflowX: 'visible',
  // No position/zIndex here: avoids creating a stacking context that
  // would paint forms above the sticky navigation tabs (zIndex 20).
  
  // Custom scrollbar styling
  '::-webkit-scrollbar': {
    width: '5px'
  },
    '::-webkit-scrollbar-thumb': {
    backgroundColor: 'black',
    borderRadius: '8px'
  },
  '::-webkit-scrollbar-track': {
    backgroundColor: themeVars.color.mutedBackground,
    borderRadius: '8px'
  },

})

// Sticky bottom container for continue button
export const stickyBottomContainer = style({
  position: 'sticky',
  bottom: '0',
  left: '0',
  right: '0',
  backgroundColor: 'rgba(255, 255, 255, 0.95)',
  padding: '0 0',
  backdropFilter: 'blur(8px)',
  // zIndex: 10,
  zIndex: 20,
})

// Composer header
export const composerHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingBottom: themeVars.spacing.medium,
  borderBottom: `1px solid ${themeVars.border.color}`
})

export const composerTitle = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: '600',
  color: themeVars.color.heading,
  margin: 0
})

export const composerStatus = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.small
})

export const statusText = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.body,
  fontWeight: '400'
})

export const errorIndicator = style({
  fontSize: themeVars.fontSize.small,
  color: '#EF4444',
  fontWeight: '600',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.small}`,
  backgroundColor: '#FEF2F2',
  borderRadius: themeVars.border.radius,
  border: `1px solid ${'#EF4444'}`
})

// Passenger forms container
export const passengerFormsContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.large
})

// Add extra spacing to the last passenger form
globalStyle(`${passengerFormsContainer} > *:last-child`, {
  marginBottom: '0'
})



export const passengerFormWrapper = style({
  position: 'relative',
  padding: themeVars.spacing.large,
  borderRadius: themeVars.border.radius,
  backgroundColor: '#FFFFFF',
  border: `1px solid ${themeVars.border.color}`,
  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  transition: 'box-shadow 0.2s ease-in-out',
  
  ':hover': {
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
  },
  
  ':focus-within': {
    boxShadow: `0 0 0 2px ${themeVars.color.primary1}`,
    border: `1px solid ${themeVars.color.primary1}`
  }
})

export const passengerFormHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: themeVars.spacing.large,
  paddingBottom: themeVars.spacing.small,
  borderBottom: `1px solid ${themeVars.border.color}`
})

export const passengerNumber = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: '600',
  color: themeVars.color.heading,
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.small
})

export const apiReference = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.body,
  fontWeight: '400',
  fontStyle: 'italic'
})

export const errorBadge = style({
  fontSize: themeVars.fontSize.small,
  fontWeight: '600',
  color: '#EF4444',
  backgroundColor: '#FEF2F2',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.small}`,
  borderRadius: themeVars.border.radius,
  border: `1px solid ${'#EF4444'}`
})

export const removeButton = style({
  minWidth: 'auto',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  backgroundColor: '#FFFBEB',
  color: '#F59E0B',
  border: `1px solid ${'#F59E0B'}`,
  borderRadius: themeVars.border.radius,
  
  ':hover': {
    backgroundColor: '#F59E0B',
    color: '#FFFFFF'
  }
})

export const overallStatus = style({
  padding: themeVars.spacing.large,
  backgroundColor: themeVars.color.mutedBackground,
  borderRadius: themeVars.border.radius,
  border: `1px solid ${themeVars.border.color}`
})

export const statusSummary = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.heading,
  textAlign: 'center',
  lineHeight: '1.5'
})

export const apiInfo = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.body,
  marginTop: themeVars.spacing.small,
  fontStyle: 'italic'
})

// Responsive styles
export const responsiveContainer = style({
  '@media': {
    [`screen and (max-width: ${'768px'})`]: {
      padding: themeVars.spacing.medium,
      gap: themeVars.spacing.medium
    },
    
    [`screen and (max-width: ${'480px'})`]: {
      padding: themeVars.spacing.small,
      gap: themeVars.spacing.small
    }
  }
})

// Responsive passenger form wrapper
export const responsivePassengerWrapper = style({
  '@media': {
    [`screen and (max-width: ${'768px'})`]: {
      padding: themeVars.spacing.medium
    },
    
    [`screen and (max-width: ${'480px'})`]: {
      padding: themeVars.spacing.small
    }
  }
})

// Responsive header
export const responsiveHeader = style({
  '@media': {
    [`screen and (max-width: ${'480px'})`]: {
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: themeVars.spacing.small
    }
  }
})

// Responsive add passenger controls
export const responsiveAddControls = style({
  '@media': {
    [`screen and (max-width: ${'480px'})`]: {
      flexDirection: 'column'
    }
  }
})

// Responsive scrollable wrapper
export const responsiveScrollableWrapper = style({
  '@media': {
    [`screen and (max-width: ${'768px'})`]: {
      height: 'auto',
      maxHeight: 'none'
    },
    
    [`screen and (max-width: ${'480px'})`]: {
      height: 'auto',
      maxHeight: 'none'
    }
  }
})

// Responsive scrollable content
export const responsiveScrollableContent = style({
  '@media': {
    [`screen and (max-width: ${'768px'})`]: {
      padding: `0 ${themeVars.spacing.small}`
    },
    
    [`screen and (max-width: ${'480px'})`]: {
      padding: `0 ${themeVars.spacing.small}`
    }
  }
})

// Responsive sticky bottom container
export const responsiveStickyBottom = style({
  '@media': {
    [`screen and (max-width: ${'768px'})`]: {
      padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`
    },
    
    [`screen and (max-width: ${'480px'})`]: {
      padding: `${themeVars.spacing.small} ${themeVars.spacing.small}`
    }
  }
})

// Disabled state styles - applied only to form content to preserve scroll
export const disabledWrapper = style({})

// Restores pointer events on scroll container so scrolling works when disabled
export const scrollableWhenDisabled = style({
  pointerEvents: 'auto'
})












