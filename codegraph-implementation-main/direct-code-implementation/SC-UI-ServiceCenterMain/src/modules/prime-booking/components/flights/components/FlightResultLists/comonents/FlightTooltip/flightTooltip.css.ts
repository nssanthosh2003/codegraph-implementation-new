import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const tooltipContainer = style({
  position: 'relative',
  display: 'inline-block',
});

export const tooltipContent = style({
  position: 'absolute',
  // bottom: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  backgroundColor: themeVars.color.primary1,
  color: themeVars.color.teritary,
  padding: themeVars.spacing.small,
  borderRadius: themeVars.border.radius,
  fontSize: themeVars.fontSize.small,
  whiteSpace: 'nowrap',
  zIndex: 1000,
  boxShadow: themeVars.boxShadow,
  opacity: 0,
  visibility: 'hidden',
  transition: 'opacity 0.3s, visibility 0.3s',
});

export const tooltipArrow = style({
  position: 'absolute',
  top: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  borderLeft: '5px solid transparent',
  borderRight: '5px solid transparent',
  borderTop: `5px solid ${themeVars.color.primary1}`,
});

export const tooltipTrigger = style({
  cursor: 'help',
  borderBottom: `1px dotted ${themeVars.color.mutedText}`,
  
  ':hover': {
    selectors: {
      [`& + .${tooltipContent}`]: {
        opacity: 1,
        visibility: 'visible',
      },
    },
  },
});

export const tooltipVisible = style({
  opacity: 1,
  visibility: 'visible',
});

export const tooltipMultiline = style({
  whiteSpace: 'normal',
  maxWidth: '200px',
  textAlign: 'center',
});

export const tooltipIcon = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '16px',
  height: '16px',  
  borderRadius: '50%',
  backgroundColor: themeVars.color.primary1,
  color: themeVars.color.teritary,
  fontSize: '12px',
  fontWeight: 'bold',
  marginLeft: themeVars.spacing.small,
  cursor: 'help',
});

// Flight Details Tooltip Styles
export const flightDetailsTooltip = style({
  position: 'absolute',
  top: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  backgroundColor: '#ffffff',
  border: `1px solid ${themeVars.color.border}`,
  borderRadius: themeVars.border.radius,
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  zIndex: 2000,
  minWidth: '320px',
  maxWidth: '400px',
  opacity: 0,
  visibility: 'hidden',
  transition: 'opacity 0.3s, visibility 0.3s',
  
  selectors: {
    [`&.${tooltipVisible}`]: {
      opacity: 1,
      visibility: 'visible',
    },
  },
});

export const tooltipHeader = style({
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  gap: 'auto',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  borderBottom: `1px solid ${themeVars.color.border}`,
  position: 'relative',
});

export const tooltipTitle = style({
  margin: 0,
  fontSize: '14px',
  fontWeight: 600,
  color: themeVars.color.text,
  textAlign: 'left',
});

export const closeButton = style({
  cursor: 'pointer',
  padding: '1px 1px 1px 20px',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'end',
  justifyContent: 'end',
  backgroundColor: 'transparent',
  font:'bold',
  border: 'none',
  ':hover': {
    backgroundColor: 'transparent',
  },
});

export const flightDetailsContent = style({
  padding: themeVars.spacing.medium,
});

export const segmentContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.small,
  marginBottom: themeVars.spacing.medium,
});

export const flightTimeLocation = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.medium,
  padding: `${themeVars.spacing.small} 0`,
});

export const timeInfo = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.small,
  minWidth: '80px',
});

export const time = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  color: '#000000', // Black bold as requested
});

export const locationCode = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold', 
  color: '#000000', // Black bold as requested
  backgroundColor: themeVars.color.background,
  padding: '2px 6px',
  borderRadius: '4px',
  textAlign: 'center',
});

export const airportDetails = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.mutedText,
  flex: 1,
});

export const durationInfo = style({
  display: 'flex',
  justifyContent: 'center',
  padding: `${themeVars.spacing.extraSmall} 0`,
});

export const duration = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.mutedText,
  fontStyle: 'italic',
});

export const flightInfo = style({
  display: 'flex',
  justifyContent: 'center',
  padding: `${themeVars.spacing.extraSmall} 0`,
  borderBottom: `1px solid ${themeVars.color.border}`,
  marginBottom: themeVars.spacing.small,
});

export const flightNumber = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.mutedText,
});

// Timeline Tooltip Styles
export const tertiaryBackground = style({
  backgroundColor: `${themeVars.color.teritary} !important`,
  zIndex: 10000,
});

export const timelineContainer = style({
  padding: themeVars.spacing.medium,
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.extraSmall,
});

export const timelineSegment = style({
  display: 'flex',
  flexDirection: 'column',
  marginBottom: '0px',
  marginLeft: '-26px',
  position: 'relative',
});

export const timelineRow = style({
  display: 'flex',
  alignItems: 'flex-start',
  minHeight: '24px',
  position: 'relative',
  marginBottom: '2px',
});

