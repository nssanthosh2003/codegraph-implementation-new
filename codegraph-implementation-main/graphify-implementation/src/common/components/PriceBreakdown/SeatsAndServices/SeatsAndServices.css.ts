import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const container = style({
  display: 'flex',
  flexDirection: 'column',
  margin: `6px 0 8px 0`,
  gap: '4px'
});

export const header = style({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  background: 'none',
  border: 'none',
  padding: `0 0`,
  fontSize: '12px',
  fontWeight: '700',
  color: themeVars.color.body,
  cursor: 'pointer',
  outline: 'none',
  gap: '4px',
  marginBottom: '8px',
});

export const list = style({
    paddingLeft: '14px'
})

export const row = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: `0 0`,
  fontSize: '12px',
  color: themeVars.color.body,
  marginBottom: '8px',
});

export const icon = style({
  fill: themeVars.color.heading
})