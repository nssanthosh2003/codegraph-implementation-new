import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style, globalStyle } from "@vanilla-extract/css";

export const flightCard = style({
    paddingTop: themeVars.spacing.medium,
    paddingBottom: themeVars.spacing.large,
    marginBottom: '50px',
    //border: `1px solid #CCCCCC`,
    borderRadius: themeVars.border.radius,
    margin: `0 ${themeVars.spacing.medium} ${themeVars.spacing.large} ${themeVars.spacing.medium}`,
    marginTop: '5px',
    // backgroundColor: '#F2F2F2',
    paddingLeft: '12px',
    paddingRight: '12px'
    
});

export const RefundCard = style({
    // paddingTop: themeVars.spacing.medium,
    paddingBottom: themeVars.spacing.large,
    marginBottom: '50px',
});
    //border: `1px solid #CCCCCC`,
export const serviceCard = style({
    // paddingTop: themeVars.spacing.medium,
    // paddingBottom: themeVars.spacing.large,
    marginBottom: '50px',
    border: `1px solid #CCCCCC`,
    borderRadius: themeVars.border.radius,
    margin: `0 ${themeVars.spacing.medium} ${themeVars.spacing.large} ${themeVars.spacing.medium}`,
    marginTop: '5px',
    // backgroundColor: '#F2F2F2',
    // paddingLeft: '12px',
    // paddingRight: '12px'
    
});

// Use when the Passengers tab is active to force a white background
export const passengerFlightCard = style({
    backgroundColor: '#FFFFFF',
    paddingLeft: '0px',
    paddingRight: '0px'
});

// Use when the Payment tab is active to remove padding
export const paymentFlightCard = style([flightCard,{
    padding: '0px',
    margin: '0px'
}]);

export const overViewTab = style({
    backgroundColor: '#F2F2F2'
})

export const stickyNavContainer = style({
    position: 'sticky',
    top: 0,
    zIndex: 11,
    backgroundColor: 'white',
    margin: `0 ${themeVars.spacing.medium}`,
    paddingTop: themeVars.spacing.small
});

export const flightTabs = style({
    borderBottom: `1px solid ${themeVars.border.color}`,
    marginBottom: 0
});

export const flightTabsList = style({
    display: 'flex',
    gap: themeVars.spacing.large
});

export const navDividerLine = style({
    width: '100%',
    height: '2px',
    backgroundColor: '#D7D7D7',
    marginTop: '-4px'
});

export const flightTab = style({
    padding: `${themeVars.spacing.small} ${themeVars.spacing.large}`,
    border: 'none',
    background: 'transparent',
    fontWeight: 500,
    fontSize: themeVars.fontSize.medium,
    transition: 'all 0.2s ease',
    cursor: 'pointer'
});

export const firstFlightTab = style({
    paddingLeft: 0
});

export const flightTabText = style({
    display: 'inline-block',
    paddingBottom: '0.25rem',
    marginBottom: '-2px',
    borderBottom: '2px solid transparent',
    transition: 'all 0.2s ease',
    position: 'relative',
    zIndex: 1
});

export const activeFlightTab = style({
    color: themeVars.color.secondary,
    fontWeight: 600
});

export const activeFlightTabText = style({
    borderBottomColor: themeVars.color.secondary
});

export const inactiveFlightTab = style({
    color: themeVars.color.secondary
});

export const connectionHeader = style({
    padding: `${themeVars.spacing.medium} 0 ${themeVars.spacing.small} 0`,
    fontSize: themeVars.fontSize.large,
    color: themeVars.color.secondary,
    fontWeight: 600
});

export const boundHeader = style({
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: themeVars.spacing.medium
});

export const boundHeaderLeft = style({
    display: 'flex',
    flexDirection: 'column',
    gap: themeVars.spacing.small
});

export const connectionDuration = style({
    fontSize: themeVars.fontSize.small,
    color: themeVars.color.secondary,
    fontWeight: 500,
    marginLeft: '24px' // Align with route codes (chevron + gap)
});

