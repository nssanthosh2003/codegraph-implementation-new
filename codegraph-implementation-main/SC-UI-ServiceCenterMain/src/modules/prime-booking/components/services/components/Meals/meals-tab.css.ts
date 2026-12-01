import { themeVars } from '@nevioservicecenter/design-system/theme';
import { style } from '@vanilla-extract/css';

export const container = style({
  // padding: '20px',
  padding: '0px 10px 0px 10px',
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
  fontWeight: '500',
  color: '#374151',
});

export const clearBar = style({
  display: 'flex',
  justifyContent: 'flex-end',
  marginBottom: '15px',
});

// export const filterBar = style({
//   marginBottom: '20px',
// });

// export const filterOption = style({
//   display: 'flex',
//   alignItems: 'center',
//   gap: '8px',
//   fontSize: '14px',
//   cursor: 'pointer',
// });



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

export const searchInput = style({
  width: '100%',
  padding: '10px',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  fontSize: '14px',
  ':focus': {
    outline: 'none',
    borderColor: '#3b82f6',
  },
});

export const mealList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  marginBottom: '30px',
});

export const noServices = style({
  padding: '20px',
  textAlign: 'center',
  color: '#666',
});

export const mealItem = style({
  // border: '1px solid #e5e7eb',
  // borderRadius: '8px',
  paddingTop: '2px',
  paddingBottom:'5px',
  borderBottom: '1px solid #e5e7eb'
});

export const mealLabel = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '12px',
  cursor: 'pointer',
});

export const mealRadioButton = style({
  marginTop: '2px',
});
export const mealInfo = style({
  flex: '1',
});

export const mealName = style({
  fontSize: '12px',
  fontWeight: '600',
  // color: '#111827',
  marginBottom: '4px',
  // font: themeVars.font.body,
  color:themeVars.color.body,
});

export const mealDescription = style({
  fontSize: '12px',
  color:themeVars.color.body,
  fontWeight: '600',
  paddingRight: '5px'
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

export const mealCustomize = style({
  display: 'flex',
  alignItems: 'center',
  paddingBottom: '8px',
});
export const seeIngredients = style({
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

export const seeIngredientsDisabled = style({
  fontSize: '12px',
  color: '#CCCCCC',
  cursor: 'not-allowed',
  textDecoration: 'none',
  paddingLeft: '24px',
  paddingTop: '4px',
  paddingBottom: '8px',
  marginBottom: '8px',
  opacity: 1,
  fontWeight: 'normal',
  display: 'block',
});

export const mealPrice = style({
  fontSize: '12px',
  fontWeight: '600',
  
  // color:themeVars.color.body,
  whiteSpace: 'nowrap',
});

export const footer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  paddingTop: '20px',
});

export const checkbox = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '13px',
  cursor: 'pointer',
});

// Customization popup styles
export const customizationContent = style({
  // paddingRight: '0px',
  // paddingLeft: '0px'
  // padding: '10px',
  // maxHeight: '300px',
  // overflowY: 'auto',
  paddingRight: '15px',
  paddingLeft: '12px'
});

export const customizationItem = style({
  display: 'grid',
  gridTemplateColumns: '1fr auto 1fr',
  alignItems: 'center',
  gap: '3px',
  padding: '0',
  ':last-child': {
    borderBottom: 'none',
  },
});

export const itemName = style({
  fontSize: '12px',
  color:themeVars.color.body,
  fontWeight: '600',
  justifySelf: 'start',
});

export const itemPrice = style({
  fontSize: '12px',
  color:themeVars.color.body,
  fontWeight: '600',
  justifySelf: 'end',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

export const itemCheckbox = style({
  marginLeft: '8px',
});

export const quantityControls = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  justifySelf: 'center',
});

export const quantityButton = style({
  width: '32px',
  height: '32px',
  backgroundColor: 'white',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '16px',
  ':hover': {
    backgroundColor: '#f5f5f5',
  },
  ':disabled': {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
});

export const quantity = style({
  // minWidth: '24px',
  textAlign: 'center',
  fontSize: '12px',
  color:themeVars.color.body,
  fontWeight: '600'
});

export const customizationFooter = style({
  display: 'grid',
  gridTemplateColumns: '1fr auto 1fr',
  alignItems: 'center',
  gap: '12px',
  
});

export const totalLabel = style({
  flex: 1,
  fontSize: '14px',
  color:themeVars.color.body,
  fontWeight: '600',
});

export const totalPrice = style({
  color: themeVars.color.body,
  fontSize: '14px',
  // marginRight: '12px',
  textAlign: 'right',
  
});

export const totalCheckboxSpace = style({
  width: '20px',
  marginLeft: '8px',
});

export const boundsContainer = style({
  borderBottom: '1px solid #cccccc',
  borderTop: '1px solid #cccccc',
})

export const boundsTabsWrapper = style({
  display: 'flex',
  gap: '8px',
  position: 'relative',
  width:'100%',
  justifyContent: 'flex-start',
  alignItems: 'center',
})

export const boundTabContainer = style({
  position: 'relative',
})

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
})

export const boundButtonActive = style({
  padding: '5px 10px',
  margin:'5px',
  background: themeVars.color.primary1,
  borderRadius:'5px',
  border: 'none',
  fontSize: '12px',
  color: 'white',
  cursor: 'pointer',
})

export const boundButtonDisabled = style({
  margin:'5px',
  padding: '5px 8px',
  border: 'none',
  fontSize: '12px',
  fontWeight: '500',
  color: '#9ca3af',
  cursor: 'not-allowed',
  opacity: 0.5,
})

export const boundActiveIndicator = style({
  display: 'none',
});



export const noServiceText = style({
  fontSize: '10px',
  color: '#ef4444',
  fontWeight: '500',
  marginLeft: '4px',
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