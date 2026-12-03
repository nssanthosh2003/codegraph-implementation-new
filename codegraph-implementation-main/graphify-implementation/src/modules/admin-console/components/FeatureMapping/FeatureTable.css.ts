import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const tableContainer = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: '1200px',
  margin: '0 auto', // Center the table
  backgroundColor: '#FFFFFF',
  borderRadius: '8px',
  overflow: 'hidden',
  border: '1px solid #E5E7EB'
})

export const tableHeader = style({
  display: 'flex',
  alignItems: 'center',
  backgroundColor: '#F9FAFB',
  borderBottom: '1px solid #E5E7EB',
  padding: '12px 16px',
  fontSize: themeVars.fontSize.large,
  fontWeight: '600',
  color: '#374151'
})

export const enableHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '48px',
  flexShrink: 0,
  marginRight: '16px'
})

export const headerIcon = style({
  cursor: 'pointer',
  padding: '8px',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  ':hover': {
    backgroundColor: '#E5E7EB'
  }
})

export const featureNameHeader = style({
  flex: '1',
  minWidth: '200px',
  marginRight: '16px'
})

export const columnHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  marginRight: '16px',
  width: '120px',
  ':last-child': {
    marginRight: 0
  }
})

export const headerText = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: '600',
  color: '#374151',
  whiteSpace: 'nowrap'
})

export const featuresContainer = style({
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '600px', // Set max height for scrolling
  overflowY: 'auto'
})

export const loadingState = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '40px 16px',
  color: '#6B7280',
  fontSize: themeVars.fontSize.large
})

export const emptyState = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '40px 16px',
  color: '#6B7280'
})

export const emptyText = style({
  fontSize: themeVars.fontSize.large,
  textAlign: 'center',
  margin: 0
})