export const boundTitle = style({
    fontSize: themeVars.fontSize.medium,
    fontWeight: 400,
    color: themeVars.color.body
});

export const routeInfo = style({
    display: 'flex',
    alignItems: 'center',
    gap: themeVars.spacing.small,
    fontSize: themeVars.fontSize.large,
    color: themeVars.color.secondary,
    fontWeight: 600
});

export const routeCodes = style({
    fontSize: themeVars.fontSize.large,
    fontWeight: 600,
    color: themeVars.color.secondary
});

export const routeSeparator = style({
    fontSize: themeVars.fontSize.large,
    color: themeVars.color.secondary
});

export const duration = style({
    fontSize: themeVars.fontSize.large,
    fontWeight: 600,
    color: themeVars.color.secondary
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

export const emptyState = style({
    textAlign: 'center',
    padding: `${themeVars.spacing.large} 0`,
    color: themeVars.color.mutedText
});

export const emptyStateTitle = style({
    fontSize: themeVars.fontSize.large,
    fontWeight: 500,
    marginBottom: themeVars.spacing.small
});

export const seatContainer = style({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '4px',
    marginLeft: 'auto',
    paddingLeft: '8px',
    borderLeft: '1px solid #CCCCCC',
    minWidth: '140px',
    justifyContent: 'center',
    position: 'relative'
});

export const seatInfo = style({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: '#374151',
    fontWeight: 400,
    whiteSpace: 'nowrap',
    width: '100%'
});

export const seatNumbers = style({
    color: '#111827',
    fontWeight: 600,
    fontSize: '12px'
});

export const changeSeatsLink = style({
    color: '#0C66E1',
    textDecoration: 'none',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    marginLeft: '22px'
});

export const noSeatsInfo = style({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: '#6B7280',
    fontWeight: 400,
    whiteSpace: 'nowrap',
    width: '100%'
});

export const noSeatsText = style({
    color: '#6B7280',
    fontWeight: 400,
    fontSize: '12px'
});

export const selectSeatsLink = style({
    color: '#0C66E1',
    textDecoration: 'none',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    marginLeft: '22px'
});

export const fareTypeSection = style({
    paddingTop: themeVars.spacing.medium,
    marginBottom: themeVars.spacing.medium
});

export const fareTypeContainer = style({
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    width: '100%'
});

export const fareTypeLeft = style({
    display: 'flex',
    alignItems: 'center',
    gap: themeVars.spacing.small
});

export const fareTypeRouteCode = style({
    fontSize: themeVars.fontSize.medium,
    fontWeight: 700,
    color: themeVars.color.secondary,
    marginRight: themeVars.spacing.small
});

export const routeCodeDisplay = style({
    marginBottom: themeVars.spacing.small,
    paddingBottom: themeVars.spacing.small
});

export const routeAndFareContainer = style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: themeVars.spacing.medium,
    marginBottom: themeVars.spacing.medium,
    flexWrap: 'wrap'
});

export const routeAndFareLeft = style({
    display: 'flex',
    alignItems: 'center',
    gap: themeVars.spacing.medium,
    flexWrap: 'wrap'
});

export const manageDropdown = style({
    display: 'flex',
    alignItems: 'center',
    gap: themeVars.spacing.small,
    padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
    backgroundColor: 'white',
    border: '1px solid #E5E7EB',
    borderRadius: themeVars.border.radius,
    cursor: 'pointer',
    fontSize: themeVars.fontSize.medium,
    fontWeight: 700,
    color: '#1A1A1A',
    transition: 'all 0.2s ease',
    selectors: {
        '&:hover': {
            backgroundColor: '#F9FAFB',
            borderColor: '#D1D5DB'
        }
    }
});

export const fareTypeInlineContainer = style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0F4FD',
    padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
    borderRadius: themeVars.border.radius,
    border: '1px solid #E5E7EB',
    minWidth: 'fit-content',
    gap: themeVars.spacing.large
});

