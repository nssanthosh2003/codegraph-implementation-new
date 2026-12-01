import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const container = style({
  margin: `0 0 8px 0`,
});

export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  background: 'none',
  border: 'none',
  padding: `0 0`,
  fontSize: themeVars.fontSize.medium,
  fontWeight: '400',
  color: themeVars.color.body,
  cursor: 'pointer',
  outline: 'none',
  marginBottom: '8px',
});

export const headerText = style({
  display: 'flex',
  gap: '4px',
  alignItems: 'center'
})

export const list = style({
  paddingLeft:'14px',
});

export const row = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: `0 0`,
  fontSize: '12px',
  color: '#666666',
  marginBottom: '8px',
});

export const name = style({
  fontWeight: 'regular',
});

export const amount = style({
  fontWeight: 'regular',
});

export const icon = style({
  fill: themeVars.color.heading
})