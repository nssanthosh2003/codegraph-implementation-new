import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const layoverContainer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: themeVars.spacing.medium,
  width: '100%',
  padding: `${themeVars.spacing.medium} ${themeVars.spacing.large}`
});

export const layoverLine = style({
  width: '200px',
  height: '1px',
  backgroundColor: '#D1D5DB',
  flexShrink: 0
});

export const layoverText = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: themeVars.spacing.small,
  whiteSpace: 'nowrap',
  fontSize: themeVars.fontSize.medium,
  fontWeight: 600,
  color: themeVars.color.secondary
});
