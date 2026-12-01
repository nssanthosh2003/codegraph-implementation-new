import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const container = style({
  width: '100%',
  maxWidth: '75rem',
  minHeight: '30.375rem',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  position: 'relative'
});

// export const header = style({
//   display: 'flex',
//   alignItems: 'center',
//   justifyContent: 'space-between',
//   marginBottom: '12px',
// });

// export const title = style({
//   fontSize: '14px',
//   fontWeight: '600',
//   color: '#1a202c',
// });

// export const boundsContainer = style({
//   width:'58.375rem',
//   height:'1.625rem',
//   left:'71px',
//   top:'276px',
//   marginBottom:'20px'
// });

// export const boundButton = style({
//   padding: '6px 10px',
//   background: 'none',
//   border: 'none',
//   borderBottom: '2px solid transparent',
//   color: themeVars.color.body,
//   fontSize: '12px',
//   fontWeight: '500',
//   cursor: 'pointer',
//   ':hover': {
//     color: '#1f2937',
//   },
// });

// export const boundButtonActive = style({
//   padding: '6px 10px',
//   background: 'none',
//   border: 'none',
//   borderBottom: '2px solid #4169e1',
//   color: themeVars.color.body,
//   fontSize: '12px',
//   fontWeight: 'bold',
//   cursor: 'pointer',
// });

export const content = style({
  display: 'flex',
  flex: '1',
  height: 'fit-content',
  gap: '0',
  flexWrap: 'nowrap',
  position: 'relative',
  paddingTop:'10px',
  alignItems: 'stretch'
});

export const leftPanel = style({
  flex: '0 0 202px',
  width: '280px',
  backgroundColor: '#ffffff',
  borderRight: '1px solid #CCCCCC',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  position: 'relative',
  overflowY: 'auto'
});

export const middlePanel = style({
  borderTop:'1px solid #CCCCCC',
  borderRight:'1px solid #CCCCCC',
  flex: '0 0 auto',
  backgroundColor: '#ffffff',
  display: 'flex',
  flexDirection: 'column'
});

export const rightPanel = style({
  flex: '1',
  backgroundColor: '#ffffff',
  display: 'flex',
  flexDirection: 'column',
  overflowY: 'auto',
  minWidth: '500px',
});

export const comingSoon = style({
  padding: '60px 20px',
  textAlign: 'center',
  fontSize: '16px',
  color: '#6b7280',
  fontWeight: '500',
  backgroundColor: '#f9fafb',
  borderRadius: '8px',
  margin: '20px',
});

export const noPassengerSelected = style({
  padding: '60px 20px',
  textAlign: 'center',
  backgroundColor: '#f9fafb',
  borderRadius: '8px',
  margin: '20px',
});

export const passengerList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

export const passengerCard = style({
  border: 'none',
  padding: '10px',
  cursor: 'pointer',
  transition: 'all 0.2s',
  backgroundColor: 'transparent',
  textAlign: 'left',
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  ':hover': {
    backgroundColor: '#f9fafb',
  },
});

export const passengerCardActive = style({
  border: 'none',
  padding: '10px',
  cursor: 'pointer',
  backgroundColor: '#dbeafe',
  textAlign: 'left',
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
});

export const passengerCardContainer = style({
  borderRadius: '4px',
  backgroundColor: '#ffffff',
});

export const passengerHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
});

export const expandButton = style({
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
  color: '#6b7280',
  fontSize: '12px',
  ':hover': {
    color: '#374151',
  },
});

export const passengerDetails = style({
  padding: '10px',
  borderTop: '1px solid #f3f4f6',
});

export const passengerType = style({
  fontSize: '10px',
  color: '#6b7280',
  fontWeight: '400',
});

export const bagIcon = style({
  color: '#6b7280',
  fontSize: '12px',
});

export const passengerName = style({
  fontSize: '14px',
  fontWeight: '700',
  color: '#111827',
  marginBottom: '4px',
});

export const passengerInfo = style({
  fontSize: '12px',
  color: '#6b7280',
  marginBottom: '6px',
});

export const serviceIcons = style({
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
});

