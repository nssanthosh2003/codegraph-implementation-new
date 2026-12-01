import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const overlay = style({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: themeVars.spacing.large,
});

export const modal = style({
  backgroundColor: '#FFFFFF',
  borderRadius: themeVars.border.radius,
  boxShadow: themeVars.boxShadow,
  width: '240px',
  height: '170px',
  padding: '12px 16px 20px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '12px',
  textAlign: 'center',
});

export const iconWrapper = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

export const title = style({
  fontSize: '16px',
  fontWeight: '500',
  color: themeVars.color.heading,
  margin: 0,
  lineHeight: '1.25',
});

export const actions = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  width: '100%',
  marginTop: '12px',
});

const baseButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: '94px',
  height: '24px',
  padding: '0',
  fontSize: '12px',
  fontWeight: '500',
  whiteSpace: 'nowrap',
  borderRadius: themeVars.border.radius,
  cursor: 'pointer',
  transition: 'opacity 0.2s',
  ':hover': {
    opacity: 0.9,
  },
});

export const keepOrderButton = style([
  baseButton,
  {
    backgroundColor: '#FFFFFF',
    color: themeVars.color.primary1,
    border: `1px solid ${themeVars.color.primary1}`,
  },
]);

export const cancelOrderButton = style([
  baseButton,
  {
    backgroundColor: '#DF3127',
    color: '#FFFFFF',
    border: 'none',
  },
]);

export const cancelOrderButtonDisabled = style([
  baseButton,
  {
    backgroundColor: '#E6E6E6',
    color: '#B3B3B3',
    border: 'none',
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
]);
