import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";
import { calc } from "@vanilla-extract/css-utils";

export const collapsedHeader = style({
  height: "2.1rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  backgroundColor: "#F2F2F2",
  border: 'none',
  borderTopLeftRadius: themeVars.border.radius,
  borderTopRightRadius: themeVars.border.radius,
  padding: "1rem",
  overflow: 'hidden',
});

export const fromToText = style({
  display: "inline-flex",
  alignItems: "center",
  gap: "0.5rem",
  fontSize: themeVars.fontSize.large,
  fontWeight: "bold",
  color: "#000532",
});

export const routeCode = style({
  letterSpacing: "0.01em",
});

export const routeIcon = style({
  width: "1.25rem",
  height: "1.25rem",
  verticalAlign: "middle",
});

export const legDivider = style({
  color: themeVars.border.color,
  margin: "0 0.2rem",
});

export const datePassengerText = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.body,
});

export const divider = style({
  color: themeVars.border.color,
  padding: "0.2rem",
  height: "4px",
  width: "4px",
});

export const dividerLine = style({
  color: "#1A1A1A",
  padding: "0.2rem",
});

export const searchButton = style({
  display: "flex",
  gap: "0.75rem",
});