export const serviceCount = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '18px',
  height: '18px',
  backgroundColor: '#111827',
  color: '#ffffff',
  borderRadius: '50%',
  fontSize: '10px',
  fontWeight: '600',
});

export const serviceIcon = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '18px',
  height: '18px',
  color: '#6b7280',
});

export const price = style({
  fontSize: '13px',
  fontWeight: '400',
  color: '#111827',
  marginTop: '8px',
});

// export const viewTotal = style({
//   marginTop: '16px',
//   paddingTop: '16px',
//   borderTop: '1px solid #e5e7eb',
//   display: 'flex',
//   flexDirection: 'column',
//   gap: '12px',
// });

export const viewTotalButton = style({
  width: '100%',
  padding: '10px 12px',
  backgroundColor: '#ffffff',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: '400',
  color: '#374151',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  ':hover': {
    backgroundColor: '#f9fafb',
    borderColor: '#9ca3af',
  },
});

export const addToCartButton = style({
  width: '100%',
  padding: '12px',
  backgroundColor: '#f3f4f6',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: '500',
  color: '#6b7280',
  ':hover': {
    backgroundColor: '#e5e7eb',
  },
});

// Service Tabs
export const tabContainer = style({
  marginBottom: '20px',
});

export const tabs = style({
  display: 'flex',
  gap: '10px',
  marginBottom: '16px',
  flexWrap: 'wrap',
});

export const tab = style({
  padding: '4px',
  border: '1px solid #CCCCCC',
  borderRadius: '4px',
  cursor: 'pointer',
  width:'1.75rem',
  height:'1rem',
  fontSize: '12px',
  fontWeight: '400',
  color: themeVars.color.primary1,
});

export const tabActive = style({
  padding: '8px 16px',
  backgroundColor: '#eff6ff',
  border: '1px solid #3b82f6',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: '500',
  color: '#1e40af',
});

// Seat Map
export const seatMapContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  paddingBottom: '100px', // Increased padding for viewTotal space
  marginBottom: '20px', // Additional margin to ensure separation
});

export const flightTabs = style({
  display: 'flex',
  gap: '6px',
  marginBottom: '8px',
  flexWrap: 'wrap',
});

export const flightTab = style({
  padding: '6px 12px',
  backgroundColor: '#ffffff',
  border: '1px solid #d1d5db',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '11px',
  color: '#6b7280',
  fontWeight: '400',
  ':hover': {
    backgroundColor: '#f9fafb',
    borderColor: '#9ca3af',
  },
});

export const flightTabActive = style({
  padding: '6px 12px',
  backgroundColor: '#1f2937',
  border: '1px solid #1f2937',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '11px',
  color: '#ffffff',
  fontWeight: '500',
});

export const seatGrid = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  padding: '20px',
  backgroundColor: '#ffffff',
  borderRadius: '8px',
  overflowX: 'auto',
  border: '1px solid #e5e7eb',
});

export const seatRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

export const seat = style({
  width: '28px',
  height: '28px',
  border: '1.5px solid #d1d5db',
  borderRadius: '4px',
  backgroundColor: '#ffffff',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.15s',
  fontSize: '9px',
  ':hover': {
    borderColor: '#3b82f6',
    transform: 'scale(1.08)',
  },
});

export const seatSelected = style({
  width: '28px',
  height: '28px',
  border: '1.5px solid #3b82f6',
  borderRadius: '4px',
  backgroundColor: '#3b82f6',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#ffffff',
});

// Meals Tab
export const mealsContainer = style({
  padding: '20px',
});

export const mealList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  marginBottom: '30px',
});

export const mealItem = style({
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  padding: '16px',
});

export const mealName = style({
  fontSize: '15px',
  fontWeight: '600',
  color: '#111827',
  marginBottom: '4px',
});

// Complete Meals Tab Styles
export const clearBar = style({
  display: 'flex',
  justifyContent: 'flex-end',
  marginBottom: '15px',
});

export const clearButton = style({
  padding: '6px 16px',
  background: 'transparent',
  color: '#3b82f6',
  border: 'none',
  fontSize: '14px',
  fontWeight: '500',
  cursor: 'pointer',
  textDecoration: 'underline',
  ':hover': {
    color: themeVars.color.primary1,
  },
});

