import { themeVars } from '@nevioservicecenter/design-system/theme';
import { style } from '@vanilla-extract/css';

export const overlay = style({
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

export const modalContainer = style({
  width: '90%',
  maxWidth: '465px',
  maxHeight: '80vh',
});

export const modalHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%',
});

export const modalTitle = style({
  fontSize: '16px',
  fontWeight: '600',
  color: '#090D39',
  margin: 0,
});

export const closeButton = style({
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
  ':hover': {
    backgroundColor: '#f3f4f6',
  },
});

export const modalContent = style({
  padding: '16px 0',
  maxHeight: '60vh',
  overflowY: 'auto',
  overflowX: 'hidden',
});

export const flightSection = style({
  marginBottom: '20px',
  paddingBottom: '16px',
  borderBottom: '1px solid #CCCCCC',
  ':last-child': {
    borderBottom: 'none',
  },
});

export const flightHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontSize: '14px',
  fontWeight: '700',
  marginBottom: '12px',
  paddingBottom: '8px',
  color: '#090D39',
});

export const passengerName = style({
  fontSize: '12px',
  color: '#6b7280',
  marginBottom: '0px',
  lineHeight: '1.2',
});

export const passengerSeatInfo = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
});

export const passengerRow = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px'
})

export const seatRow = style({
  display: 'flex',
  alignItems: 'center',
  padding: '0px',
  margin: '0px',
  gap: '3px',
  lineHeight: '1.2',
});

export const seatActions = style({
  display: 'flex',
  gap: '0px',
  marginLeft: 'auto',
});

export const actionButton = style({
  background: 'transparent',
  border: 'none',
  padding: '0 8px',
  cursor: 'pointer',
  color: '#6b7280',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.2s ease',
  ':hover': {
    backgroundColor: '#f3f4f6',
    color: '#374151',
  },
  ':active': {
    backgroundColor: '#e5e7eb',
  },
});

export const seatNumber = style({
  fontSize: '12px',
  color: '#000000',
  fontWeight: '500',
});

export const seatPrice = style({
  fontSize: '12px',
  color: '#6b7280',
});

export const noSeatSelected = style({
  fontSize: '12px',
  color: '#E6A23C',
  fontWeight: '400',
});

export const noSeatSelection = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#F0F6FF',
  width: '100%',
  minHeight: '70px',
  border: 'none',
  padding: '16px',
  borderRadius: themeVars.border.radius,
  marginBottom: '8px',
  textAlign: 'center',
});

export const serviceName = style({
  fontSize: '12px',
  color: '#000000',
  fontWeight: '600',

});

export const servicePrice = style({
  fontSize: '12px',
  color: '#6b7280',
});
