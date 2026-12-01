import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const section = style({
  flex: 1,
  minWidth: 0,
  gap: "0.5rem",
  borderBottom: "1.5px solid #e5e7eb",
  borderRight: "1.5px solid #e5e7eb",
  padding: "16px 7px 13px 12px",
  ":last-child": {
    borderRight: "none",
  },
  // padding: "8px 12px",
});
export const noBorderRight= style({
  borderRight:"0px"
})

export const sectionHeader = style({
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
});
export const selectAllContainer = style({
  display: "flex",
  alignItems: "center",
  gap: "6px",
});
export const sectionTitle = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 600,
  color: "#1A1A1A",
  marginBottom: "4px",
});

export const promoRow = style({
  display: "flex",
  gap: "8px",
  alignItems: "center",
  marginBottom: "8px",
});

export const promoInput = style({
  // padding: "6px 12px",
  fontSize: "13px",
  border: "1px solid #d1d5db",
  borderRadius: themeVars.border.radius,
  outline: "none",
  ":focus": {
    borderColor: "#3b82f6",
  },
});
export const count = style({
  fontWeight: "normal",
  color: "#1A1A1A",
  fontSize: themeVars.fontSize.medium,
});
export const applyButton = style({
  color: "#3b82f6",
  fontSize: "13px",
  fontWeight: 500,
  background: "none",
  border: "none",
  cursor: "pointer",
  padding: "0",
  ":hover": {
    textDecoration: "underline",
  },
});

export const applyPromoCodeLink = style({
  fontSize: "13px",
  fontWeight: 500,
  color: "#9ca3af",
  cursor: "not-allowed",
  userSelect: "none",
  opacity: 0.6,
  pointerEvents: "none",
});

export const dropdownContainer = style({
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "8px 12px",
  border: "1px solid #d1d5db",
  borderRadius: themeVars.border.radius,
  backgroundColor: themeVars.color.teritary,
});

export const placeholder = style({
  fontSize: "13px",
  color: "#6b7280",
});

export const removeButton = style({
  background: "none",
  border: "none",
  color: "#6b7280",
  fontSize: "16px",
  cursor: "pointer",
  padding: "0",
  lineHeight: 1,
  ":hover": {
    color: "#1f2937",
  },
});

export const dropdownArrow = style({
  fontSize: "10px",
  color: "#6b7280",
});

export const segmentRow = style({
  display: "flex",
  alignItems: "center",
  gap: "12px",
  padding: "8px 12px",
  border: "1px solid #d1d5db",
  borderRadius: themeVars.border.radius,
  backgroundColor: themeVars.color.teritary,
});

export const checkboxLabel = style({
  display: "flex",
  alignItems: "center",
  gap: "6px",
  fontSize: themeVars.fontSize.medium,
  color: "#1A1A1A",
  cursor: "pointer",
  whiteSpace: "nowrap"
});

export const checkbox = style({
  width: "12px",
  height: "12px",
  cursor: "pointer",
  background: "#00000000 0% 0% no-repeat padding-box",
  accentColor: "#3b82f6",
});
