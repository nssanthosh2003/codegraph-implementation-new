
import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const passengerFormContainer = style({
  backgroundColor: 'white',
  paddingLeft:'16px',
})

// Spacing between contact info blocks

export const AddDetailsBlock = style({
  marginBottom: themeVars.spacing.large,
  ':last-child': {
    marginBottom: 0
  }
})

export const passengerHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingBottom: themeVars.spacing.medium,
  borderBottom: `1px solid ${'#F3F4F6'}`
})

export const passengerTitle = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: '400',
  color: '#F3F4F6',
  margin: 0
})

export const unsavedIndicator = style({
  fontSize: themeVars.fontSize.medium,
  color: '#F3F4F6',
  fontWeight: '400',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.small}`,
  backgroundColor: '#F3F4F6',
  borderRadius: themeVars.border.radius,
  border: `1px solid ${'#F3F4F6'}`
})

export const loadingIndicator = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: themeVars.spacing.medium,
  color: '#F3F4F6',
  fontSize: themeVars.fontSize.medium,
  fontStyle: 'italic'
})

export const errorSummary = style({
  padding: themeVars.spacing.medium,
  backgroundColor: '#F3F4F6',
  borderRadius: themeVars.border.radius,
  border: `1px solid ${'#F3F4F6'}`
})

export const errorTitle = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: '400',
  color: '#F3F4F6',
  margin: `0 0 ${themeVars.spacing.small} 0`
})

export const errorList = style({
  margin: 0,
  paddingLeft: themeVars.spacing.medium,
  listStyle: 'disc'
})

export const errorItem = style({
  fontSize: themeVars.fontSize.medium,
  color: '#F3F4F6',
  marginBottom: themeVars.spacing.small
})

// Section styling
// export const sectionContainer = style({
//   display: 'flex',
//   flexDirection: 'column',
//   gap: themeVars.spacing.medium,
//   padding: themeVars.spacing.large,
//   backgroundColor: themeVars.color.background,
//   borderRadius: themeVars.border.radius,
//   border: `1px solid ${themeVars.border.color}`,
//   marginBottom: themeVars.spacing.medium
// })

export const sectionHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingBottom: themeVars.spacing.medium,
  borderBottom: `1px solid ${themeVars.border.color}`,
  marginBottom: themeVars.spacing.medium
})

export const sectionTitle = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: '600',
  color: '#1F2937',
  margin: 0
})

export const sectionSubtitle = style({
  fontSize: themeVars.fontSize.small,
  color: '#6B7280',
  margin: 0,
  fontStyle: 'italic'
})

// export const addButtonContainer = style({
//   display: 'flex',
//   justifyContent: 'flex-start',
//   alignItems: 'center',
//   paddingTop: themeVars.spacing.medium,
//   borderTop: `1px solid ${themeVars.border.color}`,
//   marginTop: themeVars.spacing.medium
// })

export const addButton = style({
  width: 'fit-content',
  marginLeft: '0',
  minWidth: 'auto',
  alignSelf: 'flex-start',
  marginTop:'0.5rem'
});

// export const addButton = style({
//   display: 'inline-flex',
//   alignItems: 'center',
//   gap: themeVars.spacing.small,
//   padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
//   backgroundColor: '#3B82F6',
//   color: '#FFFFFF',
//   border: 'none',
//   borderRadius: themeVars.border.radius,
//   fontSize: themeVars.fontSize.small,
//   fontWeight: '500',
//   cursor: 'pointer',
//   transition: 'background-color 0.2s ease',
//   ':hover': {
//     backgroundColor: '#2563EB'
//   },
//   ':active': {
//     transform: 'translateY(1px)'
//   }
// })

export const componentWrapper = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.small,
  marginRight:'1rem'
})

// Passenger type header
export const passengerTypeContainer = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: `${themeVars.spacing.medium} ${themeVars.spacing.large} ${themeVars.spacing.medium} 0`,
  // backgroundColor: themeVars.color.background,
  marginBottom: themeVars.spacing.medium
})

export const passengerTypeTitle = style({
   fontSize: '15px',
  fontWeight: 'bold',
  lineHeight:'20px',
  color: '#000532',
  marginTop: '0.4rem',
})

export const separatorContainer = style({
  paddingTop: '25px',
});

export const separator = style({
  borderColor: '#DADADA',
  borderWidth: '1px',
  marginRight:'1rem'
});

// Primary Contact Checkbox Styles
export const primaryContactContainer = style({
  display: 'flex',
  alignItems: 'center',
  padding: `${themeVars.spacing.medium} 0`,
  // marginLeft: '0.5rem',
  marginTop: '1rem',
   
});

export const primaryContactCheckbox = style({
  height: '0.75rem',
  width: '0.75rem',
  borderColor: '#d1d5db',
  borderRadius: '0.25rem',
  cursor:'pointer'
});

export const primaryContactCheckboxActive = style({
  color: themeVars.color.primary1,
});

export const primaryContactCheckboxDisabled = style({
  color: '#9ca3af',
  cursor: 'not-allowed',
});

export const primaryContactLabel = style({
  marginLeft: '0.5rem',
  fontSize: '0.75rem',
  color: '#1A1A1A',
  cursor:'pointer'
});

// Salesforce auto-fill styles
export const passengerTitleRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.medium,
})

export const autoFillContainer = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.375rem',
  marginBottom:'1rem'
})

export const autoFillCheckbox = style({
  height: '0.75rem',
  width: '0.75rem',
  cursor: 'pointer',
  accentColor: themeVars.color.primary1,
})

export const autoFillCheckboxDisabled = style({
  cursor: 'not-allowed',
  opacity: 0.5,
})

export const autoFillLabel = style({
  fontSize: '0.75rem',
  color: '#1A1A1A',
  cursor: 'pointer',
  userSelect: 'none',
})

export const autoFillLabelDisabled = style({
  color: '#9ca3af',
  cursor: 'not-allowed',
})
