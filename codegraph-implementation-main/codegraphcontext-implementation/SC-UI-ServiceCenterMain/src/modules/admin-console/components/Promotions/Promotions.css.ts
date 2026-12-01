import { style } from '@vanilla-extract/css';

export const container = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  height: '100%',
});

export const errorMessage = style({
  color: '#ef4444',
  fontSize: '14px',
  marginBottom: '8px',
});

export const successMessage = style({
  color: '#22c55e',
  fontSize: '14px',
  marginBottom: '8px',
});

export const readOnlyCell = style({
  backgroundColor: '#f8f9fa',
  color: '#6b7280',
  pointerEvents: 'none',
});