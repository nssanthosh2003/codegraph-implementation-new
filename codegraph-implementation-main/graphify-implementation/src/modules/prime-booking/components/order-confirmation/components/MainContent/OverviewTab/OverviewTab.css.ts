import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

// Overall route header
export const overallRouteHeader = style({
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between'
});

export const routeCodesContainer = style({
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: themeVars.spacing.small,
    flexWrap: 'nowrap'
});

export const routeCodes = style({
    fontSize: '16px',
    fontWeight: 600,
    color: themeVars.color.secondary
});

export const flightDetails = style({
    fontSize: '12px',
    color: themeVars.color.secondary,
    fontWeight: 400,
    opacity: 0.8,
    whiteSpace: 'nowrap'
});

export const manageDropdown = style({
    opacity: '50%',
    display: 'flex',
    alignItems: 'center',
    gap: themeVars.spacing.small,
    padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
    backgroundColor: 'white',
    border: '1px solid #E5E7EB',
    borderRadius: themeVars.border.radius,
    cursor: 'not-allowed',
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

//Overall Bound Section
export const overAllBound = style ({
    backgroundColor: '#FFFFFF',
    border: '1px solid #D7D7D7',
    borderRadius: themeVars.border.radius,
    paddingLeft: '9px',
    paddingRight: '12px',
    paddingTop: '12px'
});

// Bound header
export const boundHeader = style({
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: themeVars.spacing.medium
    
});

export const boundHeaderLeft = style({
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: themeVars.spacing.small,
    flexWrap: 'nowrap'
});

export const clickableRouteInfo = style({
    display: 'flex',
    alignItems: 'center',
    fontSize: themeVars.fontSize.large,
    color: themeVars.color.secondary,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    selectors: {
        '&:hover': {
            backgroundColor: '#f8f9fa'
        }
    }
});

export const chevronIcon = style({
    transition: 'transform 0.3s ease',
    marginRight: '4px',
    flexShrink: 0,
    cursor: 'pointer'
});

export const chevronExpanded = style({
    transform: 'rotate(180deg)'
});

export const chevronCollapsed = style({
    transform: 'rotate(0deg)'
});

export const boundRouteCodes = style({
    fontSize:'16px',
    fontWeight: 600,
    color: themeVars.color.secondary
});

export const boundDetails = style({
    fontSize: '12px',
    color: themeVars.color.secondary,
    fontWeight: 400,
    opacity: 0.8,
    marginLeft: 0,
    whiteSpace: 'nowrap'
});

// Connection / segment layout
export const firstConnection = style({
    marginTop: themeVars.spacing.medium,
    //paddingRight: '12px'
});

export const connectionSeparator = style({
    marginTop: themeVars.spacing.large,
    paddingTop: themeVars.spacing.medium,
    borderTop: '1px solid #e5e7eb'
});

export const flightSeparator = style({
    marginTop: themeVars.spacing.medium,
    paddingTop: themeVars.spacing.small,
    borderTop: '1px solid #f3f4f6'
});

export const emptyState = style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    // Offsets app header, order header and tabs so the message sits mid content area.
    minHeight: 'calc(100vh - 290px)',
    textAlign: 'center',
    padding: `${themeVars.spacing.large} 0`,
    color: themeVars.color.mutedText
});

export const emptyStateTitle = style({
    fontSize: themeVars.fontSize.large,
    fontWeight: 800,
    marginBottom: themeVars.spacing.small
});


export const emptyBoundTitle = style({
    color: themeVars.color.heading,
    fontSize: themeVars.fontSize.large,
    fontWeight: 500,
    marginBottom: themeVars.spacing.small,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: themeVars.spacing.small
});

export const emptyStateIcon = style({
    display: 'flex',
    justifyContent: 'center',
    lineHeight: 1
});

export const emptyStateMessage = style({
    textAlign: 'center'
});
