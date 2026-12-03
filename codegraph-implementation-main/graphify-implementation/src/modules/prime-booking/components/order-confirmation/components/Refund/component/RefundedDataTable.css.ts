

import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  width: '100%',
  overflowX: 'auto',
  backgroundColor: "#F2F2F2",
  borderRadius: '4px',
  padding:'12px',
  marginLeft:'8px',
})

export const Emptycontainer = style({
  width: '100%',
  overflowX: 'auto',
  // backgroundColor: "#F2F2F2",
  borderRadius: '4px',
  padding:'12px',
})
export const redText = style({
  color: '#E53935',
  fontSize:"12px",
  fontWeight: '400',
});

export const greenText = style({
  color: '#3A662E',
  fontSize:"12px",
  fontWeight: '600',
});

export const BlackText = style({
  color: 'black',
  fontSize:"12px",
  fontWeight: '400',
})

export const cardsWrapper = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.medium,
})

export const emptyState = style({
  marginTop: '100px',
  marginLeft: '250px',
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.body,
})

export const loadingState = style({
  marginTop: '100px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})

export const title = style({
  marginTop: '0',
  marginBottom: themeVars.spacing.small,
  fontSize: themeVars.fontSize.large,
  fontWeight: '600',
  color: themeVars.color.body,
})

export const cardTitleWrap = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems:"flex-start",
  gap: '0',
})

export const cardTitleMain = style({
  fontSize: '16px',
  fontWeight: '700',
  lineHeight: '1.2',
  color: '#1A1A1A',
  paddingBottom:'7px',
})

export const cardTitleSubheadline = style({
  marginTop: '0',
  paddingTop: '0',
  fontSize: '13px',
  // lineHeight: '1',
  fontWeight: '500',
  color: '##1A1A1AB3',
})

export const cardHeaderSummary = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0px',
  width: '100%',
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

export const tableContainer = style({
  backgroundColor:"white",
  marginBottom:'5px',
})

export const table = style({
  // width: 'calc(100% - 9px)'
  width:'100%',
  borderCollapse: 'collapse',
  tableLayout: 'fixed',
  backgroundColor: themeVars.color.teritary,
  minWidth: '0',
  paddingLeft:'9',
  // maxWidth:'calc(100% - 9px)',
  maxWidth:'100%',
})

export const colServiceFare = style({ width: '24%' })
export const colAmount = style({ width: '15%' })
export const colStatus = style({ width: '16%' })

export const tableFirstHeadCell = style({
  position: 'relative',
  textAlign: 'left',
  left:'-1px',
  padding:'8px 4px 8px 0px',
  fontSize: themeVars.fontSize.large,
 // fontFamily:'Roboto',
  fontWeight: '600',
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

export const tableHeadCell = style({
  position: 'relative',
  textAlign: 'left',
  paddingTop: themeVars.spacing.medium,
  paddingBottom: '8px',
  paddingLeft: '6px',
  paddingRight: themeVars.spacing.small,
  fontSize: themeVars.fontSize.large,
  //fontFamily:'Roboto',
  fontWeight: '600',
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

export const tableFirstCell = style({
  padding :'8px 8px 8px 0px',
  left:'-1px',
  fontSize: '10px',
  color: themeVars.color.body,
  verticalAlign: 'middle',
});


export const tableCell = style({
  padding:'8px 6px 8px 6px',
  fontSize: '10px',
  color: themeVars.color.body,
  verticalAlign: 'middle',
});

export const Lineseparator = style({
    borderBottom: '1px solid #DADADA',
    width:"100%",
})

export const separatorCell = style({
  padding: '0',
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
  fontSize: '12px',
  fontWeight: '500',
  color: themeVars.color.body,
  lineHeight: '1',
})

export const paidAmountRow = style({
  display: 'inline-flex',
  alignItems: 'flex-start',
  gap: '4px',
  whiteSpace: 'nowrap',
})

export const cancellationDot = style({
  width: '4px',
  height: '4px',
  borderRadius: '50%',
  backgroundColor: '#DADADA',
  display: 'inline-block',
  marginTop:'5px',
  flexShrink: 0,
})

export const paidAmountChevron = style({
  transition: 'transform 0.3s ease',
  transform: 'rotate(0deg)',
  position: 'relative',
  top: '-2px',
  left:'-2px',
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
  fontWeight: '400',
  color: themeVars.color.body,
  lineHeight: '1.4',
  whiteSpace: 'nowrap',
});

export const Primary = style({
  fontSize: themeVars.fontSize.large,
  fontWeight:'400',
 // fontFamily:'Roboto',
})

export const paidAmountPrimary = style({
  marginLeft: '-5px',
})

export const amtPrimary = style({
  fontSize: '12px',
  fontWeight: '600',
  //fontFamily:'Roboto',
  color: themeVars.color.body,
  lineHeight: '1.4',
  whiteSpace: 'nowrap',
});

export const amtSecondary = style({
  fontSize: '12px',
  fontWeight: '550',
  color: '#DF3127',
  lineHeight: '1',
  whiteSpace: 'nowrap',
});

export const InfoIcon = style({
  padding: "2px 0px 0px 3px",
  position: 'relative',
  top: "-2px",
  cursor: "pointer",
  display: 'inline-flex',
  alignItems: 'center',
  verticalAlign: 'middle',
})

export const cellSecondary = style({
  display: 'block',
  fontSize: '10px',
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