export const closeIcon = style({
      position: 'absolute',
            top: '8px',
            right: '8px',
            zIndex: 1000,
            background: 'white',
            // border: '1px solid #ddd',
            borderRadius: '50%',
            width: '24px',
            height: '24px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            // boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            pointerEvents: 'auto'
})

export const timeColumn = style({
  width: '60px',
  textAlign: 'right',
  paddingRight: themeVars.spacing.small,
  flexShrink: 0,
});

export const timelinTime = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  color: '#000000', // Black bold as requested
});

export const timelineIndicator = style({
  width: '20px',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'flex-start',
  position: 'relative',
  flexShrink: 0,
  paddingTop: '0',
});

export const timelineDot = style({
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  backgroundColor: '#000000',
  position: 'relative',
  zIndex: 2,
  marginTop: '6px',
});

export const timelineLine = style({
   position: 'absolute',
          left: '69px',
          top: '6px',
          width: '2px',
          backgroundColor: '#000000',
          zIndex: 1,
});



export const timelineLeg = style({
  position: 'relative',
});

// Per-leg line so it stops where a technical stop row is shown
export const timelineLegLine = style({
  position: 'absolute',
  left: '69px',
  top: '6px',
  bottom: '15px',
  width: '2px',
  backgroundColor: '#000000',
  zIndex: 1,
});

export const locationDetails = style({
  flex: 1,
  paddingLeft: '0px',
  marginLeft: '-8px',
  
});

export const locationRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.small,
});

export const timelineLocationCode = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  color: '#000000', // Black bold as requested
  backgroundColor: themeVars.color.background,
  padding: '2px 6px',
  borderRadius: '4px',
  minWidth: '40px',
  textAlign: 'center',
});

export const airportName = style({
  fontSize: '12px',
  color: '#000000',
  fontWeight: 'normal',
});

export const operatorDetails = style({
   fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  color: '#000000',
  padding: '2px 6px',
  borderRadius: '4px',
  minWidth: '40px',
  textAlign: 'center',
  marginLeft: '-6px'
});

export const operatorInfo = style({
  fontSize: '10px',
  color: '#666666',
  fontWeight: 'normal'
});

export const layoverRow = style({
  display: 'flex',
  alignItems: 'center',
  minHeight: '24px',
  marginTop: '2px',
  marginBottom: '2px',
});

export const layoverIconWrapper = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

export const layoverText = style({
  fontSize: '12px',
  color: '#1A1A1A',
  fontWeight: 'bold',
  marginLeft:'4px'
});

// Additional timeline-specific styles
export const segmentSeparator = style({
  height: '1px',
  backgroundColor: themeVars.color.border,
  margin: `${themeVars.spacing.medium} 0`,
});

// Connecting line between timeline segments
export const timelineConnector = style({
  width: '2px',
  height: '16px',
  backgroundColor: '#000000',
  position: 'absolute',
  left: '79px',
  top: '100%',
  zIndex: 1,
});

// New styles for image-based design
export const clickableTrigger = style({
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  
  ':hover': {
    opacity: 0.8,
  },
});

export const flightDetailsModal = style({
  position: 'absolute',
  top: '0',
  left: '100%',
  marginLeft: themeVars.spacing.small,
  backgroundColor: '#ffffff',
  border: `1px solid ${themeVars.color.border}`,
  borderRadius: themeVars.border.radius,
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  zIndex: 9999,
  minWidth: '400px',
  maxWidth: '500px',
  opacity: 1,
  visibility: 'visible',
  
  selectors: {
    [`&.${tooltipVisible}`]: {
      opacity: 1,
      visibility: 'visible',
    },
  },
});

export const modalHeader = style({
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  borderBottom: `1px solid ${themeVars.color.border}`,
  position: 'relative',
  backgroundColor: '#ffffff',
});

export const modalTitle = style({
  margin: 0,
  fontSize: '14px',
  fontWeight: 600,
  color: themeVars.color.text,
  textAlign: 'left',
});

export const flightSegment = style({
  padding: `${themeVars.spacing.medium} 0`,
  borderBottom: `1px solid ${themeVars.color.border}`,
  
  ':last-child': {
    borderBottom: 'none',
  },
});

export const departureSection = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.medium,
  marginBottom: themeVars.spacing.small,
});

export const arrivalSection = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.medium,
  marginTop: themeVars.spacing.small,
});

export const timeAndCode = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.small,
  minWidth: '100px',
});

export const airportInfo = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.mutedText,
  flex: 1,
});

export const flightInfoRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: `${themeVars.spacing.small} 0`,
  backgroundColor: themeVars.color.background,
  borderRadius: '4px',
  margin: `${themeVars.spacing.small} 0`,
});

export const durationSection = style({
  padding: `0 ${themeVars.spacing.medium}`,
});

export const operatorSection = style({
  padding: `0 ${themeVars.spacing.medium}`,
  flex: 1,
  textAlign: 'right',
});

export const layoverSection = style({
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '250px',
  height: '24px',
  padding: `0 ${themeVars.spacing.small}`,
  backgroundColor: '#F0F4FD',
  borderRadius: '4px',
  marginLeft: '0',
  gap: themeVars.spacing.extraSmall,
});