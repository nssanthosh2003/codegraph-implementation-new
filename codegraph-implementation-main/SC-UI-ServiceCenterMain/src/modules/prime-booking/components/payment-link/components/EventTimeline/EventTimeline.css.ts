import { style } from "@vanilla-extract/css";
import { themeVars } from "@nevioservicecenter/design-system/theme";
import { calc } from "@vanilla-extract/css-utils";

export const flexContainer = style({
  display: "flex",
  alignItems: "stretch",
  position: "relative",
  background: `#F0F4FD 0% 0% no-repeat padding-box`,
});

export const container = style({
  display: "flex",
  width: "40%",
  flexDirection: "column",
  gap: themeVars.spacing.small,
  padding: `${themeVars.spacing.medium} ${themeVars.spacing.large}`,
  backgroundColor: "#F0F4FD",
  position: "relative",
});

export const eventRow = style({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  alignItems: "center",
  gap: themeVars.spacing.large,
});

export const dateTime = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.body,
  fontWeight: 400,
  padding:`clamp(0px,${calc.multiply(themeVars.spacing.medium, 0.75)},10px)`,
});

export const statusWrapper = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: themeVars.spacing.small,
  fontFamily:themeVars.font.body,
  padding:`clamp(0px,${calc.multiply(themeVars.spacing.medium, 0.75)},10px)`,
  fontWeight:600
});

export const chevronButton = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "none",
  border: "none",
  cursor: "pointer",
  padding: 0,
  position: "absolute",
  right: "-12px",
  zIndex: 10,
});

export const chevron = style({
  transition: "transform 0.3s ease",
});

export const chevronRotated = style({
  transition: "transform 0.3s ease",
  transform: "rotate(180deg)",
});

export const headerRow = style({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  alignItems: "center",
  gap: themeVars.spacing.large, 
});

export const headerLabel = style({
  fontSize: themeVars.fontSize.small,
  color:"#1A1A1A",
  fontFamily:themeVars.font.heading,
  opacity:0.5,
  letterSpacing: "0px",
  fontWeight: 500,
  padding:`clamp(0px,${calc.multiply(themeVars.spacing.medium, 0.75)},10px)`,
});

export const chevronButtoncontainer = style({
  width: "24px",
  height: "24px",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
});

export const chevronButtoncontainerOpen = style({
  backgroundColor: "#FFFFFF",
});

export const chevronIcon = style({
  transition: "transform 0.3s ease",
  transform: "rotate(0deg)",
  color: "#1A1A1A",
});

export const chevronIconOpen = style({
  transform: "rotate(180deg)",
});
