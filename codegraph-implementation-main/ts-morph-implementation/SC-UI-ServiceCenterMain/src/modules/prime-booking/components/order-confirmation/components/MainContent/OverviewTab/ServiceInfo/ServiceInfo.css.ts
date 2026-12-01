import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const serviceInfoContainer = style({
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: 'white',
  borderRadius: themeVars.border.radius,
  // border: `1px solid #E5E7EB`,
  overflow: 'hidden',
  minHeight: 'auto',
  marginTop: themeVars.spacing.small
});

export const passengerListPanel = style({
  width: '100%',
  padding: themeVars.spacing.small,
  marginTop:'0.5rem',
  display: 'flex',
  flexDirection: 'row',
  gap: '1rem',
  overflowX: 'auto'
});

export const passengerCard = style({
  display: 'flex',
  flexDirection: 'column',
  width:'15rem',
  gap: '4px',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  borderRadius: themeVars.border.radius,
  cursor: 'pointer',
  transition: 'all 0.2s ease-in-out',
  backgroundColor: 'white',
  border: '1px solid #E5E7EB',
  selectors: {
    '&:hover': {
      backgroundColor: '#F0F7FF',
      borderColor: '#B3D4FC'
    }
  }
});

export const selectedCard = style({
  backgroundColor: themeVars.color.primary2,
  // backgroundColor:'#9FC6FF',
  borderColor: '#E5E7EB',
  selectors: {
    '&:hover': {
      backgroundColor: '#9FC6FF',
      borderColor: '#E5E7EB'
    }
  }
});

export const passengerInfo = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '8px',
  width: '100%'
});

export const passengerName = style({
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#1A1A1A',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  cursor: 'pointer',
  flex: 1,
  minWidth: 0
});

export const passengerNameSelected = style({
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#1A1A1A',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  cursor: 'pointer',
  flex: 1,
  minWidth: 0
});

export const passengerTypeBadge = style({
  fontSize: '12px',
  color: '#1A1A1A',
  flexShrink: 0,
  whiteSpace: 'nowrap'
});

export const frequentFlyerCard = style({
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#1A1A1A',
  marginLeft: '2px'
});

export const fareFamilyCode = style({
  fontSize: '9px',
  fontWeight: 500,
  color: themeVars.color.heading,
  backgroundColor: themeVars.color.primary3,
  padding: '2px 8px',
  borderRadius: themeVars.border.radius,
  display: 'inline-block',
  width: 'fit-content',
  // marginBottom:'-0.5rem'
});

export const fareFamilyCodeSelected = style({
  fontSize: '9px',
  fontWeight: 500,
  color: themeVars.color.heading,
  backgroundColor: 'white',
  padding: '2px 8px',
  borderRadius: themeVars.border.radius,
  display: 'inline-block',
  width: 'fit-content'
});

export const servicesPanel = style({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: 'white',
  minWidth: 0,
  padding: themeVars.spacing.medium,
});

export const categorySection = style({
  marginBottom: themeVars.spacing.medium,
  paddingBottom: themeVars.spacing.medium,
  borderBottom: '1px solid #D7D7D7',
  selectors: {
    '&:last-child': {
      marginBottom: 0,
      paddingBottom: 0,
      borderBottom: 'none'
    }
  }
});

export const categoryHeader = style({
  marginBottom: themeVars.spacing.small,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: themeVars.spacing.small
});

export const categoryTitle = style({
  fontSize: '12px',
  fontWeight: 700,
  color: '#1A1A1A'
});

export const categoryContent = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.small
});

export const serviceItemsWrapper = style({
  display: 'flex',
  flexDirection: 'column',
  gap: 0
});

export const serviceItem = style({
  display: 'flex',
  justifyContent: 'space-between',
  gap: themeVars.spacing.medium,
  paddingBottom: themeVars.spacing.medium,
  paddingTop: themeVars.spacing.medium,
  borderBottom: '1px solid #E5E7EB',
  selectors: {
    '&:last-of-type': {
      borderBottom: 'none',
      paddingBottom: 0
    }
  }
});

export const serviceInfo = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.small,
  flex: 1
});

export const serviceDetails = style({
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '4px'
});

export const serviceDescription = style({
  fontSize: '12px',
  fontWeight: 400,
  color: '#1A1A1A'
});

export const serviceStatus = style({
  fontSize: '12px',
  fontWeight: 400,
  color: themeVars.color.primary1
});

export const serviceStatusIncluded = style({
  fontSize: '12px',
  fontWeight: 400,
  color: '#6C757D'
});

export const serviceStatusConfirmed = style({
  fontSize: '12px',
  fontWeight: 400,
  color: '#3A662E'
});

export const unpaidService = style({
  fontSize: '12px',
  fontWeight: 400,
  color: '#DF3127'
});

export const serviceStatusPending = style({
  fontSize: '12px',
  fontWeight: 400,
  color: '#EF4444' 
});

export const serviceStatusPaid = style({
  fontSize: '12px',
  fontWeight: 400,
  color: '#3A662E'  // Green color for paid (same as confirmed)
});

export const changeLink = style({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  fontSize: '12px',
  fontWeight: 400,
  color: themeVars.color.primary1,
  textDecoration: 'none',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  position: 'relative',
  selectors: {
    '&:hover': {
      textDecoration: 'underline'
    }
  }
});

export const tooltip = style({
  visibility: 'hidden',
  opacity: 0,
  position: 'absolute',
  bottom: '100%',
  right: 0,
  marginBottom: '6px',
  backgroundColor: '#333333',
  color: '#ffffff',
  fontSize: '11px',
  fontWeight: 400,
  padding: '6px 10px',
  borderRadius: themeVars.border.radius,
  whiteSpace: 'nowrap',
  zIndex: 100,
  pointerEvents: 'none',
  transition: 'opacity 0.2s ease, visibility 0.2s ease',
  selectors: {
    [`${changeLink}:hover &`]: {
      visibility: 'visible',
      opacity: 1
    }
  }
});

export const addLink = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: '4px',
  minWidth: '78px',
  fontSize: '12px',
  fontWeight: 400,
  color: themeVars.color.primary1,
  textDecoration: 'none',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  selectors: {
    '&:hover': {
      textDecoration: 'underline'
    }
  }
});

export const addLinkDisabled = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: '4px',
  minWidth: '78px',
  fontSize: '12px',
  fontWeight: 400,
  color: '#B0B0B0',
  textDecoration: 'none',
  cursor: 'not-allowed',
  whiteSpace: 'nowrap',
  pointerEvents: 'auto',
  opacity: 0.5
});

export const noSeatText = style({
  fontSize: '12px',
  fontWeight: 500,
  color: '#6C757D'
});

export const selectSeatsLink = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  fontSize: '13px',
  fontWeight: 400,
  color: themeVars.color.primary1,
  textDecoration: 'none',
  cursor: 'pointer',
  selectors: {
    '&:hover': {
      textDecoration: 'underline'
    }
  }
});

 