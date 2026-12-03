import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const wrapper = style({
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  fontFamily: themeVars.font.body,
});

export const amount = style({
  fontSize: themeVars.fontSize.medium,
});

export const original = style({
  textDecoration: "line-through",
  opacity: 0.5,
  fontFamily: themeVars.font.body,
  color: "#DF3127",
  fontSize: themeVars.fontSize.small,
});
