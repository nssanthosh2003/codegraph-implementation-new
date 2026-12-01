import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const container = style({
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: themeVars.color.primary3,
    borderRadius: '0.5rem',
    alignItems: 'center',
    padding: '0.5rem'
});

export const boldText = style({
    color: themeVars.color.body,
    fontSize: '12px',
    fontWeight: 'bold'
});

export const text = style({
    color: '#6b7280',
    fontSize: '12px'
});