import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const tabs = style({
    display: 'flex',
    flexDirection: 'column',
    gap: '0px',
    width:'64px',
    height: '100%',
});

export const tabItem = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '0px',
});

export const iconWrapper = style({
  cursor: 'pointer',
  width:'62px',
  height:'64px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.2s',
});

export const iconActive = style({
  cursor: 'pointer',
  width: '65px',
  height: '64px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: themeVars.color.primary2,
  borderRight: `1px solid ${themeVars.color.primary1}`,
  transition: 'all 0.2s',
});


export const tabActive = style({
  backgroundColor: '#eff6ff',
  border: `1px solid ${themeVars.color.primary1}`,
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: '500',
  color: '#1e40af',
});


export const label = style({
  fontSize: '12px',
  fontWeight: '600',
  textAlign: 'center',
  color: '#1A1A1A',
  marginTop: '2px',
});

// Services Display Styles
export const servicesContainer = style({
  padding: '16px',
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
  marginTop: '16px',
  // maxHeight: '400px',
  // overflowY: 'auto',
  maxHeight: 'calc(80vh - 150px)', // Prevent UI from expanding beyond viewport
  overflowY: 'auto', // Enable vertical scrolling
  overflowX: 'hidden', // Prevent horizontal scrolling
  scrollbarWidth: 'none', // Hide scrollbar for Firefox
  '::-webkit-scrollbar': {
    display: 'none', // Hide scrollbar for webkit browsers
  },
});

export const errorMessage = style({
  color: '#dc3545',
  fontWeight: '500',
  padding: '12px',
  backgroundColor: '#f8d7da',
  // borderRadius: '4px',
  // border: '1px solid #f5c6cb',
});

export const serviceCategory = style({
  marginBottom: '16px',
});

export const servicesList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

export const serviceItem = style({
  backgroundColor: 'white',
  padding: '12px',
  borderRadius: '6px',
  border: '1px solid #e9ecef',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
});

export const serviceInfo = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '4px',
});

export const serviceName = style({
  fontWeight: '600',
  color: '#212529',
});

export const serviceLevel = style({
  fontSize: '12px',
  color: '#6c757d',
  backgroundColor: '#e9ecef',
  padding: '2px 6px',
  borderRadius: '4px',
});

export const servicePrice = style({
  fontSize: '14px',
  fontWeight: '600',
  color: '#28a745',
  textAlign: 'right',
});

export const serviceDetails = style({
  display: 'flex',
  gap: '12px',
  marginTop: '8px',
  fontSize: '11px',
  color: '#6c757d',
});

export const quotaStatus = style({
  backgroundColor: '#fff3cd',
  padding: '2px 6px',
  borderRadius: '4px',
  color: '#856404',
});