export const fareTypeValueContainer = style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0F4FD',
    padding: `12px 16px`,
    borderRadius: themeVars.border.radius,
    border: '1px solid #E5E7EB',
    width: '100%'
});

export const fareTypeLabel = style({
    fontSize: themeVars.fontSize.medium,
    fontWeight: 600,
    color: themeVars.color.body
});

export const fareTypeValue = style({
    fontSize: themeVars.fontSize.medium,
    fontWeight: 400,
    color: themeVars.color.body
});

export const termsLink = style({
    color: '#0C66E1',
    textDecoration: 'none',
    fontSize: themeVars.fontSize.medium,
    fontWeight: 500,
    cursor: 'pointer',
    marginRight: '8px'
});

export const totalPriceRight = style({
    display: 'flex',
    alignItems: 'center'
});

export const totalPriceValue = style({
    fontSize: themeVars.fontSize.medium,
    fontWeight: 600,
    color: themeVars.color.secondary
});

export const connectionTabs = style({
    borderBottom: `1px solid ${themeVars.border.color}`,
    marginBottom: themeVars.spacing.medium,
    marginTop: themeVars.spacing.medium
});

export const connectionTabsList = style({
    display: 'flex',
    gap: themeVars.spacing.large
});

export const connectionTab = style({
    padding: `${themeVars.spacing.small} 0`,
    borderBottom: '2px solid transparent',
    fontWeight: 500,
    fontSize: themeVars.fontSize.small,
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    backgroundColor: 'transparent',
    border: 'none'
});

export const activeConnectionTab = style({
    borderBottomColor: themeVars.color.secondary,
    color: themeVars.color.secondary
});

export const inactiveConnectionTab = style({
    borderBottomColor: 'transparent',
    color: themeVars.color.mutedText,
    selectors: {
        '&:hover': {
            color: themeVars.color.mutedText,
            borderBottomColor: themeVars.border.color
        }
    }
});

export const connectionTabContent = style({
    backgroundColor: '#FFFFFF',
    borderRadius: themeVars.border.radius
});

export const servicesPlaceholder = style({
    padding: themeVars.spacing.large,
    textAlign: 'center',
    color: themeVars.color.mutedText,
    fontSize: themeVars.fontSize.medium
});

