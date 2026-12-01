import { themeVars } from "@nevioservicecenter/design-system/theme";
import { globalStyle, style } from "@vanilla-extract/css";
import { calc } from "@vanilla-extract/css-utils";

export const container = style({
  // backgroundColor: themeVars.color.background,
  borderRadius: `${calc.multiply(2, themeVars.border.radius)}`,
  padding: themeVars.spacing.large,
});

export const header = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: "1rem",
  paddingBottom: "3rem",
  border: `1px solid ${themeVars.border.color}`,
});

export const radioButtons = style({
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "12px",
});

export const tripTypeOption = style({
  selectors: {},
});

export const tripTypeOptionSelected = style({
  selectors: {},
});

globalStyle(`${tripTypeOption} label`, {
  fontWeight: "400 !important",
});

globalStyle(`${tripTypeOption} label *`, {
  fontWeight: "400 !important",
});

globalStyle(`${tripTypeOptionSelected} label`, {
  fontWeight: "700 !important",
});

globalStyle(`${tripTypeOptionSelected} label *`, {
  fontWeight: "700 !important",
});

export const topControlsRow = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: themeVars.spacing.large,
  marginBottom: themeVars.spacing.medium,
  width: "100%",
  "@media": {
    "screen and (max-width: 1200px)": {
      flexDirection: "column",
      alignItems: "stretch",
    },
  },
});

export const classPromoGroup = style({
  marginLeft: "auto",
  display: "flex",
  alignItems: "center",
  gap: themeVars.spacing.medium,
  "@media": {
    "screen and (max-width: 1200px)": {
      marginLeft: 0,
      width: "100%",
      gap: themeVars.spacing.small,
    },
    "screen and (max-width: 768px)": {
      flexDirection: "column",
      alignItems: "stretch",
    },
  },
});

export const classTypeField = style({
  minWidth: "150px",
  maxWidth: "220px",
  // width: "auto",
  width: "100%",
  "@media": {
    "screen and (max-width: 768px)": {
      maxWidth: "100%",
    },
  },
});

// Bold placeholder and selected value text inside the trigger
globalStyle('[data-testid="class-types"] span', {
  fontWeight: 600,
});

// Normal weight option labels inside the open dropdown (sibling div of the trigger)
globalStyle('[data-testid="class-types"] + div span', {
  fontWeight: 400,
});


globalStyle('[data-testid="class-types"] + div', {
  marginTop: '2px'
});

export const promoCodeField = style({
  minWidth: "150px",
  maxWidth: "220px",
  width: "100%",
  // borderLeft: `1px solid #d0d0d0`,
  paddingLeft: themeVars.spacing.small,
  "@media": {
    "screen and (max-width: 1200px)": {
      borderLeft: "none",
      paddingLeft: 0,
    },
    "screen and (max-width: 768px)": {
      maxWidth: "100%",
    },
  },
});

export const grid = style({
  display: "grid",
  gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
  gap: "16px",
  marginBottom: "14px",
  width: "100%",
});

export const locationSwapGroup = style({
  gridColumn: "1 / span 2",
  position: "relative",
});

export const locationFieldsGrid = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "16px",
});

export const swapButton = style({
  position: "absolute",
  top: "29px",
  left: "50%",
  transform: "translate(-50%, 0)",
  width: "20px",
  height: "20px",
  borderRadius: "0.2rem",
  // border: `1px solid ${themeVars.border.color}`,
  backgroundColor: '#0C66E1',
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 2,
  cursor: "pointer",
  selectors: {
    '&:disabled': {
      cursor: "not-allowed",
      backgroundColor: '#E6E6E6' ,
      // color:'#B3B3B3 '
      // opacity: 0.5,
    },
  },
  '@media': {
    'screen and (max-width: 768px)': {
      top: "32px",
    },
  },
});

export const boundLabel = style({
  fontSize: themeVars.fontSize.small,
  fontWeight: 600,
  color: themeVars.color.secondary,
  marginBottom: themeVars.spacing.small,
});

export const gridSpace = style({
  paddingRight: "32px",
});

export const addPassContainer = style({
  display: "flex",
  flexDirection: "row",
  alignItems: "start",
  position: "relative",
  paddingRight: "32px",
});

export const addPassButton = style({
  marginLeft: "8px",
  gap: "0.5rem",
});

export const fromToText = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: "bold",
  color: themeVars.color.secondary,
});

export const datePassengerText = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.body,
});

export const divider = style({
  color: themeVars.border.color,
  // height:'1.5rem',
  // padding: "0.2rem",
});

export const collapsedHeader = style({
  height: "2.1rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  backgroundColor: "#F2F2F2",
  border: `1px solid ${themeVars.border.color}`,
  borderTopLeftRadius: calc.multiply(2, themeVars.border.radius),
  borderTopRightRadius: calc.multiply(2, themeVars.border.radius),
  padding: "1rem",
});

export const searchButton = style({
  display: "flex",
  gap: "0.75rem",
});

export const buttonGroup = style({
  display: "flex",
  justifyContent: "end",
  alignItems: "center",
  gap: "0.5rem",
});

export const sectionLabel = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 600,
  color: themeVars.color.body,
  paddingBottom: "0.5rem",
  // marginBottom: "1rem",
  // marginTop: "1rem",
  // display: "inline-block",
});

export const separatorContainer = style({
  gridColumn: "1 / -1",
  paddingTop: themeVars.spacing.small,
});

export const separator = style({
  border: 0,
  borderTop: `1px solid ${themeVars.border.color}`,
  margin: 0,
  width: "100%",
});


export const deleteButton = style({
  position: "absolute",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  top: "22px",
  right: "0",
  padding: "0.25rem",
  color: "#dc2626",
  height: "2.125rem",
  width: "2rem",
});

 