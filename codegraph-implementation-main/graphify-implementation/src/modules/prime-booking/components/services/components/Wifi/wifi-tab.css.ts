import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';
export const container = style({
  padding: '0px 10px 0 10px',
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

export const packageList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  marginBottom: '30px',
});

export const noServices = style({
  padding: '20px',
  textAlign: 'center',
  color: '#666',
});

export const packageItem = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingTop: '5px',
  paddingBottom:'10px',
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
  fontSize: '12px',
  fontWeight: '500',
  color:themeVars.color.body
});

export const packagePrice = style({
  fontSize: '12px',
  fontWeight: '600',
  // color: '#111827',
  marginLeft: 'auto',
  color:themeVars.color.body
});

export const footer = style({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '8px',
  paddingTop: '20px',
  borderTop: '1px solid #e5e7eb',
  fontSize: '12px',
});

export const checkbox = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '13px',
  cursor: 'pointer',
});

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

// export const searchInput = style({
//   width:'100%',
//   padding :'10px 14px',
//   border:'1px solid #d1d5db',
//   borderRadius:'6px',
//   fontSize:'14px',
//   outline:'none',
// });


export const viewDetails = style({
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

export const viewDetailsDisabled = style({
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

export const divider = style({
  borderTop: '1px solid #e5e7eb',
  margin: '0',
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

export const boundActiveIndicator = style({
  display: 'none',
});

export const boundButtonDisabled = style({
  margin:'5px',
  padding: '5px 8px',
  border: 'none',
  fontSize: '12px',
  fontWeight: '500',
  color: '#9ca3af',
  cursor: 'not-allowed',
  opacity: 0.5,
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