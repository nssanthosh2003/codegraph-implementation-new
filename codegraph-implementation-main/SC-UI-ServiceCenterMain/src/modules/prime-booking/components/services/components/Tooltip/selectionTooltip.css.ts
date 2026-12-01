import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const tooltipContainer = style({
  width: '253px',
  padding: '10px',
  backgroundColor: '#ffffff',
  border: '1px solid #e0e4e7',
  borderRadius: '8px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
  fontSize: '14px',
  color: '#333333',
  zIndex: 9999,
  height: 'fit-content',
  fontFamily: 'system-ui, -apple-system, sans-serif'
})

export const tooltipContent = style({
  display: 'flex',
  flexDirection: 'column',
  // gap: '12px'
})

export const tooltipHeader = style({
  fontWeight: 600,
  fontSize: '16px',
  display:'flex',
  alignItems:'flex-end',
  justifyContent:'space-between',
  flex:1,
  // marginBottom: '16px',
  color: '#1a1a1a',
  textAlign: 'left',
  borderBottom: 'none',
  paddingBottom: 0
})

export const closeButton = style({
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
  borderRadius: '4px',
  ':hover': {
    backgroundColor: '#f3f4f6',
  },
});


export const categoryRow = style({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  // marginBottom: '12px',
  padding: '8px 0',
  borderBottom: 'none'
})

export const categoryLeft = style({
  display: 'flex',
  alignItems: 'flex-start',
  // gap: '12px',
  flex: 1
})

export const categoryIcon = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: '24px',
  marginTop: '4px'
})

export const categoryText = style({
  fontSize: '12px',
  fontWeight: 600,
  color: '#1a1a1a',
  // lineHeight: '20px'
})

export const categoryPrice = style({
  fontSize: '11px',
  fontWeight: 600,
  color: '#1a1a1a',
  minWidth: 'fit-content',
  textAlign: 'right'
})

export const detailRow = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  // marginBottom: '8px',
  paddingLeft: '25px',
  fontSize: '8px',
  color: '#666666',
  gap: '4px'
})

export const detailRoute = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flex: 1,
  fontWeight: 500,
  color: themeVars.color.mutedText,
  fontSize: '11px',
  // marginBottom: '2px'
})

export const seatdetails = style({
  display:'flex',
  // gap:'10px',
  alignItems:'flex-start',
  justifyContent:'space-between',
  flex:1,
  paddingLeft:'3px',
  fontWeight: 500,
  color: themeVars.color.heading,
  fontSize: '11px',
  // marginBottom: '2px'
})

export const detailInfo = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '8px'
})

export const detailName = style({
  flex: 1,
  fontSize: '11px',
  color: themeVars.color.heading
  // lineHeight: '18px'
})

export const detailPrice = style({
  fontWeight: 500,
  fontSize: '10px',
  color: '#333333',
  minWidth: 'fit-content',
  display:'flex',
  alignItems:'flex-end',
  justifyContent:'flex-end',
})

export const separator = style({
  width: '100%',
  height: '1px',
  backgroundColor: '#e0e4e7',
  margin: '16px 0 12px 0',
  border: 'none'
})

export const totalRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginTop: '12px',
  paddingTop: '12px',
  borderTop: '1px solid #e0e4e7',
  fontWeight: 700,
  fontSize: '16px'
})

export const totalLabel = style({
  color: '#1a1a1a',
  fontWeight: 700
})

export const totalPrice = style({
  color: '#1a1a1a',
  fontWeight: 700,
  fontSize: '16px'
})

export const emptyState = style({
  padding: '16px',
  textAlign: 'center',
  color: themeVars.color.text,
  fontSize: themeVars.fontSize.medium
})