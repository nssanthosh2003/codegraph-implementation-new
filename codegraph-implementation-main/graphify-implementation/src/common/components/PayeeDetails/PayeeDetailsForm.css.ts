/**
 * PayeeDetailsForm Component Styles
 * Form fields for payee information
 */
import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style, globalStyle } from "@vanilla-extract/css";

export const formGrid = style({
  display: "grid",
  gridTemplateColumns: "repeat(4, 1fr)",
  gap: "16px",
  padding: "20px",
  paddingBottom: "0px",
  backgroundColor: "white",
});

export const formField = style({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
});

export const formFieldHalf = style({
  gridColumn: "span 1",
});

export const span3 = style({
  gridColumn: "span 3",
});

export const formFieldFull = style({
  gridColumn: "span 4",
});

export const label = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: "500",
  fontFamily: "Roboto",
  color: themeVars.color.body,
});

export const required = style({
  color: "#DF3127",
  fontFamily: "Roboto", // Red asterisk
});

export const input = style({
  padding: "8px",
  fontSize: themeVars.fontSize.medium,
  fontFamily: themeVars.font.body,
  color: "#1A1A1A;",
  fontWeight: "600",
  background: "#FFFFFF 0% 0% no-repeat padding-box",
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: "4px",
  outline: "none",
  transition: "border-color 0.2s ease",
  ":focus": {
    borderColor: themeVars.color.primary1,
  },
  "::placeholder": {
    color: themeVars.color.mutedText,
  },
});

export const textarea = style({
  padding: "10px 12px",
  fontSize: themeVars.fontSize.medium,
  fontFamily: themeVars.font.body,
  color: themeVars.color.body,
  backgroundColor: "white",
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: "4px",
  outline: "none",
  resize: "vertical",
  minHeight: "60px",
  transition: "border-color 0.2s ease",
  ":focus": {
    borderColor: themeVars.color.primary1,
  },
  "::placeholder": {
    color: themeVars.color.mutedText,
  },
});

export const select = style({
  padding: "10px 12px",
  fontSize: themeVars.fontSize.medium,
  fontFamily: themeVars.font.body,
  color: themeVars.color.body,
  backgroundColor: "white",
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: themeVars.border.radius,
  outline: "none",
  cursor: "pointer",
  transition: "border-color 0.2s ease",
  ":focus": {
    borderColor: themeVars.color.primary1,
  },
});

export const inputError = style({
  borderColor: "#DC2626 !important", // Red border for error state
  ":focus": {
    borderColor: "#DC2626 !important",
  },
});

export const errorMessage = style({
  fontSize: themeVars.fontSize.small,
  color: "#DC2626", // Red error text
  fontFamily: themeVars.font.body,
  marginTop: "4px",
});

export const countryFieldWrapper = style({});

globalStyle(`${countryFieldWrapper} input`, {
  fontWeight: 600,
  color: "#1A1A1A",
});

export const characterCounter = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.mutedText,
  fontFamily: themeVars.font.body,
  marginTop: "4px",
  textAlign: "right",
});
