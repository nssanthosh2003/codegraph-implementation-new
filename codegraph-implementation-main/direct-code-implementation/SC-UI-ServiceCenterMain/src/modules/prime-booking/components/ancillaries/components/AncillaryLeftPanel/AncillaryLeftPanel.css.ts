import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";
import { calc } from "@vanilla-extract/css-utils";

export const LeftPanelContainer = style({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  justifyContent: "flex-start",
  padding: "17px 9px 0px 10px",
  borderRight: "1.5px solid #e5e7eb",
  overflowY: "auto",
  gridRow: "span 2",
  alignSelf: "stretch",
  minHeight: 0,
  minWidth: 0,
  scrollbarWidth: "none",
  msOverflowStyle: "none",
  selectors: {
    "&::-webkit-scrollbar": {
      display: "none",
    },
  },
});

export const strikethroughPrice = style({
  textDecoration: "line-through",
  opacity: 0.5,
  color: "#DF3127",
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.small,
  paddingLeft: "3px",
});
export const AncillaryPanelItem = style({
  display: "flex",
  flexDirection: "column",
  textAlign: "left",
  justifyContent: "flex-start",
  alignItems: "flex-start",
  width: "100%",
  minHeight: "40px",
  fontSize: themeVars.fontSize.medium,
  border: "1px solid #DADADA",
  borderRadius: "8px",
  padding: "8px",
  cursor: "pointer",
  transition: "all 0.2s ease",
  fontFamily: themeVars.font.body,
  color: "#1A1A1A",
  fontWeight: "normal",
});

export const AncillaryActivePanel = style({
  backgroundColor: themeVars.color.primary2,
  fontFamily: themeVars.font.body,
  color: "#1A1A1A",
  fontWeight: "medium",
  borderColor: themeVars.color.primary2,
  // ":hover": {
  //   backgroundColor: themeVars.color.primary1,
  //   borderColor: themeVars.color.primary1,
  //   color: "white",
  // },
});

export const PriceBlock = style({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  justifyContent: "flex-end",
});

export const PanelItemHeader = style({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  width: "100%",
});

export const PanelItemTitle = style({
  textAlign: "left",
});

export const PanelItemPrice = style({
  textAlign: "right",
});

export const PanelItemUnitText = style({
  textAlign: "right",
  width: "100%",
});

export const PanelSmallFont = style({
  fontSize: themeVars.fontSize.small,
  opacity: 1,
});
