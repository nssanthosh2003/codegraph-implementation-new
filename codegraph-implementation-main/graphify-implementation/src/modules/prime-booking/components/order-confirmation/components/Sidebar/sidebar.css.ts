import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

// Main sidebar container
export const sidebarContainer = style({
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    '@media': {
        'screen and (min-width: 1024px)': {
            position: 'sticky',
            top: 0
        }
    }
});

// Card wrapper - common card styling
export const card = style({
    padding: '12px',
    border: '1px solid #CCCCCC',
    borderRadius: themeVars.border.radius,
    backgroundColor: '#FFFFFF',
    width: '100%'
});

// Payment status section
export const paymentStatusSection = style({
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
});

export const paymentRow = style({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '12px'
});

export const paymentLabel = style({
    color: '#4B5563',
    fontWeight: 500
});

export const paymentValue = style({
    fontWeight: 700
});

export const paymentStatusSuccess = style({
    color: '#22C55E'
});

export const paymentStatusPending = style({
    color: '#EF4444'
});

export const refreshButton = style({
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: themeVars.border.radius,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    ':hover': {
        backgroundColor: '#F3F4F6'
    }
});

// Contact section
export const contactSection = style({
    flex: 1
});

export const contactCard = style({
    padding: '12px',
    border: '1px solid #CCCCCC',
    borderRadius: themeVars.border.radius,
    backgroundColor: '#FFFFFF',
    marginBottom: '2px'
});

export const sectionHeader = style({
    fontSize: '14px',
    fontWeight: 600,
    marginBottom: '2px'
});

export const contactName = style({
    fontSize: '12px',
    fontWeight: 600
});

export const contactAddress = style({
    color: '#4B5563',
    fontSize: '12px',
    marginTop: '2px',
    marginBottom: '12px'
});

export const contactInfoHeader = style({
    fontSize: '14px',
    fontWeight: 600
});

export const contactInfoContainer = style({
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    fontSize: '12px',
    color: '#4B5563'
});

export const contactInfoRow = style({
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
});

export const contactIcon = style({
    width: '12px',
    height: '12px',
    flexShrink: 0
});

// Payment summary section
export const orderSummaryHeader = style({
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '8px',
    width: '100%'
});

export const orderSummaryTitleRow = style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: '4px'
});

export const orderSummaryTitle = style({
    fontSize: '16px',
    fontWeight: 700,
    color: '#000532',
    flex: 1,
    minWidth: 0
});

export const communicationSummaryIndent = style({
    marginLeft: '28px'
});

export const orderSummaryButtonRow = style({
    display: 'flex',
    justifyContent: 'flex-end',
    width: '100%'
});

export const orderSummaryIcon = style({
    color: '#000532',
    fontSize: '20px !important',
    flexShrink: 0
});

export const divider = style({
    border: 'none',
    borderTop: '1px solid #e5e7eb',
    margin: '6px 0'
});

export const summaryBottomContainer = style({
    // padding: '8px',
    borderRadius: themeVars.border.radius
});

export const priceRefundSummary = style ({
    paddingBottom: '39px'
})

export const summaryRow = style({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '12px',
    padding: '2px 0'
});

export const priceBreakdownContainer = style({
    paddingTop: '46px'
})

export const summaryGrandTotal = style({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '14px',
    fontWeight: 700,
    color: '#000532',
    marginTop: '12px',
    marginBottom: '12px'
});

// Payment summary section
export const paymentSummaryCard = style({
    padding: '12px',
    paddingBottom: 0,
    marginTop: 0,
    border: '1px solid #CCCCCC',
    borderRadius: themeVars.border.radius,
    backgroundColor: '#FFFFFF',
    width: '100%',
    height: '100%',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxSizing: 'border-box'
});

export const paymentSummaryContainer = style({
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    flex: 1
});

export const priceBreakdownBox = style({
    padding: '8px',
    borderRadius: themeVars.border.radius,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.125rem'  //To change 2px=0.125rem
});

export const totalRow = style({
    display: 'flex',
    justifyContent: 'space-between'
});

export const totalLabel = style({
    fontWeight: 700,
    fontSize: '14px'
});

export const totalValue = style({
    fontWeight: 700,
    fontSize: '14px'
});

export const priceDetailRow = style({
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px'
});

export const priceDetailLabel = style({
    color: themeVars.color.body
});

export const priceDetailValue = style({
    color: themeVars.color.body
});

export const viewBreakdownButton = style({
    textAlign: 'left',
    paddingTop: '8px'
});

export const toPaySection = style({
    paddingBottom: '4px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
});

