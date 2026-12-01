import { style } from "@vanilla-extract/css";
import { themeVars } from "@nevioservicecenter/design-system/theme";

export const loadingContainer = style({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  paddingTop: "4rem", // 64px, equivalent to py-16
  paddingBottom: "4rem", // 64px, equivalent to py-16
  gap: "1rem", // 16px, equivalent to space-y-4
  height: "400px"
});
