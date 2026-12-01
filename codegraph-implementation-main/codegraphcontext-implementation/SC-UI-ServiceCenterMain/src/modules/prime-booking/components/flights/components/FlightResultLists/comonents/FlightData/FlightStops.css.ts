import { themeVars } from '@nevioservicecenter/design-system/theme';
import { style } from '@vanilla-extract/css';

export const container = style({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '4px'
});

export const duration = style({
  fontSize: themeVars.fontSize.small,
  fontWeight: 'normal'
});

export const lineContainer = style({
  position: 'relative',
  width: 'clamp(58px, calc(58px + (100vw - 1440px) * 0.15), 130px)',
  height: '1px',
  backgroundColor: themeVars.color.primary1,
  display: 'flex',
  alignItems: 'center'
});

export const dot = style({
  position: 'absolute',
  width: '4px',
  height: '4px',
  borderRadius: '50%',
  backgroundColor: themeVars.color.primary1,
  zIndex: 2,
  transform: 'translateX(-50%)'
});

export const stopsContainer = style({
  display: 'flex',
  alignItems: 'center',
  gap: '1px',
  fontSize: themeVars.fontSize.small,
  color: '#000000',
  flexWrap: 'nowrap',
  justifyContent: 'center',
  marginLeft: '5px'
});

export const stopsText = style({
  whiteSpace: 'nowrap'
});

export const infoIconWrapper = style({
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  padding: '2px'
});