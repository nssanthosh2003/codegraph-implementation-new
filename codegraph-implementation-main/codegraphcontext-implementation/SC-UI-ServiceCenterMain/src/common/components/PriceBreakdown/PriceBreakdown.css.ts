import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const overlay = style({
  position: 'fixed',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 500
});

export const modalContainer = style({
  display: 'flex',
  flexDirection: 'column',
  margin: '1rem',
  width: '90%',
  maxWidth: '465px',
  height: '70vh',
  backgroundColor: themeVars.color.background,
  borderRadius: themeVars.border.radius,
  overflow: 'hidden',
});

export const headerTab = style({
  display: 'flex',
  flex: 'none',
  justifyContent: 'space-between',
  font: themeVars.font.heading,
  fontSize: '16px',
  fontWeight: 'bold',
  padding: '8px'
});

export const cardContainer = style({
  display: 'flex',
  flexDirection: 'column',
  height: 'calc(70vh - 60px)',
  overflow: 'hidden',
});

export const scrollableContent = style({
  flex: 1,
  overflowY: 'auto',
  overflowX: 'hidden',
  scrollbarWidth: 'thin',
  padding: '8px',
});

export const scrollableContentLoading = style({
  flex: 1,
  overflowY: 'hidden',
  overflowX: 'hidden',
  padding: '8px',
});

export const loadingWrapper = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '60vh',
});

export const bottomContainer = style({
  flexShrink: 0,
  backgroundColor: themeVars.color.primary3,
  padding: '4px 8px',
});

export const passengerSection = style({
  background: themeVars.color.teritary,
  borderBottom: '1px solid #CCCCCC',
  marginBottom: '8px',
  paddingBottom: '8px',
});

export const passengerSectionLast = style({
  background: themeVars.color.teritary,
  paddingBottom: '8px',
});

export const passengerHeader = style({
  background: themeVars.color.teritary,
  color: themeVars.color.body,
  fontWeight: 'bold',
  fontSize: '14px',
  borderRadius: themeVars.border.radius,
});

export const sectionTitle = style({
  color: themeVars.color.body,
  fontWeight: 'bold',
  fontSize: '12px',
  margin: '6px 0',
});

export const row = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontSize: '12px',
  marginBottom: '8px',
});

export const grandTotal = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontSize: '16px',
  fontWeight: '700',
  marginTop: '4px'
});

export const link = style({
  color: themeVars.color.primary1,
  fontWeight: 'medium',
  textDecoration: 'underline',
  cursor: 'pointer',
});

export const bold = style({
  fontWeight: 'bold',
  color: themeVars.color.body,
});

export const divider = style({
  border: 'none',
  borderTop: `1px solid ${themeVars.border.color}`,
  margin: '0 0',
});

export const totalRow = style([
  row,
  {
    fontSize: '12px',
    fontWeight: 'medium',
    color: themeVars.color.body,
    marginTop: '0.5rem',
  },
]);
