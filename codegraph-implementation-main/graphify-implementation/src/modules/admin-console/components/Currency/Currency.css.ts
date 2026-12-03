import { style, globalStyle } from '@vanilla-extract/css';

export const currencySection = style({
  padding: '16px',
  background: '#f5f5f5',
  borderRadius: '4px',
});

export const dropdownMenu = style({
  maxHeight: '120px',
  minHeight: 'auto',
  height: '120px',
  overflowY: 'auto',
  overflowX: 'hidden',
  zIndex: 1000,
  background: '#fff',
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
  padding: '4px 8px',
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

export const customDropdown = style({
  position: 'relative',
  width: '100%',
});

export const dropdownInput = style({
  width: '100%',
  padding: '8px',
  border: '1px solid #ccc',
  borderRadius: '4px',
  cursor: 'pointer',
  backgroundColor: '#fff',
});

export const dropdownList = style({
  position: 'absolute',
  top: '100%',
  left: 0,
  right: 0,
  backgroundColor: '#fff',
  border: '1px solid #ccc',
  borderRadius: '4px',
  maxHeight: '120px',
  overflowY: 'auto',
  zIndex: 1000,
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
});

export const searchInput = style({
  width: '100%',
  padding: '8px',
  border: 'none',
  borderBottom: '1px solid #eee',
  outline: 'none',
});

export const dropdownOption = style({
  padding: '8px 12px',
  cursor: 'pointer',
  borderBottom: '1px solid #f0f0f0',
  ':hover': {
    backgroundColor: '#f5f5f5',
  },
});

export const threeColumnTable = style({});

// Global styles for dropdown elements within the table
globalStyle(`${threeColumnTable} select`, {
  maxHeight: '120px !important',
  overflowY: 'auto !important',
});

globalStyle(`${threeColumnTable} .select-dropdown`, {
  maxHeight: '120px !important',
  overflowY: 'auto !important',
});

globalStyle(`${threeColumnTable} .dropdown-menu`, {
  maxHeight: '120px !important',
  overflowY: 'auto !important',
});