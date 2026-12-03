import { style } from "@vanilla-extract/css";
import { themeVars } from "@nevioservicecenter/design-system/theme";

export const rowWrapper = style({
  borderBottom: `1px solid ${themeVars.border.color}`,
});

export const mainRow = style({
  display: "grid",
  gridTemplateColumns: "0.3fr 1.2fr 1fr 1.4fr 1.8fr 1.2fr 1.2fr",
  alignItems: "center",
  padding: `${themeVars.spacing.medium} ${themeVars.spacing.small}`,
  backgroundColor: "#FFFFFF",
  cursor: "pointer",
  width: "100%",
  transition: "background-color 0.15s ease",
});

export const mainRowExpanded = style({});

export const expandIcon = style({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "flex-start",
  marginRight: "2px",
  transition: "transform 0.2s ease",
});


export const expandIconOpen = style({
  transform: "rotate(180deg)",
});

export const cell = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.body,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  paddingLeft: themeVars.spacing.small,
});

export const expandCell=style([
  cell,
  {
    display:"flex",
    alignItems:"center",
    justifyContent:"middle"
  }
]);

export const paymentIdCell = style([
  cell,
  {
    display: "flex",
    alignItems: "center",
    gap: "2px",
  },
]);

export const paymentIdText = style({
  width: "80%",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  cursor: "default",
});

export const linkCell = style([
  cell,
  {
    display: "flex",
    alignItems: "center",
    gap: themeVars.spacing.small,
  },
]);

export const linkText = style({
  color: themeVars.color.body,
  textDecoration: "none",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const copyButton = style({
  background: "none",
  border: "none",
  cursor: "pointer",
  padding: "2px",
  display: "inline-flex",
  alignItems: "center",
  color: themeVars.color.mutedText,
  ":hover": {
    color: themeVars.color.body,
  },
});

export const actionCell = style({
  display: "flex",
  justifyContent: "flex-start",
});

export const resendButton = style({
  background: "none",
  border: "none",
  color: themeVars.color.primary1,
  fontWeight: 500,
  fontSize: themeVars.fontSize.small,
  cursor: "pointer",
  padding: 0,
  ":hover": {
    textDecoration: "underline",
  },
  ":disabled": {
    color: themeVars.color.mutedText,
    cursor: "not-allowed",
  },
});

export const expandedContent = style({
  overflow: "hidden",
  transition: "max-height 0.3s ease-out",
});

export const expandedContentOpen = style({
  maxHeight: "500px",
});

export const expandedContentClosed = style({
  maxHeight: "0",
});
