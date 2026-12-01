import { style, globalStyle } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const flightDataContainer = style({
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  padding: '0',
  height: '40px',
  gap: '8px',
  width: '100%',
});


export const routeGroup = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flex: '0 1 min(95%, 1900px)',
  minWidth: 'max-content',
  gap: '8px',
});

export const departureInfo = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  flex: '1',
  paddingLeft: '6px',
});

export const durationInfo = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  flex: '1',
  textAlign: 'center',
  position: 'relative',
  overflow: 'visible',
  minWidth: '80px',
});

export const arrivalInfo = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flex: '1',
  padding: '8px 12px',
});

export const arrivalcode = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  width: 'fit-content',
})

export const operatorInfo = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'center',
  flex: '1',
  padding: '8px 12px',
  minWidth: '80px',
  overflow: 'hidden',
});


export const timeText = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: 'bold',
  color: '#1A1A1A',
  // lineHeight: '1.2',
});

export const dateText = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'normal',
  color: '#666666',
  // lineHeight: '1.2',
});

export const verticalSeparator = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: 'normal',
  color: '#1A1A1A',
  margin: '0 4px',

  // lineHeight: '1.2',
});

export const airportCodedeparture = style({
  fontSize: themeVars.fontSize.medium,
  color: '#666666',
  lineHeight: '1.2',
  textAlign: "left"
});

export const airportCodearrival = style({
  fontSize: themeVars.fontSize.medium,
  color: '#666666',
  lineHeight: '1.2',
  textAlign: 'right',
});

export const daysIndicationText = style({
  fontSize: '10px',
  color: '#FF0000',
  fontWeight: 'bold',
  position: 'absolute',
  top: '-4px',
  left: '100%',
  marginLeft: '1px',
  lineHeight: '1',
  whiteSpace: 'nowrap',
});
export const operatorName = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: '300',
  color: '#000000',
  lineHeight: '1.2',
  width: '100%',
  textAlign: 'left',
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
});

export const operatorDetails = style({
  fontSize: themeVars.fontSize.small,
  color: '#666666',
  lineHeight: '1.2',
  marginTop: '2px',
  width: '100%',
  textAlign: 'left',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

// Ensure tooltips within the duration area appear above all table elements
export const tooltipEscapeContainer = style({
  position: 'relative',
  // zIndex: 1000012,
  overflow: 'visible',
});

// Global style for tooltip elements within this component
// This ensures any tooltip created by child components (like Stops) appears above the table
globalStyle('[data-tooltip-open="true"]', {
  // zIndex: '1000012',
  position: 'fixed',
});

globalStyle('[data-radix-popper-content-wrapper]', {
  // zIndex: '1000012',
});

globalStyle('[data-radix-portal]', {
  // zIndex: '1000012 !important',
});
