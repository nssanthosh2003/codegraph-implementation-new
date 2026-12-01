import { style } from '@vanilla-extract/css';

export const fareTypesContainer = style({
  width: '100%',
  height: '100%',
  padding: '24px',
  boxSizing: 'border-box',
});

export const threeColumnTable = style({
  width: '100%',
  height: '100%',
});

export const hiddenFileInput = style({
  display: 'none',
});

export const errorMessage = style({
  color: 'red',
  backgroundColor: '#ffebee',
  padding: '12px',
  borderRadius: '4px',
  marginBottom: '16px',
  border: '1px solid #ffcdd2',
});

export const errorCloseButton = style({
  marginLeft: '8px',
  padding: '2px 8px',
  backgroundColor: 'transparent',
  border: '1px solid #d32f2f',
  borderRadius: '2px',
  color: '#d32f2f',
  cursor: 'pointer',
});

export const uploadProgressMessage = style({
  color: '#1976d2',
  backgroundColor: '#e3f2fd',
  padding: '12px',
  borderRadius: '4px',
  marginBottom: '16px',
  border: '1px solid #bbdefb',
});