export const filterBar = style({
  marginBottom: '20px',
});

export const filterOption = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '14px',
  cursor: 'pointer',
});

export const searchBar = style({
  marginBottom: '20px',
});

export const searchInput = style({
  width: '100%',
  padding: '10px 16px',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '14px',
  ':focus': {
    outline: 'none',
    borderColor: '#3b82f6',
  },
});

export const mealLabel = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '12px',
  cursor: 'pointer',
});

export const mealInfo = style({
  flex: '1',
});

export const mealDescription = style({
  fontSize: '13px',
  color: '#6b7280',
  marginBottom: '8px',
});

export const customizeButton = style({
  padding: '4px 12px',
  background: 'transparent',
  color: '#3b82f6',
  border: 'none',
  fontSize: '13px',
  fontWeight: '500',
  cursor: 'pointer',
  ':hover': {
    textDecoration: 'underline',
  },
});

export const mealPrice = style({
  fontSize: '15px',
  fontWeight: '600',
  color: '#111827',
  whiteSpace: 'nowrap',
});

export const footer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  paddingTop: '20px',
  borderTop: '1px solid #e5e7eb',
});

export const checkbox = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '13px',
  cursor: 'pointer',
});

export const boundsContainer = style({
  position: 'relative',
  backgroundColor: '#ffffff',
  marginTop:'10px',
  borderBottom: '1.5px solid #CCCCCC',
  borderRadius:'2px'
});

export const boundsTabsWrapper = style({
  display: 'flex',
  gap: '40px',
  position: 'relative',
});

export const boundTabContainer = style({
  position: 'relative',
});

export const boundButton = style({
  padding: '8px 0',
  background: 'transparent',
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

export const boundButtonActive = style({
  padding: '8px 0',
  background: 'transparent',
  border: 'none',
  fontSize: '12px',
  fontWeight: '700',
  color: themeVars.color.secondary,
  cursor: 'pointer',
});

export const boundActiveIndicator = style({
  position: 'absolute',
  bottom: '0',
  left: '0',
  right: '0',
  top:'33px',
  height: '2px',
  borderRadius:'2px',
  backgroundColor: '#000532',
  width: '100%',
});

export const verticalDivider = style({
  display: 'none'
});

// WiFi Tab Styles
export const packageList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  marginBottom: '30px',
});

export const packageItem = style({
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  padding: '14px 16px',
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

export const packageName = style({
  fontSize: '14px',
  fontWeight: '500',
  color: '#111827',
});

export const packagePrice = style({
  fontSize: '15px',
  fontWeight: '600',
  color: '#111827',
});

// Bundles Tab Styles
export const bundleGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: '20px',
});

export const bundleCard = style({
  border: '1px solid #e5e7eb',
  borderRadius: '12px',
  padding: '20px',
  display: 'flex',
  flexDirection: 'column',
  background: '#ffffff',
});

export const bundleHeader = style({
  marginBottom: '20px',
});

export const bundleName = style({
  fontSize: '18px',
  fontWeight: '700',
  color: '#111827',
  margin: '0',
});

export const featureList = style({
  flex: '1',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  marginBottom: '24px',
});

export const feature = style({
  display: 'flex',
  gap: '12px',
});

export const featureIcon = style({
  width: '20px',
  height: '20px',
  borderRadius: '50%',
  background: '#10b981',
  color: '#ffffff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '12px',
  flexShrink: '0',
});

export const featureContent = style({
  flex: '1',
});

export const featureTitle = style({
  fontSize: '14px',
  fontWeight: '600',
  color: '#111827',
  marginBottom: '2px',
});

export const featureDescription = style({
  fontSize: '12px',
  color: '#6b7280',
  lineHeight: '1.5',
});

export const bundleFooter = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingTop: '20px',
  borderTop: '1px solid #e5e7eb',
});

export const bundlePrice = style({
  fontSize: '20px',
  fontWeight: '700',
  color: '#111827',
});

export const selectButton = style({
  padding: '8px 24px',
  background: '#ffffff',
  color: '#3b82f6',
  border: '1px solid #3b82f6',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.2s',
  ':hover': {
    background: '#eff6ff',
  },
});

