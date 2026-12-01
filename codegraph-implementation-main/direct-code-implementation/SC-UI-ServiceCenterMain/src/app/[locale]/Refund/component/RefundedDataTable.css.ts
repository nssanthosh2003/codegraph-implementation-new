

import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  width: '100%',
  overflowX: 'auto',
  margin:"10px",
  padding: themeVars.spacing.medium,
  backgroundColor: "#F2F2F2",
  borderRadius: themeVars.border.radius,
})

export const redText = style({
  color: '#E53935',
  fontSize:"12px",
  fontWeight: '300',
});

export const summaryRedText = style([
  redText,
  { fontSize: '10px' },
])

export const greenText = style({
  color: '#3A662E',
  fontSize:"12px",
  fontWeight: '300',
})

export const cardsWrapper = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.medium,
})

export const emptyState = style({
  marginTop: '0',
  marginBottom: '0',
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.mutedText,
})

export const title = style({
  marginTop: '0',
  marginBottom: themeVars.spacing.medium,
  fontSize: themeVars.fontSize.large,
  fontWeight: '600',
  color: themeVars.color.body,
})

export const cardTitleWrap = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems:"flex-start",
  gap: '0',
  paddingTop:'15px',
})

export const cardTitleMain = style({
  fontSize: '14px',
  fontWeight: '700',
  lineHeight: '1.2',
  color: '#1A1A1A',
  paddingBottom:'5px',
})

export const cardTitleSubheadline = style({
  marginTop: '0',
  paddingTop: '0',
  fontSize: '13px',
  lineHeight: '1.2',
  fontWeight: '500',
  color: '##1A1A1AB3',
})

export const cardHeaderSummary = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0px',
  width: '100%',
  paddingTop:"15px",
})

export const cardHeaderTopRow = style({
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  minHeight: '0',
})

export const cardHeaderBottomRow = style({
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  gap: themeVars.spacing.small,
  flexWrap: 'wrap',
})

export const cardHeaderText = style({
  fontSize: '13px',
  lineHeight: '1.4',
  color: '#1A1A1A',
  fontWeight: '500',
})

export const cardHeaderStatus = style({
  fontSize: '12px',
  lineHeight: '1.4',
  color: '#3A662E',
  fontWeight: '700',
  textTransform: 'capitalize',
})

export const cardHeaderRefunded = style({
  fontSize: '12px',
  lineHeight: '1.4',
  color: '#1A1A1A',
  fontWeight: 'bolder',
})

export const table = style({
  width: 'calc(100% - 45px)',
  borderCollapse: 'collapse',
  tableLayout: 'fixed',
  backgroundColor: themeVars.color.teritary,
  minWidth: '0',
  maxWidth: 'calc(100% - 45px)',
  marginLeft:"45px",
})

export const colServiceFare = style({ width: '24%' })
export const colAmount = style({ width: '15%' })
export const colStatus = style({ width: '16%' })

export const tableHeadCell = style({
  position: 'relative',
  textAlign: 'left',
  paddingTop: themeVars.spacing.small,
  paddingBottom: '10px',
  paddingLeft: themeVars.spacing.small,
  paddingRight: themeVars.spacing.small,
  fontSize: '14px',
  fontWeight: '300',
  color: '#1A1A1A',
  borderBottom: '2px solid #1A1A1A',
  whiteSpace: 'nowrap',
  selectors: {
    '&::after': {
      content: '""',
      position: 'absolute',
      right: '0',
      top: '20%',
      height: '60%',
      width: '1px',
      backgroundColor: '#DADADA',
    },
    '&:last-child::after': {
      display: 'none',
    },
  },
})


export const tableCell = style({
  paddingTop: themeVars.spacing.medium,
  paddingBottom: themeVars.spacing.medium,
  paddingLeft: '8px',
  paddingRight: '8px',
  fontSize: '12px',
  color: themeVars.color.body,
  borderBottom: '1px solid #DADADA',
  verticalAlign: 'middle',
})

export const tableCellTopAlign = style({
  verticalAlign: 'top',
})

export const cellStack = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
})

export const HeadPrimary = style({
  fontSize: '10px',
  fontWeight: '500',
  color: themeVars.color.body,
  lineHeight: '1.4',
})

export const paidAmountRow = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  whiteSpace: 'nowrap',
})

export const paidAmountChevron = style({
  transition: 'transform 0.3s ease',
  transform: 'rotate(0deg)',
  flexShrink: 0,
})

export const paidAmountChevronOpen = style([
  paidAmountChevron,
  {
    transform: 'rotate(180deg)',
  },
])

export const separator = style({
    padding:'2px',
    margin:'2px 5px 2px 5px',
})
export const cellPrimary = style({
  fontSize: '12px',
  fontWeight: '300',
  color: themeVars.color.body,
  lineHeight: '1.4',
  whiteSpace: 'nowrap',
})

export const summaryAmount = style([
  cellPrimary,
  { fontSize: '10px' },
])

export const InfoIcon = style({
  padding:"0px 3px",
  cursor:"pointer",
})

export const cellSecondary = style({
  display: 'block',
  fontSize: '11px',
  fontWeight: '400',
  color: "#1A1A1AB3",
  lineHeight: '1.4',
})

export const statusPill = style({
  fontSize: '12px',
  fontWeight: 'bolder',
  color: '#3A662E',
  whiteSpace: 'nowrap',
})

export const infoIconWrapper = style({
  position: 'relative',
  display: 'inline-block',
})

export const infoPopup = style({
  position: 'absolute',
  top: '50%',
  left: '100%',
  transform: 'translateY(-50%)',
  marginLeft: '8px',
  backgroundColor: '#fff',
  border: '1px solid #DADADA',
  borderRadius: '6px',
  padding: '10px 32px 10px 12px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  zIndex: 1000,
  minWidth: '160px',
  fontSize: '12px',
  color: '#1A1A1A',
  whiteSpace: 'nowrap',
})

export const infoPopupClose = style({
  position: 'absolute',
  top: '4px',
  right: '6px',
  cursor: 'pointer',
  fontSize: '14px',
  lineHeight: '1',
  color: '#666',
  background: 'none',
  border: 'none',
  padding: '0',
  selectors: {
    '&:hover': {
      color: '#1A1A1A',
    },
  },
})
