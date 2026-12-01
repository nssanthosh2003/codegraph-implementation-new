import { themeVars } from '@nevioservicecenter/design-system/theme';
import { style, globalStyle } from '@vanilla-extract/css';

export const container = style({});

globalStyle(`${container} [class*="collapsableHeaderContent"]`, {
  color: '#000532',
});

export const content = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  marginTop: '5px',
});

export const rectangleContainer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  backgroundColor: themeVars.color.primary3,
  width: '100%',
  height: '25px',
  border: 'none',
  cursor: 'pointer',
  padding: '0 0.5rem',
  borderRadius: '3px',
  fontSize: '12px',
  marginBottom: '4px',
});

export const placeholder = style({
  fontSize: '0.875rem',
  color: '#6b7280',
  fontStyle: 'italic',
  padding: '1rem 0',
});

export const itemRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%',
});

export const itemCount = style({
  fontSize: '12px',
  fontWeight: '600',
  color: '#1A1A1A',
});

export const itemPrice = style({
  fontSize: '12px',
  fontWeight: 'normal',
  color: '#1A1A1A',
});

export const divider = style({
  width: '241px',
  height: '0.5px',
  backgroundColor: '#CCCCCC',
  marginLeft: '6px',
});
