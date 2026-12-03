/**
 * PayeeDetailsTabs Component Styles
 * Passenger selection tabs
 */
import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const tabsContainer = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  gap: "8px",
  padding: "0",
  backgroundColor: "white",
});

export const outerContainer = style({
  display:"flex",
  justifyContent:"space-between",
});

export const tab = style({
  background: "#FFFFFF 0% 0% no-repeat padding-box",
  borderRadius: "4px",
  padding: "8px 14px",
  fontSize: themeVars.fontSize.medium,
  fontWeight: "500",
  fontFamily: themeVars.font.body,
  color: themeVars.color.body,
  border: `1px solid ${themeVars.border.color}`,
  cursor: "pointer",
  transition: "all 0.2s ease",
  ":hover": {
    backgroundColor: themeVars.color.primary3,
  },
});

export const tabSelected = style({
  backgroundColor: "white",
  color: themeVars.color.primary1,
  borderColor: themeVars.color.primary1,
  fontWeight: "600",
});

export const tabOthers = style({
  marginLeft: "8px",
});
