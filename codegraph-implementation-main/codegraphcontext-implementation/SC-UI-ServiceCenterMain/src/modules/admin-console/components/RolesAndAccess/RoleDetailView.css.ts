import { style, globalStyle } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%', // Full width like feature mapping
  height: 'calc(100vh - 36px)', // Keep height calculation
  backgroundColor: themeVars.color.teritary,
  paddingTop: '23px',
  paddingLeft: '24px',
  paddingRight: '24px', // Same as left padding
  paddingBottom: '23px',
  // Remove right margin and border for full width
})

export const header = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  width: '100%',
  marginBottom: '24px'
})

export const titleSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px' // 4px gap like in feature mapping between title and subtitle
})

export const titleRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: '12px'
})

export const backButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '32px',
  height: '32px',
  border: 'none',
  borderRadius: '4px',
  backgroundColor: 'transparent',
  cursor: 'pointer', // Keep cursor only, remove hover background
  color: themeVars.color.body,
})

export const title = style({
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.large,
  fontWeight: 600,
  color: themeVars.color.body,
  margin: 0,
  // Removed paddingTop to prevent overlap
})

export const description = style({
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'normal',
  color: themeVars.color.secondary,
  margin: 0,
  marginLeft: '44px', // Align with title after back button
  maxWidth: '600px',
  lineHeight: '1.5'
})

export const headerActions = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.medium,
  paddingTop: '23px', // 23px top padding for save button
})

export const searchSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  width: '100%',
  marginBottom: '24px'
})

export const searchInput = style({
  width: '100%', // Full width like roles and access section
  height: '32px',
  maxWidth: 'none', // Remove max width restriction
  minWidth: '320px',
  '@media': {
    'screen and (max-width: 800px)': {
      width: '100%',
    }
  }
})

globalStyle(`${searchInput} input`, {
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.large,
  lineHeight: '19px',
})

globalStyle(`${searchInput} input::placeholder`, {
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.large,
  lineHeight: '19px',
})

export const tableSection = style({
  display: 'flex',
  flexDirection: 'column', // Change back to column for proper table structure
  flex: 1,
  overflow: 'hidden',
  width: '100%',
})

// Add table-specific styles from FeatureMapping
export const tableHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  height: '36px',
  padding: `0 ${themeVars.spacing.medium}`,
  borderBottom: '2px solid #000000',
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.large,
  fontWeight: '500'
})

export const featureNameHeader = style({
  display: 'flex',
  alignItems: 'center',
  flex: 1,
  textAlign: 'left',
})

export const columnHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  minWidth: '170px',
})

export const actionColumnHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  textAlign: 'center',
  width: '170px', // Match the data row checkbox section width
  gap: '4px',
  flexDirection: 'row',
  borderLeft: `1px solid ${themeVars.border.color}`,
  paddingRight: themeVars.spacing.medium, // Match data row padding
  paddingLeft: '10px',
})

export const infoIcon = style({
  color: themeVars.color.secondary,
  cursor: 'pointer',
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
      width: '200px',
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

export const enableHeader = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0px',
  marginRight: themeVars.spacing.medium
})

export const headerIcon = style({
  padding: '4px',
  borderLeft: `1px solid ${themeVars.border.color}`,
  borderRight: `1px solid ${themeVars.border.color}`,
  cursor: 'pointer',
  minWidth: '24px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
})

export const headerText = style({
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.large,
  fontWeight: 'bold',
  color: themeVars.color.body,
  letterSpacing: '0.5px',
})

export const featuresContainer = style({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  overflow: 'auto',
  paddingBottom: '16px',
  scrollbarWidth: 'none', /* Firefox */
  msOverflowStyle: 'none', /* IE and Edge */

  /* Hide scrollbar for Chrome, Safari and Opera */
  '::-webkit-scrollbar': {
    display: 'none'
  }
})

export const loadingState = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: themeVars.spacing.large,
  color: themeVars.color.secondary,
  fontSize: themeVars.fontSize.medium
})

export const errorState = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: themeVars.spacing.large,
  color: themeVars.color.primary1,
  fontSize: themeVars.fontSize.medium
})

export const emptyState = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: themeVars.spacing.large,
  color: themeVars.color.secondary,
  fontSize: themeVars.fontSize.medium,
  textAlign: 'center'
})

export const emptyText = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.secondary,
  textAlign: 'center',
  margin: 0
})