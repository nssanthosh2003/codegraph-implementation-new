import { style } from "@vanilla-extract/css";
import { themeVars } from "@nevioservicecenter/design-system/theme";

export const filterContainer = style({
  display: "flex",
  width: "100%",
  gap: themeVars.spacing.small,
  alignItems: "center",
  justifyContent: "space-between",
  borderRadius: themeVars.border.radius,
  paddingBottom: "8px",
  paddingRight:"15px",
  paddingTop: "10px",
});

export const departingFlightsLabel = style({
  fontStyle: "normal",
  fontWeight: "bold",
  fontSize: "14px",
  lineHeight: "19px",
  fontFamily: themeVars.font.body,
  color: "#000000",
  flexShrink: 0,
  paddingLeft:'16px'
});

export const leftColumn = style({
  display: "flex",
  flexDirection: "column",
  gap: themeVars.spacing.small,
  minWidth: "200px",
});

export const rightColumn = style({
  display: "flex",
  flexDirection: "column",
  gap: themeVars.spacing.medium,
  flex: 1,
  alignItems: "flex-end",
});

export const flightsHeader = style({
  display: "flex",
  alignItems: "center",
  gap: themeVars.spacing.small,
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.body,
});

export const flightsText = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: "bold",
  color: themeVars.color.body,
});

export const connectionBounds = style({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
});

export const multipleConnectionsContainer = style({
  display: "flex",
  alignItems: "center",
  gap: "2px",
});

export const filtersRow = style({
  display: "flex",
  gap: themeVars.spacing.medium,
  alignItems: "center",
  flexWrap: "wrap",
  justifyContent: "space-between",
  width: "100%",
});

export const activeConnectionButton = style({
  backgroundColor: "transparent !important",
  color: `${themeVars.color.primary1} !important`,
  border: "none !important",
  borderRadius: themeVars.border.radius,
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  fontSize: themeVars.fontSize.medium,
  fontWeight: "bold",
  cursor: "pointer",
});

export const inactiveConnectionButton = style({
  backgroundColor: "transparent !important",
  color: "#000000 !important",
  border: "none !important",
  borderRadius: themeVars.border.radius,
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  fontSize: themeVars.fontSize.medium,
  cursor: "pointer",
  ":hover": {
    backgroundColor: `${themeVars.color.mutedBackground} !important`,
  },
  ":disabled": {
    opacity: 0.4,
    cursor: "not-allowed",
  },
});

export const disabledConnectionButton = style({
  backgroundColor: "transparent !important",
  borderColor: "transparent !important",
  color: `${themeVars.color.mutedText} !important`,
  cursor: "not-allowed !important",
});

export const filtersGroup = style({
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
});

export const clearAllButton = style({
  marginBottom: "-2px",
});

export const clearAllButtonActive = style({
  backgroundColor: `${themeVars.color.primary1} !important`,
  color: "white !important",
  borderColor: `${themeVars.color.primary1} !important`,
});

export const clearAllButtonInactive = style({
  backgroundColor: `${themeVars.color.mutedBackground} !important`,
  color: `${themeVars.color.mutedText} !important`,
  borderColor: "#e5e7eb !important",
});

export const sortSection = style({
  display: "flex",
  alignItems: "center",
  gap: themeVars.spacing.large,
  justifyContent: "flex-end",
  width: "100%",
  marginTop: themeVars.spacing.large,
 
});