export const toPayLink = style({
    fontWeight: 700,
    fontSize: '16px',
    color: '#DC2626',
    textDecoration: 'underline',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    ':hover': {
        color: '#B91C1C'
    }
});

export const toPayValue = style({
    fontWeight: 700,
    fontSize: '16px',
    color: '#DC2626'
});

export const proceedPayButtonDisabled = style({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    border: 'none',
    cursor: 'not-allowed',
    backgroundColor: '#9CA3AF',
    color: 'white',
    textDecoration: 'none',
    textAlign: 'center',
    marginTop: 'auto',
    marginBottom: '12px',
    borderRadius: themeVars.border.radius,
    opacity: 0.6,
    pointerEvents: 'none'
});

export const proceedPayButton = style({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    transition: 'background-color 0.2s',
    border: 'none',
    cursor: 'pointer',
    backgroundColor: themeVars.color.primary1,
    color: 'white',
    textDecoration: 'none',
    textAlign: 'center',
    marginTop: 'auto',
    marginBottom: '12px',
    borderRadius: themeVars.border.radius,
    ':hover': {
        opacity: 0.9
    }
});

export const refundButtonsContainer = style({
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: 'auto',
    marginBottom: '12px',
    width: '100%',
});


export const confirmCancellationProcessing = style ({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    transition: 'background-color 0.2s',
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#E6E6E6',
    color: 'white',
    textDecoration: 'none',
    textAlign: 'center',
    borderRadius: themeVars.border.radius,
    ':hover': {
        opacity: 0.9
    },
    height: '32px'

})
export const confirmCancellationButton = style({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    transition: 'background-color 0.2s',
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#DF3127',
    color: 'white',
    textDecoration: 'none',
    textAlign: 'center',
    borderRadius: themeVars.border.radius,
    ':hover': {
        opacity: 0.9
    },
    height: '32px'
});

export const cancelInArdButton = style({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    transition: 'background-color 0.2s',
    borderColor: themeVars.color.primary1,
    cursor: 'pointer',
    backgroundColor: '#DF3127',
    color: 'white',
    textDecoration: 'none',
    textAlign: 'center',
    borderRadius: themeVars.border.radius,
    ':hover': {
        opacity: 0.9
    },
    height: '32px'
});

export const refundButtonDisabled = style({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.75rem',
    fontWeight: '600',
    border: 'none',
    cursor: 'not-allowed',
    backgroundColor: '#E6E6E6',
    color: '#B3B3B3',
    textDecoration: 'none',
    textAlign: 'center',
    borderRadius: themeVars.border.radius,
    opacity: 0.6,
    pointerEvents: 'none',
    height: '32px'
});

// Payment Info Section
export const paymentInfoSection = style({
    borderTop: '1px solid #e5e7eb',
    borderBottom: '1px solid #e5e7eb',
    padding: '8px 0',
    margin: '6px 0'
});

export const paymentInfoHeader = style({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    userSelect: 'none'
});

export const paymentInfoTitle = style({
    fontSize: '13px',
    fontWeight: 600,
    color: '#000532'
});

export const dropdownIcon = style({
    transition: 'transform 0.2s ease',
    transform: 'rotate(270deg)'
})

export const dropdownIconOpened = style({
    transition: 'transform 0.2s ease',
    transform: 'rotate(90deg)'
})


export const paymentInfoList = style({
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginTop: '8px',
    maxHeight: '180px',
    overflowY: 'scroll',
    paddingRight: '4px',
    scrollbarWidth: 'thin',
    scrollbarColor: '#9CA3AF transparent',
    selectors: {
        '&::-webkit-scrollbar': {
            width: '6px'
        },
        '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#9CA3AF',
            borderRadius: themeVars.border.radius
        },
        '&::-webkit-scrollbar-track': {
            backgroundColor: 'transparent'
        }
    }
});

export const paymentAmount = style({
    fontWeight: 600,
})

export const paymentInfoCard = style({
    backgroundColor: '#F0F4FD',
    borderRadius: '6px',
    padding: '8px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flexShrink: 0
});

export const paymentInfoCardRow = style({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#000532'
});

export const paymentInfoMethodRow = style({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    minWidth: 0
});

export const paymentInfoAmountRow = style({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '12px',
    color: '#4B5563',
    paddingLeft: '22px'
});

// Responsive utilities
export const mobileHidden = style({
    display: 'none',
    '@media': {
        'screen and (min-width: 1024px)': {
            display: 'block'
        }
    }
});

export const mobileVisible = style({
    display: 'block',
    '@media': {
        'screen and (min-width: 1024px)': {
            display: 'none'
        }
    }
});