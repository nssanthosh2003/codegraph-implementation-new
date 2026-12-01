import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const container = style({
  backgroundColor: '#FFFFFF',
  borderRadius: themeVars.border.radius,
  // padding: '16px',
  overflow: 'hidden',
});

export const boundContainer = style({
  marginBottom: '0.5rem',
});

export const connectionHeader = style({
  padding: `${themeVars.spacing.medium} 0 ${themeVars.spacing.xsmall} 0`,
  fontSize: themeVars.fontSize.large,
  color: themeVars.color.secondary,
  fontWeight: 600,
  backgroundColor: 'white',
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.small,
  marginTop: '1rem',
});

export const boundTitle = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 400,
  color: themeVars.color.body
});

export const routeInfo = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: 600,
  color: themeVars.color.secondary,
  display: 'flex',
  alignItems: 'center'
});

export const noServicesMessage = style({
  padding: '8px 0',
  textAlign: 'left',
  color: '#000000ff',
  fontSize: themeVars.fontSize.medium,
  fontWeight: 600,
});

export const servicesContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
});

export const chevronIcon = style({
  transition: 'transform 0.3s ease',
  marginRight: '12px',
  flexShrink: 0,
  cursor: 'pointer'
});

export const chevronExpanded = style({
  transform: 'rotate(180deg)'
});

export const chevronCollapsed = style({
  transform: 'rotate(0deg)'
});

export const passengersContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
});

export const passengerSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

export const passengerHeader = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'normal',
  color: '#1A1A1A80',
  padding: '4px 0',
});

export const serviceCategories = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px'
 
});

export const categorySection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

export const categoryHeader = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'normal',
  color: '#1A1A1A80',
});

export const serviceItem = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '4px 0',
  fontSize: themeVars.fontSize.medium,
  gap: '16px',
});

export const serviceText = style({
  flex: 1,
  fontWeight: 'bold',
  display: 'block',
});

export const servicePrice = style({
  fontWeight: 600,
  color: '#1A1A1A80',
  marginLeft: '8px',
  display: 'inline',
});

export const passengerSeparator = style({
  height: '1px',
  backgroundColor: '#1A1A1A80',
  margin: '16px 0',
  width: '100%'
});

export const serviceActions = style({
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  flexShrink: 0,
});

export const disabledServiceActions = style({
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  flexShrink: 0,
  opacity: 0.4,
  cursor: 'not-allowed',
  ':hover': {
    cursor: 'not-allowed',
    opacity: 0.3
  }
});

export const serviceCard = style({
  padding: '0',
});

export const serviceHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '0.75rem',
});

export const serviceHeaderOnly = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginBottom: '8px',
});

export const serviceHeaderLeft = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
});

export const serviceTitle = style({
  fontSize: '14px',
  fontWeight: '500',
  color: themeVars.color.secondary,
});

export const changeButton = style({
  color:'#3b82f6',
  border: 'none',
  borderRadius: themeVars.border.radius,
  padding: '4px 8px',
  fontSize: '12px',
  fontWeight: '500',
  cursor: 'pointer',
  backgroundColor: 'transparent',
  flexShrink: 0,
  whiteSpace: 'nowrap',
});

export const serviceDetails = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

export const serviceItemWithButton = style({
  fontSize: '13px',
  color: '#000000ff',
  lineHeight: '1.4',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '12px',
  wordBreak: 'break-word',
  maxWidth: '100%',
});

export const emptyState = style({
  // padding: '1rem',
  textAlign: 'left',
  color: '#000000ff',
});

export const emptyStateTitle = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: '600',
  color: themeVars.color.secondary,
  marginBottom: '0.5rem',
});