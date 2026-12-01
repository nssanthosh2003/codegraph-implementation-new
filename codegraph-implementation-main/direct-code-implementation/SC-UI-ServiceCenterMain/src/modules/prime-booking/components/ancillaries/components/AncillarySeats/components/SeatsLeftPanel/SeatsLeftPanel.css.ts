import { themeVars } from "@nevioservicecenter/design-system/theme";
import { globalStyle, style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

export const container = style({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  justifyContent: "flex-start",
  padding: "10px",
  gridColumn: "1",
  alignSelf: "stretch",
  borderRight: "1.5px solid #e5e7eb",
  gridRow: "span 2",
});

export const bundles = style({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
});

export const heading = style({
  display: "flex",
  font: themeVars.font.body,
  fontSize: "14px",
  color: themeVars.color.body,
  flexDirection: "column",
  fontWeight: "500",
});
export const seatsegmentheading = style({
  display: "flex",
  alignItems: "center",
  height: "32px",
  fontWeight: "500",
  fontSize: "14px",
  color: "#1A1A1A",
});

export const segmentDetail = style({
  fontWeight: 'bold'
})

export const seatbundle = style({
  font: themeVars.font.body,
  fontSize: "10px",
  color: themeVars.color.body,
});

export const passengerList = style({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  overflowY: "auto",
  maxHeight: "260px",
  scrollbarWidth: "thin"
})

export const seatbundleouter = style({
  font: themeVars.font.body,
  fontSize: "10px",
  color: themeVars.color.body,
  border: "1px solid #DADADA",
  borderRadius: themeVars.border.radius,
  cursor: 'pointer'
});

export const seatbundleinner = recipe({
  base: {
    font: themeVars.font.body,
    fontSize: "10px",
    color: themeVars.color.body,
    opacity: "1",
    margin: "2px",
  },
  variants: {
    active: {
      true: {
        font: themeVars.font.body,
        fontSize: "10px",
        color: themeVars.color.body,
        borderRadius: themeVars.border.radius,
        backgroundColor: themeVars.color.primary3,
        border: `0.5px solid ${themeVars.color.primary2}`,
        opacity: "1",
        margin: "2px",
      }
    }
  }
});

export const seatpassenger = style({
  display: "flex",
  padding: "8px",
  justifyContent: "space-between",
  alignItems: "center",
});

globalStyle(`${seatpassenger} > div:last-of-type`, {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
});

export const header = style({
  display: "flex",
  gap: "16px",
  borderBottom: "1.5px solid #e5e7eb",
});

export const headerButton = recipe({
  base: {
    font: themeVars.font.body,
    fontSize: "12px",
    color: themeVars.color.body,
  },
  variants: {
    active: {
      true: {
        fontWeight: "700",
        borderBottom: `2px solid ${themeVars.color.body}`,
      },
    },
  },
});

export const nobundlecontainer = style({
  display: "flex",
  gap: "10px",
  justifyContent: "center",
  padding: "10px",
  height: "100%",
  borderRight: "1.5px solid #e5e7eb",
  alignItems: "center",
  gridRow: "span 2",
});


export const nobundles = style({
  // flex: 1,
  border: "none",
  background: "transparent",
  fontSize: themeVars.fontSize.medium,
  color: "#1A1A1A",
  fontWeight: "550",
  gap: "2px",
});

export const seatnumber = style({
  display: "flex",
  fontSize: "12px",
  fontWeight: 700,
  alignItems: "center",
  gap: "2px",
});

export const leftText = style({
  width: '190px',
  overflow: 'hidden'
})

export const seatpax = style({
  fontSize: "10px",
  fontWeight: 500
});

export const seatcost = style({
  fontSize: "8px",
});

export const bundlesavailable = style({
  fontSize: "12px",
  display: "flex",
  alignItems: "center",
  gap: "5px",
  marginLeft: "5px",
});

export const seatbundlelist = style({
  display: "flex",
  flexDirection: "column",
  gap: "4px",
  fontSize: "12px",
  margin: "7px 12px 12px 12px",
});

export const bundlesAvailableText = style({
  fontSize: "10px"
});

export const bundlePrice = style({
  fontSize: "10px",
  display: "flex",
  flexDirection: "column",
  alignItems: "end",
  fontWeight: '500'
});

export const discount = style({
  fontSize: "8px",
  color: "#DF3127",
  textDecoration: "line-through"
})

export const noBundle = style({
  display: "flex",
  flexDirection: "row",
  justifyContent: "space-between",
  marginBottom: "9px"
});

export const bundle = style({
  display: "flex",
  flexDirection: "row",
  justifyContent: "space-between",
  // marginBottom: "6px"
});

export const truncate = style({
  width: "200px",
});

export const trun = style({
  display: "block",
  maxWidth: "176px",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
  cursor: "pointer",
});

globalStyle(`${truncate} label`, {
  width: "80%",
  display: "block",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
});