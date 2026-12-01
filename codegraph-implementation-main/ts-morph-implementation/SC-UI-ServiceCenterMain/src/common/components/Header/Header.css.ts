import { style } from '@vanilla-extract/css';
import { themeVars } from "@nevioservicecenter/design-system/theme";
import { calc } from '@vanilla-extract/css-utils';

export const header = style({
  paddingLeft: '1rem',
  paddingRight: '1rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: themeVars.color.secondary,
  height: '2.75rem',
});

export const leftSection = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
});

export const logoButton = style({
  width: '8.735rem',
  height: '1.5rem',
  color: 'white',
  cursor: 'pointer',
  transition: 'color 0.15s ease-in-out',
  border: 'none',
  background: 'none',
  padding: 0,
  display: 'flex',
  alignItems: 'center',
  ':hover': {
    color: '#93c5fd',
  },
});

export const separator = style({
  color: '#9ca3af',
});

export const brandName = style({
  fontSize: '1rem',
  fontWeight: 600,
  color: 'white',
  fontFamily: 'Calibri',
});

export const rightSection = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.4rem',
});

export const languageSelect = style({
  backgroundColor: '#374151',
  color: 'white',
  border: '1px solid #4b5563',
  borderRadius: themeVars.border.radius,
  paddingLeft: '0.5rem',
  paddingRight: '0.5rem',
  paddingTop: '0.25rem',
  paddingBottom: '0.25rem',
  fontSize: '0.875rem',
});

export const environmentLabel = style({
  fontSize: '0.875rem',
  fontWeight: 500,
  color: '#d1d5db',
});

export const ardWebHomeLink = style({
  fontSize: '12px',
  color: '#FFFFFF',
  textDecoration: 'none',
  backgroundColor: '#0C1143',
  border: '1px solid #313660',
  borderRadius: '8px',
  width: '56px',
  height: '24px',
  cursor: 'pointer',
  transition: 'all 0.15s ease-in-out',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.25rem',
  backdropFilter: 'blur(8px)',
  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  ':hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    transform: 'translateY(-1px)',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
  },
  ':active': {
    transform: 'translateY(0)',
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
  },
});

export const cockpitLink = style({
  fontSize: '12px',
  color: '#FFFFFF',
  textDecoration: 'none',
  backgroundColor: '#0C1143',
  border: '1px solid #313660',
  borderRadius: '8px',
  width: '74px',
  height: '24px',
  cursor: 'pointer',
  transition: 'all 0.15s ease-in-out',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.25rem',
  backdropFilter: 'blur(8px)',
  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  ':hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    transform: 'translateY(-1px)',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
  },
  ':active': {
    transform: 'translateY(0)',
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
  },
});

export const ardWebHomeLinkDisabled = style({
  fontSize: '12px',
  color: '#FFFFFF',
  textDecoration: 'none',
  backgroundColor: '#0C1143',
  border: '1px solid #313660',
  borderRadius: '8px',
  width: '56px',
  height: '24px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.25rem',
  backdropFilter: 'blur(8px)',
  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  opacity: 0.5,
  cursor: 'not-allowed',
  pointerEvents: 'none',
});

export const userMenuContainer = style({
  position: 'relative',
});

export const userButton = style({
  width: '1.5rem',
  height: '1.5rem',
  border: '1px solid',
  borderColor: '#ffffff',
  color: 'white',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.625rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'background-color 0.15s ease-in-out',
  background: 'none',
  ':hover': {
    backgroundColor: '#6b7280',
  },
  ':disabled': {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
});

// export const extrasButton = style({
//   width: '1.5rem',
//   height: '1.5rem',
//   border: 'none',
//   backgroundColor: 'transparent',
//   color: 'white',
//   borderRadius: '50%',
//   display: 'flex',
//   alignItems: 'center',
//   justifyContent: 'center',
//   cursor: 'pointer',
//   transition: 'background-color 0.15s ease-in-out',
//   padding: 0,
//   ':hover': {
//     backgroundColor: '#6b7280',
//   },
// });
//   cursor: 'pointer',
//   transition: 'background-color 0.15s ease-in-out',
//   ':hover': {
//     backgroundColor: '#6b7280',
//   },
// });

export const dropdown = style({
  position: 'absolute',
  width: '12rem',
  display: 'flex',
  flexDirection: 'column',
  padding: '1rem',
  right: 0,
  marginTop: '0.5rem',
  backgroundColor: 'white',
  borderRadius: `clamp(0rem,${calc.multiply(themeVars.border.radius, 2)},0.5rem)`,
  boxShadow: themeVars.boxShadow,
  border: `1px solid ${themeVars.border.color}`,
  zIndex: 10000,
  fontSize: '0.75rem'
});

export const dropdownButton = style({
  width: '100%',
  textAlign: 'left',
  color: themeVars.color.secondary,
  fontWeight: 500,
  transition: 'background-color 0.15s ease-in-out',
  ':hover': {
    opacity: 0.8,
  },
  ':disabled': {
    cursor: 'not-allowed'
  },
  cursor: 'pointer'
});

export const dropdownItem = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.2rem'
});

export const user = style({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '0.2rem',
  fontWeight: 600,
  fontSize: '0.875rem'
});

export const userIcon = style({
  width: '1.3rem',
  height: '1.3rem',
  backgroundColor: themeVars.color.secondary,
  color: 'white',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.625rem',
  fontWeight: 700,
  transition: 'background-color 0.15s ease-in-out',
});

export const versionInfo = style({
  fontSize: '0.5rem',
  color: '#6b7280',
  fontWeight: 500,
});

export const divider = style({
  width: '100%',
  height: '1px',
  margin: '0.6rem 0',
  backgroundColor: '#d1d5db'
});

export const dropdownHeader = style({
  display: 'flex',
  justifyContent: 'flex-end',
  marginBottom: '0.5rem'
});

export const closeButton = style({
  background: 'none',
  border: 'none',
  fontSize: '1.25rem',
  fontWeight: 'bold',
  color: '#6b7280',
  cursor: 'pointer',
  padding: 0,
  width: '1rem',
  height: '1rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  ':hover': {
    color: '#374151',
  }
});

// Warning Modal Styles
export const warningOverlay = style({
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
});

export const warningModalContainer = style({
  width: '90%',
  maxWidth: '465px',
  maxHeight: '700px'
});

export const warningModalHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%',
});

export const warningModalTitle = style({
  fontSize: '16px',
  fontWeight: 600,
  color: '#090D39',
  margin: 0,
});

export const warningCloseButton = style({
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
  ':hover': {
    backgroundColor: '#f3f4f6',
  },
});

export const warningModalContent = style({
  padding: '16px 0',
  fontSize: '14px',
  color: '#090D39',
  maxHeight: '60vh',
  overflowY: 'auto',
});

// Release Notes Modal Styles
export const modalOverlay = style({
  position: 'fixed',
  top: '44px', // Start below header (header height is 2.75rem = ~44px)
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 1000,
  backgroundColor: 'rgba(0, 0, 0, 0.75)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
});

export const modalContainer = style({
  width: '100%',
  height: '100%',
  backgroundColor: 'white',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column'
});