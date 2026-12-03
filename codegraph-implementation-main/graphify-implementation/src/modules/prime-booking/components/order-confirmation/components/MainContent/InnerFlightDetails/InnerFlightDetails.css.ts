import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const connectionTabContent = style({
    backgroundColor: '#FFFFFF',
    borderRadius: themeVars.border.radius
});

export const segmentsContainer = style({
    padding: themeVars.spacing.medium,
    borderRadius: themeVars.border.radius
});

export const segment = style({
    position: 'relative'
});

export const segmentContent = style({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '4px', // Reduced from 8px to bring elements closer
    padding: '12px 16px',
    width: '100%',
    minHeight: '80px'
});

export const timeColumn = style({
    width: '70px', // Reduced from 90px
    minWidth: '70px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    marginRight: '16px' // Increased margin for more space before timeline
});

export const timeText = style({
    fontSize: themeVars.fontSize.small,
    fontWeight: 'bold',
    color: '#1A1A1A',
    minHeight: '16px', // Match locationInfo height
    display: 'flex',
    alignItems: 'center',
    whiteSpace: 'nowrap',
    overflow: 'visible',
    lineHeight: '16px' // Match locationInfo lineHeight
});

export const durationText = style({
    fontSize: themeVars.fontSize.small,
    color: themeVars.color.secondary,
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    textAlign: 'left',
    lineHeight: 1.2,
    whiteSpace: 'nowrap',
    height: '32px'
});

export const timeline = style({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '12px', // Reduced from 16px
    minWidth: '12px',
    marginRight: '8px' // Add margin for consistent spacing
});

export const timelineStart = style({
    width: '0.5rem',
    height: '0.5rem',
    borderRadius: themeVars.border.radius,
    backgroundColor: '#1f2937',
    marginTop: '0.25rem'
});

export const timelineLine = style({
    width: '0.1rem',
    height: '3rem',
    backgroundColor: '#1f2937'
});

export const timelineEnd = style({
    width: '0.5rem',
    height: '0.5rem',
    borderRadius: themeVars.border.radius,
    backgroundColor: '#1f2937',
    marginBottom: '0.25rem'
});

export const flightInfo = style({
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
});

export const locationInfo = style({
    minHeight: '16px',
    display: 'flex',
    alignItems: 'center',
    fontSize: '12px',
    lineHeight: '16px'
});

export const locationCode = style({
    fontSize: '12px',
    fontWeight: 600
});

export const locationName = style({
    fontSize: '12px',
    color: '#1f2937',
    marginLeft: themeVars.spacing.small
});

export const flightDetails = style({
    height: '2rem',
    display: 'flex',
    alignItems: 'center',
    fontSize: themeVars.fontSize.small,
    color: themeVars.color.mutedText
});

export const layoverInfo = style({
    padding: `0 ${themeVars.spacing.medium} ${themeVars.spacing.medium} 0`
});

export const layoverContent = style({
    display: 'flex',
    alignItems: 'center',
    gap: themeVars.spacing.medium,
    width: '92%'
});

export const layoverSpacer = style({
    width: '70px' // Match time column width
});

export const layoverTimelineSpacer = style({
    width: '16px' // Match timeline width
});

export const layoverBadge = style({
    color: '#1f2937',
    fontSize: themeVars.fontSize.small,
    fontWeight: 600,
    borderRadius: themeVars.border.radius,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center', // Center align the content
    backgroundColor: '#FFFFFF',
    width: '100%',
    minWidth: '180px',
    boxSizing: 'border-box',   
    position: 'relative',
    margin: '8px 0',
    textAlign: 'center',
    selectors: {
        '&::before': {
            content: '',
            position: 'absolute',
            top: '-12px',
            left: '-100px', // Extend line to the left beyond container
            right: '-100px', // Extend line to the right beyond container
            height: '1px',
            backgroundColor: '#CCCCCC'
        },
        '&::after': {
            content: '',
            position: 'absolute',
            bottom: '-12px',
            left: '-100px', // Extend line to the left beyond container
            right: '-100px', // Extend line to the right beyond container
            height: '1px',
            backgroundColor: '#CCCCCC'
        }
    }
});

export const seatsSection = style({
    marginTop: themeVars.spacing.medium,
    padding: themeVars.spacing.medium,
    backgroundColor: themeVars.color.primary3,
    borderRadius:  `clamp(0px,${themeVars.border.radius},6px)`,
    border: '1px solid #E5E7EB',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
});

export const seatsHeader = style({
    display: 'flex',
    alignItems: 'center',
    gap: themeVars.spacing.small
});

export const seatsText = style({
    fontSize: themeVars.fontSize.medium,
    fontWeight: 600,
    color: themeVars.color.body
});

export const seatsUnavailableText = style({
    fontSize: themeVars.fontSize.medium,
    fontWeight: 600,
    color: themeVars.color.body
});

export const seatsList = style({
    display: 'flex',
    flexWrap: 'wrap',
    gap: themeVars.spacing.small
});

export const seatBadge = style({
    padding: '6px 10px',
    backgroundColor: themeVars.color.primary2, // Light gray background
    color: '#1F2937', // Black text
    borderRadius: `clamp(0px,${themeVars.border.radius},6px)`, // Use theme radius instead of hardcoded
    fontSize: '12px',
    fontWeight: 600,
    minWidth: '40px',
    minHeight: '32px',
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid #D1D5DB'
});