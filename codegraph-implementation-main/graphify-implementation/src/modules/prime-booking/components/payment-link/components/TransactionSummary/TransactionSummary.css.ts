import { style } from "@vanilla-extract/css";
import { themeVars } from "@nevioservicecenter/design-system/theme";

export const ptsTable = style({
  fontFamily: themeVars.font.body,
  width: "100%",
  tableLayout: "fixed",
});

export const ptsTableHeader = style({
  color: "#85878B",
  fontSize: themeVars.fontSize.small,
  display: "table",
  width: "100%",
  tableLayout: "fixed",
});

export const ptsTableBody = style({
  color: themeVars.font.body,
  fontSize: themeVars.fontSize.medium,
  display: "block",
  maxHeight: "120px",
  overflowY: "auto",
  width: "100%",
});

export const ptsTableBodyRow = style({
  display: "table",
  width: "100%",
  tableLayout: "fixed",
});

export const ptsHeader = style({
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.medium,
  fontWeight: "bold",
});

export const transactionHistoryOpen = style({
  backgroundColor: "#FFFFFF",
  width: "60%",
  opacity: "1",
  overflow: "hidden",
  transition: "opacity 0.3s ease",
  padding: "13px 0 0 24px",
});

export const ptsTableHeaderRow = style({
  display: "table-row",
});

export const ptsTableHeaderCell = style({
  textAlign: "left",
  fontWeight: 500,
  fontSize:themeVars.fontSize.small
});

export const ptsTableBodyCell = style({
  textAlign: "left",
  fontWeight: 400,
  fontSize:themeVars.fontSize.small
});
