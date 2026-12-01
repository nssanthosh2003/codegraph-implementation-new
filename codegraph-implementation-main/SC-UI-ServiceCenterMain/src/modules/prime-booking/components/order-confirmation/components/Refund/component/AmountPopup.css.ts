import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const wrapper = style({
  position: 'relative',
  display: 'inline-block',
});

export const popup = style({
  position: 'fixed',
  backgroundColor: '#fff',
  border: '1px solid #DADADA',
  borderRadius: '6px',
  padding: '10px 12px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  zIndex: 1000,
  width: '300px',
  fontSize: '12px',
  color: '#1A1A1A',
  whiteSpace: 'nowrap',
  pointerEvents: 'auto',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  boxSizing: 'border-box',
});

export const popupHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: '8px',
  fontWeight: '700',
  fontSize: '12px',
  paddingBottom: '6px',
  gap: '12px',
});

export const serviceInfo = style({
  fontSize: '10px',
  fontWeight: '400',
  color: '#666',
  marginTop: '2px',
});

export const serviceId = style({
  color: '#999',
});

export const closeBtn = style({
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  fontSize: '13px',
  color: '#666',
  padding: '0',
  lineHeight: '1',
  selectors: {
    '&:hover': { color: '#1A1A1A' },
  },
});

export const row = style({
  display: 'flex',
  justifyContent: 'space-between',
  gap: '16px',
  padding: '2px 0',
});

export const label = style({
  fontSize:"12px",
  color: '#1A1A1A',
  fontWeight:'200',
});

export const value = style({
  color: '#1A1A1A',
  fontSize:'12px',
  fontWeight:'200',
});

export const divider = style({
  borderTop: '1px solid #DADADA',
  margin: '4px 0',
});

export const totalRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  gap: '16px',
  padding: '5px 0px 8px',
  fontWeight: '700',
  borderBottom: '1px solid #DADADA',
  marginBottom:'5px',
});


export const taxHeader = style({
  padding:'5px 0px',
  color: '#1A1A1A',
  fontSize:'12px',
  fontWeight:'200',
})