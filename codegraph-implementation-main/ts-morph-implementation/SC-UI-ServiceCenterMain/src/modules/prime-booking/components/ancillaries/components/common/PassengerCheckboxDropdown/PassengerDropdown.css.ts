import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";
import { calc } from "@vanilla-extract/css-utils";
import { recipe } from "@vanilla-extract/recipes";

export const container = recipe({
  base: {
    position: "relative",
    width: "100%",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    // overflow: 'hidden',
    vars: {
      "--field-font-size": themeVars.fontSize.medium,
      "--field-height": calc.multiply(
        calc.add("var(--field-font-size)", "4px"),
        2,
      ),
    },
  },
  variants: {
    size: {
      small: {
        vars: {
          "--field-font-size": themeVars.fontSize.small,
        },
      },
      medium: {
        vars: {
          "--field-font-size": themeVars.fontSize.medium,
        },
      },
      large: {
        vars: {
          "--field-font-size": themeVars.fontSize.large,
        },
      },
    },
  },
});

export const label = style({
  color: themeVars.color.body,
  display: "block",
  fontSize: "var(--field-font-size)",
  marginBottom: "4px",
  width: "100%",
  boxSizing: "border-box",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
});

export const input = style({
  display: "flex",
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  backgroundColor: "#FFFFFF",
  color: themeVars.color.body,
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: `clamp(0rem,${themeVars.border.radius},0.5rem)`,
  padding: "0 0.7em",
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
  fontWeight: 500,
  fontSize: "var(--field-font-size)",
  height: "var(--field-height)",
  overflow: "hidden",
  textOverflow: "ellipsis",
});

export const inputDisabled = style({
  cursor: "not-allowed",
  opacity: 0.5,
});

export const required = style({
  color: "#DF3127",
  marginLeft: "0.2em",
});

export const dropdown = style({
  position: "absolute",
  left: 0,
  right: 0,
  backgroundColor: "#FFFFFF",
  border: "none",
  borderRadius: `clamp(0rem,${calc.multiply(themeVars.border.radius, 2)},0.5rem)`,
  boxShadow: themeVars.boxShadow,
  zIndex: 9999,
  maxHeight: "200px",
  overflowY: "auto",
  scrollbarWidth: "none",
});

export const option = style({
  padding: "8px 12px",
  cursor: "pointer",
  fontSize: "var(--field-font-size)",
  whiteSpace: "normal",
  wordWrap: "break-word",
  overflowWrap: "break-word",
  lineHeight: "1.4",
});

export const dropdownOption = style({
  padding: "8px 12px",
  cursor: "pointer",
  fontSize: "var(--field-font-size)",
  whiteSpace: "normal",
  wordWrap: "break-word",
  overflowWrap: "break-word",
  lineHeight: "1.4",
  ":hover": {
    fontWeight: "bold",
  },
});

export const button = style({
  backgroundColor: "transparent",
  border: "none",
  padding: "0 8px",
  fontSize: calc.add("var(--field-font-size)", "4px"),
  color: themeVars.color.body,
  ":disabled": {
    color: "#8C8C8C",
  },
});

export const bar = style({
  color: "#8C8C8C",
  height: calc.add("var(--field-font-size)", "4px"),
});

export const error = style({
  color: "#DF3127",
  fontSize: "var(--field-font-size)",
  marginTop: "4px",
});

export const checkboxOption = style({
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  padding: "8px 12px",
  cursor: "pointer",
  fontSize: "var(--field-font-size)",
  lineHeight: "1.4",
  // ":hover": {
  //   backgroundColor: "#f5f5f5",
  // },
});

export const checkBoxContainer = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  gap: "8px",
});

export const codeContainer = style({
  textAlign: "right",
  font: "normal normal normal 12px/16px Roboto",
  letterSpacing: "0px",
  color: "#1A1A1A80",
});

export const checkboxInput = style({
  accentColor: themeVars.color.primary1,
  cursor: "pointer",
});

export const selectedContainer = style({
  display: "flex",
  flexDirection: "row",
  gap: "4px",
  overflowX: "auto",
  overflowY: "hidden",
  minWidth: 0,
  flex: 1,
  scrollbarWidth: "none",
  "::-webkit-scrollbar": {
    display: "none",
  },
});

export const selectedOptions = style({
  display: "flex",
  gap: "4px",
  alignItems: "center",
  backgroundColor: "#EDEDED",
  padding: "2px 2px",
  borderRadius: themeVars.border.radius,
  fontSize: "var(--field-font-size)",
  fontWeight: 500,
  whiteSpace: "nowrap",
  height: calc.multiply(calc.subtract("var(--field-font-size)", "2px"), 2),
});

export const highlighted = style({
  backgroundColor: themeVars.color.primary3,
});

export const inputError = style({
  borderColor: "#DF3127",
});

export const inputErrorText = style({
  color: "#DF3127",
  fontSize: "var(--field-font-size)",
  marginTop: "4px",
  width: "100%",
  wordBreak: "break-word",
  whiteSpace: "normal",
  overflowWrap: "break-word",
  display: "block",
  overflow: "visible",
  textOverflow: "clip",
});

export const searchableInput = style({
  width: "100%",
  height: "15.33px",
  border: "none",
  outline: "none",
  padding: "0",
});

export const dropdownButton = style({
  padding: "8px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
});

export const counterInput = style({
  border: "none",
  outline: "none",
  background: "transparent",
  width: "auto",
  "::-webkit-outer-spin-button": {
    WebkitAppearance: "none",
    margin: 0,
  },
  "::-webkit-inner-spin-button": {
    WebkitAppearance: "none",
    margin: 0,
  },
});
