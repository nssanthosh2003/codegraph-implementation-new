import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const carrierSection = style({
  padding: themeVars.spacing.large,
  backgroundColor: themeVars.color.teritary,
  borderRadius: '8px',
});