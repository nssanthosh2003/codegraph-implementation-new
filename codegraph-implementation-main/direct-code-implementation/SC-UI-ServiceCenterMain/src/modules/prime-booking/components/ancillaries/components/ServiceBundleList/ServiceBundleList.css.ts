import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const container = style({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  justifyContent: "flex-start",
  padding: "17px 9px 0px 10px",
  borderRight: "1.5px solid #e5e7eb",
  overflowY: "auto",
  alignSelf: "stretch",
  gridRow: "span 2",
  scrollbarWidth: "thin"
});

export const noBundleContainer = style({
  gridColumn: "2 / 4",
  height: "254px",
  overflowY: "auto",
  scrollbarWidth: "none",
  msOverflowStyle: "none",
});

export const AncillaryPanelItem = style({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-start",
  alignItems: "flex-start",
  width: "100%",
  fontSize: themeVars.fontSize.medium,
  border: "1px solid #DADADA",
  borderRadius: "8px",
  padding: "8px",
  cursor: "pointer", gap: "4px",
  transition: "all 0.2s ease",
  fontFamily: themeVars.font.body,
  color: "#1A1A1A",
  fontWeight: "normal",
});

export const AncillaryActivePanel = style({
  backgroundColor: themeVars.color.primary2,
  fontFamily: "Roboto",
  color: "#1A1A1A",
  fontWeight: "medium",
  borderColor: themeVars.color.primary2,
});

export const ServiceType = style({
  fontSize: '14px',
  fontFamily: themeVars.font.body,
  color: themeVars.color.body,
  fontWeight: "500",
});

export const ServiceName = style({
  fontSize: themeVars.fontSize.small,
  fontFamily: themeVars.font.body,
  color: themeVars.color.body,
  width: "80%",
  textOverflow: "ellipsis",
  textWrap: "nowrap"
});

export const PriceDisplay = style({
  paddingTop: "4px",
  fontWeight: "bold"
})


export const AddedItem = style({
  position: "absolute",
  top: "0",
  right: "0",
  display: "inline-flex",
  alignItems: "center",
  gap: "4px",
  padding: "2px",
  backgroundColor: "#C8FEC0",
  borderTopRightRadius: "8px",
  borderBottomLeftRadius: "8px",
  fontSize: "10px",
  fontFamily: themeVars.font.body,
  zIndex: 1,
})