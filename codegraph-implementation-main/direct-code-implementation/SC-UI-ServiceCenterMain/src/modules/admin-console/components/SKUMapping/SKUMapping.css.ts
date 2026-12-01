import { style } from '@vanilla-extract/css';

export const container = style({
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: '#ffffff',
  borderRadius: '8px',
  minHeight: '90vh',
  width: '100%',
});

export const uploadStatus = style({
  color: '#1976d2',
  backgroundColor: '#e3f2fd',
  padding: '12px',
  borderRadius: '4px',
  marginBottom: '16px',
  border: '1px solid #bbdefb',
});