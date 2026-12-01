/**
 * PayeeDetails Component Styles
 * Slide-down panel for payee details form
 */
import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style, keyframes, globalStyle } from "@vanilla-extract/css";

const slideDown = keyframes({
  from: {
    opacity: 0,
    maxHeight: 0,
  },
  to: {
    opacity: 1,
    maxHeight: "600px",
  },
});

const slideUp = keyframes({
  from: {
    opacity: 1,
    maxHeight: "600px",
  },
  to: {
    opacity: 0,
    maxHeight: 0,
  },
});

export const container = style({
  backgroundColor: "white",
  borderTop: `1px solid ${themeVars.border.color}`,
  overflow: "hidden",
});

export const containerOpen = style({
  animation: `${slideDown} 0.3s ease-out forwards`,
});

export const containerClosed = style({
  animation: `${slideUp} 0.3s ease-out forwards`,
});

export const header = style({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "12px 20px",
  paddingBottom: "8px",
});
export const headerSubTitle = style({
  textAlign: "left",
  fontWeight: "bold",
  fontFamily: "Roboto",
  fontSize: themeVars.fontSize.medium,
  letterSpacing: "0px",
  color: "#1A1A1A",
});
export const headerTitle = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: "600",
  fontFamily: themeVars.font.heading,
  color: themeVars.color.body,
});

export const headerLeft = style({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "8px",
});

export const headerRight = style({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  justifyContent: "center",
});

export const deselectPaxContainer=style({
  marginTop:"5px",
  fontSize:themeVars.fontSize.medium,
  color:themeVars.color.primary1,
  fontFamily:themeVars.font.body,
  cursor: "pointer",
  selectors: {
    "&:disabled": {
      opacity: 0.5,
      cursor: "not-allowed",
      color: themeVars.color.mutedText,
    },
  },
});

export const totalPayable = style({
  display: "flex",
  alignItems: "center",
  gap: "8px",
});

export const totalLabel = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.body,
  fontFamily:themeVars.font.body
});

export const totalAmount = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: "700",
  color: themeVars.color.body,
});

export const expiryTimer = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: "500",
  color: "#DF3127", // Red for urgency
});

export const content = style({
  paddingTop: "0px 20px 0px 20px",
  marginLeft: "12px",
  marginRight: "12px",
});

export const formContainer = style({
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: "8px",
  overflow: "hidden",
  paddingBottom: "16px",
});

export const footer = style({
  display: "flex",
  justifyContent: "flex-end",
  padding: "16px 20px",
  backgroundColor: "white",
  gap:"8px"
});

export const cancelButton = style({
  backgroundColor: "transparent",
  color: themeVars.color.mutedText,
  padding: "4px 23px",
  borderRadius: "4px",
  fontSize: themeVars.fontSize.medium,
  fontWeight: "500",
  fontFamily: "Roboto",
  border: `1px solid ${themeVars.border.color}`,
  cursor: "pointer",
  transition: "all 0.2s ease",
  ":hover": {
    backgroundColor: "#f5f5f5",
    color: themeVars.color.body,
  },
  ":disabled": {
    opacity: 0.6,
    cursor: "not-allowed",
  },
});

export const confirmButton = style({
  backgroundColor: themeVars.color.primary1,
  color: "#ffffff",
  padding: "4px 23px",
  borderRadius: "4px",
  fontSize: themeVars.fontSize.medium,
  fontWeight: "500",
  fontFamily: "Roboto",
  border: "none",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  transition: "background-color 0.2s ease",
  ":hover": {
    opacity: 0.9,
  },
  ":disabled": {
    backgroundColor: themeVars.color.mutedText,
    cursor: "not-allowed",
    opacity: 0.6,
  },
});

export const spinner = style({
  width: "16px",
  height: "16px",
  border: "2px solid transparent",
  borderTop: "2px solid white",
  borderRadius: "50%",
  animation: "spin 1s linear infinite",
});

// Add keyframes for spinner animation
globalStyle(`@keyframes spin`, {
  "0%": { transform: "rotate(0deg)" },
  "100%": { transform: "rotate(360deg)" },
});
