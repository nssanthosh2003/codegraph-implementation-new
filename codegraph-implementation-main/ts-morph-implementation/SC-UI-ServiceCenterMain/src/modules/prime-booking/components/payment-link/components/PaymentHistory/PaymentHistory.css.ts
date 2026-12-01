import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: '#FFFFFF',
  borderRadius: themeVars.border.radius,
  overflow: 'hidden',
  width: '100%',
  minWidth: 0,
  paddingLeft:"13px",
  paddingRight:"13px",
  marginBottom:"25px"
})

export const header = style({
  padding: `${themeVars.spacing.medium} ${themeVars.spacing.small}`,
  display:"flex",
  justifyContent:"space-between"
})

export const paymentExpiryTime=style({  
    fontSize: themeVars.fontSize.medium,
    fontWeight: "500",
    color: "#DF3127",
});

export const paymentExpiryTimeExpired=style({  
    fontSize: themeVars.fontSize.medium,
    fontWeight: "500",
    color: "#808080",
});

export const paymentLinkContainer=style({
  background: "#F2F2F2 0% 0% no-repeat padding-box",
  border: "1px solid #80808080",
  borderRadius: themeVars.border.radius,
  fontSize:themeVars.fontSize.medium,
  fontFamily:themeVars.font.body,
  padding:"8px",
  width:"100%",
  display:"flex",
  alignItems:"center",
  justifyContent:"space-between",
  marginBottom:"16px"
});

export const paymentLinkWrapper = style({
  display: "flex",
  alignItems: "center",
  justifyContent:"flex-start",
  gap: "3px",
  minWidth: 0
});

export const paymentLink=style({
  textAlign: "left",
  letterSpacing: "0px",
  color: "#1A1A1A",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  flex: 1
});

export const copyButton = style({
  background: "none",
  border: "none",
  cursor: "pointer",
  padding: "4px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#1A1A1A",
  borderRadius: "4px",
  transition: "background-color 0.2s ease",
  ':active': {
    transform: 'scale(0.95)'
  }
});

export const copySuccessText = style({
  fontSize: themeVars.fontSize.small,
  fontWeight: 500,
  color:"#B3B3B3",
  marginLeft: "8px",
  animation: "fadeIn 0.2s ease-in"
});

export const resendContainer=style({
  color:themeVars.color.primary1,
  display:"flex",
  alignItems:'center',
  gap:"8px",
  fontSize:themeVars.fontSize.small,
  fontWeight:600
});

export const title = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 600,
  color: themeVars.color.heading,
  margin: 0
})

export const tableHeader = style({
  display: 'grid',
  gridTemplateColumns: "0.3fr 1.2fr 1fr 1.4fr 1.8fr 1.2fr 1.2fr",
  alignItems: 'center',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.small}`,
  borderBottom: `2px solid #1A1A1A`,
  backgroundColor: '#FFFFFF',
  width: '100%'
})

export const headerCell = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 600,
  color: themeVars.color.heading,
  display: 'flex',
  alignItems: 'center'
})

export const headerPaymentIdCell = style([headerCell, {
  paddingLeft: 'calc(16px + 2px)'
}])

export const headerCellWithDivider = style([headerCell, {
  paddingLeft: themeVars.spacing.small,
  borderLeft: `1px solid ${themeVars.border.color}`
}])

export const tableBody = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%'
})

export const loadingContainer = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: themeVars.spacing.large,
  color: themeVars.color.mutedText
})

export const errorContainer = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: themeVars.spacing.large,
  color: '#DC2626'
})

export const emptyContainer = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: themeVars.spacing.large,
  color: themeVars.color.mutedText,
  fontSize: themeVars.fontSize.small
})
