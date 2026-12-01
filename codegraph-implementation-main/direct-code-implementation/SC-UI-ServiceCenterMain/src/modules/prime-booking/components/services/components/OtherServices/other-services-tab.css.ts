import { style, globalStyle } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';
export const container = style({
  padding: '0px 10px 20px 10px', // Added bottom padding to prevent content hiding
  maxHeight: '350px', // Prevent container from being too tall
  overflowY: 'auto', // Enable scrolling when content exceeds container
});

// 🎯 BoundLevel (Extras tab) specific styles
export const boundsContainer = style({
  borderBottom: '1px solid #cccccc',
  borderTop: '1px solid #cccccc',
});

export const boundsTabsWrapper = style({
  display: 'flex',
  gap: '8px',
  position: 'relative',
  width:'100%',
  justifyContent: 'flex-start',
  alignItems: 'center',
});

export const boundTabContainer = style({
  position: 'relative',
});

export const boundButton = style({
  margin:'5px',
  padding: '5px 8px',
  border: 'none',
  fontSize: '12px',
  fontWeight: '500',
  color: themeVars.color.body,
  cursor: 'pointer',
  transition: 'color 0.2s',
  ':hover': {
    color: '#374151',
  },
});

// Active button state - CONSISTENT WITH WIFI TAB
export const boundButtonActive = style({
  padding: '5px 10px',
  margin:'5px',
  background: themeVars.color.primary1,
  borderRadius:'5px',
  border: 'none',
  fontSize: '12px',
  color: 'white',
  cursor: 'pointer',
});

// Active indicator for flight legs - CONSISTENT WITH WIFI TAB
export const boundActiveIndicator = style({
  display: 'none',
});

export const boundSeparator = style({
  display: 'flex',
  alignItems: 'center',
  padding: '0 8px',
  fontSize: '14px',
  color: '#9ca3af',
  fontWeight: 'bold',
});

export const checkedIcon = style({
  display: 'inline-block',
  alignItems: 'center',
  flexDirection: 'column',
  justifyContent: 'center',
  marginLeft: '6px',
  paddingBottom: '2px',
});

export const serviceList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  marginBottom: '30px',
});

export const packageList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  marginBottom: '30px',
});

export const packageItem = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingTop: '5px',
  paddingBottom:'10px',
});

export const packageLabel = style({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  cursor: 'pointer',
});

export const packageInfo = style({
  flex: '1',
});

export const packagePrice = style({
  fontSize: '12px',
  fontWeight: '600',
  marginLeft: 'auto',
  color: themeVars.color.body,
});

// Disabled service styling
export const disabledService = style({
  opacity: '0.5',
  color: '#9ca3af',
  cursor: 'not-allowed',
});

export const disabledText = style({
  color: '#9ca3af',
  opacity: '0.6',
});

export const serviceItem = style({
  borderBottom: '1px solid #e5e5e5',
  ':last-child': {
    borderBottom: 'none',
  },
});

export const serviceLabel = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '12px 0',
  cursor: 'pointer',
  ':hover': {
    backgroundColor: '#f8f9fa',
  },
});

export const serviceName = style({
  fontSize: '12px',
  fontWeight: '500',
  color: themeVars.color.body,
});

export const servicePrice = style({
  fontSize: '12px',
  fontWeight: '600',
  marginLeft: 'auto',
  color: themeVars.color.body,
});

export const flightInfo = style({
  display: 'flex',
  gap: '20px',
  marginBottom: '20px',
  paddingBottom: '15px',
  borderBottom: '1px solid #e5e7eb',
});

export const flightLeg = style({
  fontSize: '14px',
  fontFamily: themeVars.font.body,
  fontWeight: '500',
  color: '#374151',
});

export const searchBar = style({
  display: 'flex',
  gap: '23px',
  marginBottom: '20px',
  alignItems: 'center',
  paddingTop:'10px',
  justifyContent: 'space-between',
});

export const searchInputContainer = style({
  flex: 1,
});

globalStyle(`${searchInputContainer} input::placeholder`, {
  color: '#000000',
  opacity: 1,
});

export const searchInput = style({
  top: '388px',
  left: '287px',
  width: '666px',
  height: '32px',
  background: '#FFFFFF',
  border: '1px solid #CCCCCC',
  borderRadius: '8px',
  opacity: 1,
  padding: '8px 12px',
  font: 'normal normal normal 12px/20px Roboto',
  letterSpacing: '0px',
  color: '#1A1A1A',
  textAlign: 'left',
  ':focus': {
    outline: 'none',
    borderColor: '#3b82f6',
  },
});

export const subServices = style({
  marginTop: '2px',
  paddingLeft: '2px',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
});

export const subServiceItem = style({
  padding: '14px 16px',
});

export const subServiceLabel = style({
  display: 'flex',
  alignItems: 'center',
  cursor: 'pointer',
  width: '100%',
  gap: '12px',
  // fontSize: '12px',
  // color:themeVars.color.body,
  // fontWeight: '600',
});

export const subServiceInfo = style({
  // fontSize: '12px',
  // color:themeVars.color.body,
  // fontWeight: '600',
  textAlign: 'left',
  letterSpacing: '0px',
  opacity: 1,
  flex: '1',
});

export const subServiceName = style({
  
  fontFamily: themeVars.font.body,
  // fontWeight: '500',
  // color: '#111827',
  fontSize: '12px',
  color:themeVars.color.body,
  fontWeight: '600',
  marginBottom: '2px',
});

export const subServiceDescription = style({
  
  fontSize: '12px',
  color:themeVars.color.body,
});

export const subServicePrice = style({
  fontSize: '12px',
  color:themeVars.color.body,
  fontWeight: '600',
  marginLeft: '80px',
});

export const quantityControls = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

export const quantityButton = style({
  width: '24px',
  height: '24px',
  border: '1px solid #d1d5db',
  borderRadius: '4px',
  background: '#ffffff',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '14px',
  fontFamily: themeVars.font.body,
  fontWeight: '500',
  ':hover': {
    backgroundColor: '#f3f4f6',
  },
});

export const quantityValue = style({
  fontSize: '12px',
  fontFamily: themeVars.font.body,
  fontWeight: '500',
  minWidth: '20px',
  textAlign: 'center',
});

export const toggleContainer = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginTop: '12px',
  paddingLeft: '12px',
});


export const toggleLabel = style({
  fontSize: '12px',
  fontFamily: themeVars.font.body,
  fontWeight: '500',
  color: '#111827',
});

export const noServices = style({
  padding: '20px',
  textAlign: 'center',
  color: '#666',
});

export const viewDetails = style({
  fontSize: '11px',
  color: '#0066CC',
  cursor: 'pointer',
  textDecoration: 'none',
  paddingLeft: '24px', // Align with checkbox text
  paddingBottom: '2px',
  marginTop: '-5px', // Reduce space above
  ':hover': {
    textDecoration: 'underline',
  },
});

export const divider = style({
  borderTop: '1px solid #e5e7eb',
  margin: '0',
});

export const serviceDescription = style({
  fontSize: '12px',
  color: themeVars.color.body,
});

export const otherServiceCheckbox = style({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  cursor: 'pointer',
});

export const pricePerItem = style({
  width: '65px',
  height: '13px',
  font: 'normal normal normal 10px/13px Roboto',
  letterSpacing: '0px',
  color: '#1A1A1A',
  textAlign: 'right',
  opacity: 1,
  fontSize: '10px',
  marginLeft: '12px',
});