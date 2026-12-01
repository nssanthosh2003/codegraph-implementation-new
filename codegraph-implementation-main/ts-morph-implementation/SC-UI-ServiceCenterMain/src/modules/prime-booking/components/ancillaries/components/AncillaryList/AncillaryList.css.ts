import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const ancillaryListItemWrapper = style({
  borderBottom: "1px solid #ccc",
});

export const ancillaryListItemContainer = style({
  display: "grid",
  gridTemplateColumns: "2fr 1fr 0.8fr",
  alignItems: "center",
  gap: "16px",
  padding: "12px 14px 12px 15px",
  fontSize: themeVars.fontSize.medium,
  minHeight: "60px",
  overflowX: "hidden",
});

export const toggleTable = style({
  color: themeVars.color.body,
  fontSize: themeVars.fontSize.medium,
  fontWeight: 500,
  fontFamily: themeVars.font.body,
  cursor: "pointer",
  marginLeft: "12px",
  marginBottom: "12px"
});

export const ancillaryList = style({
  gridColumn: "2 / 4",
  minHeight: 0,
  overflowY: "auto",
  scrollbarWidth: "none",
  msOverflowStyle: "none",

  selectors: {
    "&::-webkit-scrollbar": {
      display: "none",
    },
  },
});

export const bold = style({
  fontWeight: "bold",
});

export const ancillaryListHeader = style({
  letterSpacing: "0px",
  color: "#1A1A1A",
  fontSize: themeVars.fontSize.medium,
  opacity: 1,
  fontFamily: themeVars.font.body,
  paddingTop: "17px",
  paddingLeft: "11px",
  paddingBottom: "9px",
});

export const inputField = style({
  display: "flex",
  alignItems: "flex-start",
  gap: "8px",
  width: "100%",
  maxWidth: "100%",
});

export const checkboxContainer = style({
  paddingTop: "3px",
});

export const emptyState = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  height: "200px",
  color: "#6b7280",
  fontSize: "14px",
  textAlign: "center",
  padding: "20px",
});

export const quantityControl = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  width: "100%",
});

export const quantityButton = style({
  width: "30px",
  height: "30px",
  borderRadius: "4px",
  border: "1px solid #ccc",
  backgroundColor: "#f8f9fa",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "16px",
  fontWeight: "bold",
  color: "#333",
  transition: "all 0.2s ease",

  ":hover": {
    backgroundColor: "#e9ecef",
    borderColor: "#adb5bd",
  },

  ":disabled": {
    backgroundColor: "#e9ecef",
    color: "#6c757d",
    cursor: "not-allowed",
    opacity: "0.6",
  },
});

export const quantityDisplay = style({
  minWidth: "30px",
  textAlign: "center",
  fontSize: "16px",
  fontWeight: "500",
  padding: "0 4px",
});

export const conflictMessage = style({
  fontSize: themeVars.fontSize.small,
  fontFamily: themeVars.font.body,
  color: "grey",
  paddingLeft: "20px",
  paddingBottom: "10px",
  paddingRight: "10px",
});

export const disabledLabel = style({
  opacity: 0.5,
  pointerEvents: "none",
});

export const quantityLabel = style({
  fontSize: "14px",
  color: "#333",
  fontWeight: "400",
});

export const priceContainer = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: "medium",
  color: "#333",
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  justifyContent: "flex-end",
  whiteSpace: "nowrap",
});

export const price = style({
  textAlign: "left",
  fontSize: themeVars.fontSize.medium,
  fontWeight: "bold",
  fontFamily: themeVars.font.body,
  color: "#1A1A1A",
});

export const priceSubTitle = style({
  textAlign: "left",
  fontSize: themeVars.fontSize.small,
  fontFamily: themeVars.font.body,
  color: "#1A1A1A",
});

export const ingredientsToggle = style({
  display: "none",
  background: "none",
  border: "none",
  padding: "2px 0",
  fontSize: "10px",
  cursor: "pointer",
  color: themeVars.color.primary1,
  textDecoration: "none",

  ":disabled": {
    color: "#6c757d",
    cursor: "not-allowed",
    opacity: "0.6",
  },
});

export const ingredientsList = style({
  padding: "0px 0px 0px 44px",
  marginTop: "0px",
});

export const ingredientItem = style({
  fontSize: "10px",
  color: "#1A1A1AB3",
  margin: 0,
});