export const selectButtonActive = style({
  padding: '8px 24px',
  background: '#3b82f6',
  color: '#ffffff',
  border: '1px solid #3b82f6',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '600',
  cursor: 'pointer',
});

// Additional Seat Map Styles
export const cabinBadge = style({
  backgroundColor: '#f9fafb',
  padding: '8px 12px',
  borderRadius: '4px',
  textAlign: 'center',
  fontSize: '12px',
  fontWeight: '500',
  color: '#374151',
  marginBottom: '12px',
  border: '1px solid #e5e7eb',
});

export const rowNumber = style({
  width: '24px',
  textAlign: 'center',
  fontSize: '10px',
  fontWeight: '500',
  color: '#6b7280',
});

export const seats = style({
  display: 'flex',
  gap: '4px',
});

export const seatColumn = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '2px',
});

export const columnLabel = style({
  fontSize: '9px',
  fontWeight: '600',
  color: '#6b7280',
  marginBottom: '3px',
  textAlign: 'center',
  width: '28px',
  letterSpacing: '0.5px',
});

export const seatEmpty = style({
  width: '28px',
  height: '28px',
});

export const legend = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '12px',
  padding: '10px 16px',
  backgroundColor: '#f9fafb',
  borderRadius: '4px',
  marginTop: '12px',
  border: '1px solid #e5e7eb',
});

export const legendItem = style({
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '10px',
  color: '#6b7280',
  fontWeight: '400',
});

// Seat Variant Styles
export const seatRegular = style({
  backgroundColor: 'white',
  borderColor: '#d1d5db',
});

export const seatPaid = style({
  backgroundColor: '#dbeafe',
  borderColor: '#93c5fd',
});

export const seatExtraLegroom = style({
  backgroundColor: 'white',
  borderColor: '#3b82f6',
});

export const seatUnavailable = style({
  backgroundColor: '#f3f4f6',
  borderColor: '#d1d5db',
  color: '#9ca3af',
});

export const seatBassinet = style({
  backgroundColor: '#fef3c7',
  borderColor: '#fbbf24',
});

export const seatAccessible = style({
  backgroundColor: '#e0e7ff',
  borderColor: '#818cf8',
});

export const icon = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

export const selectedLabel = style({
  fontSize: '10px',
  fontWeight: '600',
});

// Common styles
export const flightInfo = style({
  display: 'flex',
  gap: '20px',
  marginBottom: '20px',
  paddingBottom: '15px',
  borderBottom: '1px solid #e5e7eb',
});

export const flightLeg = style({
  fontSize: '14px',
  fontWeight: '500',
  color: '#374151',
});

export const flightLegsContainer = style({
  marginBottom: '20px',
});

// Services Display Styles
export const servicesDisplay = style({
  padding: '16px',
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
  height: '100%',
  overflow: 'auto',
});

export const servicesList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
});

export const serviceItem = style({
  backgroundColor: 'white',
  padding: '16px',
  borderRadius: '8px',
  border: '1px solid #e9ecef',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
});

export const serviceHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '8px',
});

export const serviceName = style({
  fontSize: '16px',
  fontWeight: '600',
  color: '#212529',
});

export const servicePrice = style({
  fontSize: '16px',
  fontWeight: '700',
  color: '#28a745',
});

export const serviceDetails = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  marginTop: '8px',
});

export const quotaInfo = style({
  display: 'flex',
  gap: '8px',
  marginTop: '8px',
  padding: '8px',
  backgroundColor: '#fff3cd',
  borderRadius: '4px',
});

// Simple service item with checkbox
export const simpleServiceItem = style({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  padding: '12px',
  borderRadius: '6px',
  border: '1px solid #e9ecef',
  backgroundColor: 'white',
  ':hover': {
    backgroundColor: '#f8f9fa',
  },
});

export const serviceInfo = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flex: 1,
});

// Full width viewTotal styles

export const lockedOverlay = style({
  position: 'absolute',
  inset: 0,
  backgroundColor: 'rgba(255, 255, 255, 0.6)',
  zIndex: 100,
  cursor: 'not-allowed',
  pointerEvents: 'all',
});

