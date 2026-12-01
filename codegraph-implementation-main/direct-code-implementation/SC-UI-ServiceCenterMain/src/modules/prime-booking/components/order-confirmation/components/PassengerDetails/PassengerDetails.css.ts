import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const container = style({
    display: 'flex-start',
    flexDirection: 'column'
});

export const emptyState = style({
    backgroundColor: themeVars.color.background,
    border: '1px solid #e5e7eb',
    borderRadius: themeVars.border.radius,
    padding: themeVars.spacing.large,
    boxShadow: themeVars.boxShadow
});

export const emptyStateMessage = style({
    textAlign: 'center',
    color: '#6b7280'
});

export const passengerItem = style({
    padding: '12px',
    marginBottom: '10px',
    border: '1px solid #e5e7eb',
    borderRadius: themeVars.border.radius,

    ':last-child': {
        marginBottom: 0
    }
});

export const passengerContent = style({
    display: 'flex',
    alignItems: 'center',
    width: '100%'
});

export const passengerLeft = style({
    display: 'flex',
    alignItems: 'center',
    flex: 1
});

export const passengerAvatar = style({
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#1f2937',
    color: '#ffffff',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    marginRight: '12px'
});

export const passengerInfo = style({
    flex: 1
});

export const passengerNameRow = style({
    display: 'flex',
    // alignItems: 'center',
    flexDirection:'column'
});

export const passengerName = style({
    color: '#111827',
    fontSize: '12px',
    fontWeight: 600,
    margin: 0,
   
});

export const passengerContactRow = style({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '2px'
});

export const passengerNameSeparator = style({
    color: '#9ca3af',
    fontSize: '12px',
    fontWeight: 400
});

export const passengerType = style({
    color: '#4b5563',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    // padding: '4px 8px',
    borderRadius: themeVars.border.radius,
    
    ':hover': {
        backgroundColor: '#eff6ff'
    },
    paddingRight: 'unset'
});

export const contactIcon = style({
    opacity:'0.5'
})

export const passengerContactText = style({
    color: '#4b5563',
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '16px'
});

export const passengerContactSeparator = style({
    color: '#9ca3af',
    fontSize: '12px',
    fontWeight: 400
});

export const passengerId = style({
    color: '#6b7280',
    fontSize: '12px',
    fontWeight: 400
});

export const expandedForm = style({
    marginTop: '16px',
    // padding: '0 20px',
    backgroundColor: 'white',
    borderRadius: '8px',
    width: '100%',
    maxWidth: '100%',
    overflow: 'hidden'
});

export const gridContainer = style({
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '1rem',
    padding: '0.5rem 19px',
    marginBottom: '0.5rem',
    '@media': {
        'screen and (min-width: 768px)': {
            gridTemplateColumns: 'repeat(4, 1fr)'
        }
    }
});

export const gridCol1 = style({
    minWidth: '0',
    '@media': {
        'screen and (min-width: 768px)': {
            gridColumn: 'span 1'
        }
    }
});

export const dobContainer = style({
    padding: '0 19px',
    marginTop: '16px',
    marginBottom: '16px'
});

export const loyaltyContainer = style({
    display: 'flex',
    flexDirection: 'column',
    marginTop: '1rem',
    padding: '0 19px'
});

export const loyaltyTitle = style({
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: '0.25rem'
});

export const loyaltyGrid = style({
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '1rem',
    '@media': {
        'screen and (min-width: 768px)': {
            gridTemplateColumns: 'repeat(5, 1fr)'
        }
    }
});

export const formButtons = style({
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '2rem',
    padding: '0 45px 56px 19px',
});

export const contactInfoContainer = style({
    display: 'flex',
    flexDirection: 'column',
    marginTop: '0',
    marginBottom: '1rem',
    padding: '0 19px'
});

export const contactInfoTitle = style({
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: '0.25rem'
});

export const contactGrid = style({
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '1rem',
    marginBottom: '1rem',
    '@media': {
        'screen and (min-width: 768px)': {
            gridTemplateColumns: 'repeat(4, 1fr)'
        }
    }
});

export const gridColMd1 = style({
    '@media': {
        'screen and (min-width: 768px)': {
            gridColumn: 'span 1'
        }
    }
});



export const primaryContactContainer = style({
    display: 'flex',
    alignItems: 'center',
    marginTop: '1rem',
    padding: '0 19px 20px 19px'
});
    

export const addressContainer = style({
    display: 'flex',
    flexDirection: 'column',
    marginTop: '0',
    marginBottom: '1rem',
    padding: '0 19px'
});

export const addressTitle = style({
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: '0.25rem'
});

export const addressGrid = style({
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '1rem',
    marginBottom: '1rem',
    '@media': {
        'screen and (min-width: 768px)': {
            gridTemplateColumns: 'repeat(4, 1fr)'
        }
    }
});

export const addButton = style({
    width: 'fit-content',
    minWidth: 'auto',
    alignSelf: 'flex-start'
});

export const primaryContactCheckbox = style({
    height: '1rem',
    width: '1rem',
    borderColor: '#d1d5db',
    borderRadius: '0.25rem'
});

export const primaryContactLabel = style({
    marginLeft: '0.5rem',
    fontSize: '12px',
    color: '#374151'
});

export const servicesSummary = style({
    marginTop: '8px',
    padding: '8px 0'
});

export const boundServices = style({
    marginBottom: '6px',
    ':last-child': {
        marginBottom: 0
    }
});

export const boundLabel = style({
    fontSize: '11px',
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: '4px'
});

export const serviceItem = style({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '2px'
});

export const serviceIcon = style({
    fontSize: '12px'
});

export const serviceSummary = style({
    fontSize: '11px',
    color: '#374151',
    fontWeight: '500'
});

export const serviceIcons = style({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: '6px'
});

export const serviceIconItem = style({
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
});

export const serviceCount = style({
    fontSize: '12px',
    fontWeight: '500',
    color: '#374151',
    minWidth: '16px',
    textAlign: 'center'
});

export const passengerContact = style({
    color: "#666666",
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '4px'
});

export const addContactButtonContainer = style({
    marginTop: themeVars.spacing.medium,
    paddingTop: themeVars.spacing.medium,
    display: 'flex',
    justifyContent: 'flex-start'
});


export const contactInfoNavContainer = style({
    paddingBottom: '12px'
})

export const editButton = style ({
    display: 'flex',
    alignItems: 'center',
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer'
})