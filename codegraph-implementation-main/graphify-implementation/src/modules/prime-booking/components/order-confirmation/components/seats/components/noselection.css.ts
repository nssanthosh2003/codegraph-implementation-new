import { style } from '@vanilla-extract/css';
import { themeVars } from "@nevioservicecenter/design-system/theme";

export const flightSection = style({
  margin: themeVars.spacing.medium,
  padding: themeVars.spacing.large,
  width: '100%',
});

export const noSeatsAvailable = style({
  padding: `${themeVars.spacing.large} ${themeVars.spacing.medium}`,
  backgroundColor: '#DF31271F',
  borderRadius: themeVars.border.radius,
  textAlign: 'center',
  fontSize: themeVars.fontSize.small
});

export const noSeatsMessage = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.small
});

export const mainMessage = style({
  fontSize: '12px',
  lineHeight: '20px',
  fontWeight: 'bold'
});

export const operatorNote = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.body,
  fontWeight: 400
});