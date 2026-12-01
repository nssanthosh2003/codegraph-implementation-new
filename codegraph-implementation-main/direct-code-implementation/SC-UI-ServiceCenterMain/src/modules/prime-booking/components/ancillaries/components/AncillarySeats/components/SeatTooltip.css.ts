import { style } from '@vanilla-extract/css'
import { globalStyle } from '@vanilla-extract/css'

// Global tooltip positioning styles
globalStyle('.seat-tooltip-container', {
  position: 'static !important',
  overflow: 'visible !important',
})

globalStyle('[data-seat-tooltip-portal]', {
  zIndex: '999999 !important',
  position: 'fixed !important',
})

globalStyle('[data-seat-tooltip-content]', {
  zIndex: '999999 !important',
  position: 'fixed !important',
  pointerEvents: 'none !important',
})

globalStyle('[role="seat-tooltip"]', {
  zIndex: '99999 !important',
})

// Tooltip content styles
export const tooltipContainer = style({
  width: '197px',
  height: '186px',
  background: "white",
  padding:'10px',
  borderRadius:'5px',
  boxShadow:'0px 12px 12px rgba(0, 0, 0, 0.15)',
})

export const tooltipContent = style({
  top: '3.93px',
  left: '4px',
  right: '4px',
})

export const tooltipHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
})

export const seatBadge = style({
  width: '28px',
  height: '28px',
  backgroundColor: '#6D2F99',
  borderRadius: '4px',
  color: 'white',
  fontSize: '10px',
  fontWeight: 'bold',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})

export const discountBadge = style({
  width: '128px',
  height: '18px',
  backgroundColor: '#C8FEC0',
  borderRadius: '4px',
  color: 'black',
  fontSize: '10px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})

export const tooltipRow = style({
  marginTop: '8px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
})

export const seatTypeText = style({
  color: 'black',
  fontSize: '12px',
  fontWeight: 'bold',
})

export const priceContainer = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
})

export const priceText = style({
  color: 'black',
  fontSize: '10px',
  fontWeight: 'bold',
})

export const originalPriceText = style({
  color: '#6b7280',
  fontSize: '9px',
  textDecoration: 'line-through',
})

export const cabinText = style({
  color: '#1A1A1A80',
  fontSize: '10px',
  marginTop: '8px',
  marginBottom: '8px',
})

export const statusText = style({
  fontSize: '12px',
  color: 'black',
  marginTop: '11px',
})