export const passengersPlaceholder = style({
    padding: themeVars.spacing.large,
    textAlign: 'center',
    color: themeVars.color.mutedText,
    fontSize: themeVars.fontSize.medium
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

export const clickableRouteInfo = style({
    display: 'flex',
    alignItems: 'center',
    gap: themeVars.spacing.small,
    fontSize: themeVars.fontSize.large,
    color: themeVars.color.secondary,
    fontWeight: 600,
    cursor: 'pointer',
    padding: `${themeVars.spacing.small} 0`,
    transition: 'background-color 0.2s ease',
    selectors: {
        '&:hover': {
            backgroundColor: '#f8f9fa'
        }
    }
});

export const seatsSection = style({
    marginTop: themeVars.spacing.medium,
    padding: themeVars.spacing.medium,
    backgroundColor: '#F0F4FD',
    borderRadius: '6px',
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
    backgroundColor: '#9FC6FF', // Light gray background
    color: '#1F2937', // Black text
    borderRadius: '6px', // Square with rounded corners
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

export const orderStats = style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: `${themeVars.spacing.medium} 0`,
    gap: '0.5rem',
    minHeight: 'fit-content',
    flexWrap: 'wrap',
    width: '100%',
    flex: '0 0 auto',
    boxSizing: 'border-box',
    '@media': {
        'screen and (max-width: 1200px)': {
            padding: `${themeVars.spacing.small} 0`,
            gap: '1rem',
            minHeight: '50px'
        },
        'screen and (max-width: 768px)': {
            padding: `${themeVars.spacing.xsmall} 0`,
            gap: '0.75rem',
            minHeight: '45px',
            flexDirection: 'column',
            alignItems: 'flex-start'
        },
        'screen and (max-width: 480px)': {
            padding: `${themeVars.spacing.xsmall} 0`,
            gap: '0.5rem'
        }
    }
});

export const statItem = style({
    display: 'flex',
    alignItems: 'center',
    gap: '0.625rem',
    fontSize: '0.75rem',
    color: '#374151',
    fontWeight: '600',
    backgroundColor: themeVars.color.primary3,
    borderRadius: '0.5rem',
    padding: '0.375rem 0.625rem',
    flex: '0 0 auto',
    minWidth: 'fit-content',
    '@media': {
        'screen and (max-width: 1200px)': {
            fontSize: '0.7rem',
            padding: '0.3rem 0.5rem',
            gap: '0.5rem'
        },
        'screen and (max-width: 768px)': {
            fontSize: '0.65rem',
            padding: '0.25rem 0.4rem',
            gap: '0.4rem',
            borderRadius: '0.375rem'
        },
        'screen and (max-width: 480px)': {
            fontSize: '0.6rem',
            padding: '0.2rem 0.35rem',
            gap: '0.3rem'
        }
    }
});

export const statText = style({
    fontSize: '12px',
    color: '#0e1115',
    fontWeight: 550
});

export const orderStatsActions = style({
    display: 'flex',
    alignItems: 'center',
    gap: themeVars.spacing.small,
    marginLeft: 'auto',
    '@media': {
        'screen and (max-width: 768px)': {
            marginLeft: 0,
            width: '100%',
            justifyContent: 'flex-end'
        }
    }
});

export const modifyInArdButton = style({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
    backgroundColor: '#FFFFFF',
    border: `1px solid ${themeVars.color.primary1}`,
    borderRadius: themeVars.border.radius,
    fontSize: themeVars.fontSize.medium,
    fontWeight: 500,
    color: themeVars.color.primary1,
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    selectors: {
        '&:hover': {
            backgroundColor: '#EEF4FF',
            borderColor: '#0052CC',
            color: '#0052CC'
        }
    }
});

export const cancelRefundButton = style({
    display: 'flex',
    alignItems: 'center',
    gap: themeVars.spacing.small,
    padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
    // backgroundColor: '#F2F2F2',
    border: '1px solid #DC2626',
    borderRadius: themeVars.border.radius,
    cursor: 'pointer',
    fontSize: themeVars.fontSize.medium,
    fontWeight: 500,
    color: '#DC2626',
    transition: 'all 0.2s ease',
    selectors: {
        '&:hover:not(:disabled)': {
            backgroundColor: '#FEF2F2',
            borderColor: '#B91C1C'
        }
    },
    ':disabled': {
        color: '#9CA3AF',
        border: '1px solid #9CA3AF',
        cursor: 'not-allowed',
    }
});

export const totalPrice = style({
    fontSize: '16px',
    fontWeight: '400',
    color: '#1A1A1A',
    marginLeft: 'auto',
    paddingLeft: '20px'
});

export const totalLabel = style({
    fontWeight: '400'
});

export const totalValue = style({
    fontWeight: '600'
});

export const refundTypeSelect = style({
    marginLeft: 'auto',
    fontSize: '10px',
    fontWeight: '600',
    cursor: 'pointer',
    color: themeVars.color.secondary,
    backgroundColor: 'white',
});

export const pssInfoBar = style({
    margin: '4px 0px 12px 8px',
    // marginTop:'6px',
    padding: `${themeVars.spacing.small} 0px ${themeVars.spacing.small} ${themeVars.spacing.small}`,
    backgroundColor: '#EBF3FF',
    borderLeft:'5px solid #0C66E1',
    borderRadius: themeVars.border.radius,
    fontSize: themeVars.fontSize.medium,
    color: themeVars.color.body,
    fontWeight: 550,
});

export const pssInfo = style({
    paddingRight:"5px",
    paddingBottom:"5px",
})

globalStyle(`${refundTypeSelect} button`, {
    minWidth: '10rem',
});

globalStyle(`${refundTypeSelect} button + div`, {
    minWidth: '10rem',
    width: '10rem',
});