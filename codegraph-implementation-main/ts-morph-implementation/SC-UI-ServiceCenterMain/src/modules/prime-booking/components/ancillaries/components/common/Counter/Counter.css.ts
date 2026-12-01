import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

export const container = recipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "space-between",
    border: "1px solid #CCCCCC",
    borderRadius: "8px",
    background: "#FFFFFF 0% 0% no-repeat padding-box",
    fontFamily: themeVars.font.body,
    userSelect: "none",
    padding: "0 4px",
    width: "80px",
    gap: "4px",
  },
  variants: {
    size: {
      sm: { height: "28px", fontSize: themeVars.fontSize.small },
      md: { height: "36px", fontSize: themeVars.fontSize.medium },
      lg: { height: "44px", fontSize: themeVars.fontSize.large },
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

export const button = style({
  all: "unset",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "24px",
  height: "24px",
  borderRadius: "50%",
  color: "#111827",
  selectors: {
    "&:disabled": {
      cursor: "not-allowed",
      opacity: 0.4,
    },
  },
});

export const valueText = style({
  flex: 1,
  textAlign: "center",
  fontWeight: 500,
  color: "#1A1A1A",
  fontFamily: themeVars.font.body,
});

export const icons = style({
  width: "8px",
  height: "8px",
  background: "#000532 0% 0% no-repeat padding-box",
});
