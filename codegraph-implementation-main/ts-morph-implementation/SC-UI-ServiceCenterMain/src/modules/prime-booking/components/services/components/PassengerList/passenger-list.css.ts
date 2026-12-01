import { themeVars } from '@nevioservicecenter/design-system/theme';
import { style } from '@vanilla-extract/css';

export const passengerList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  paddingBottom:'55px',
  minHeight:'365px',
  maxHeight: 'calc(80vh - 150px)', // Prevent UI from expanding beyond viewport
  overflowY: 'auto', // Enable vertical scrolling
  overflowX: 'hidden', // Prevent horizontal scrolling
  scrollbarWidth: 'none', // Hide scrollbar for Firefox
  '::-webkit-scrollbar': {
    display: 'none', // Hide scrollbar for webkit browsers
  },
});

export const passengerHeader = style({
  display: 'flex',
  alignItems: 'center',
  marginLeft:'8px',
  justifyContent: 'space-between',
  padding: '8px 10px',
  borderBottom: '1px solid #e5e7eb',
  borderTop: '1px solid #e5e7eb',
  marginBottom: '8px',
});

export const passengerHeaderTitle = style({
  fontSize: '14px',
  fontWeight: '700',
  color: '#1A1A1A',
});

export const passengerCount = style({
  fontSize: '12px',
  fontWeight: '400',
  color: '#6b7280',
});

export const InfantAssociationLabel = style({
  fontSize:'10px',
  
});
// export const passengerCard = style({
//   border: 'none',
//   padding: '10px',
//   cursor: 'pointer',
//   transition: 'all 0.2s',
//   backgroundColor: 'transparent',
//   textAlign: 'left',
//   width: '100%',
//   display: 'flex',
//   alignItems: 'center',
//   justifyContent: 'space-between',
//   ':hover': {
//     backgroundColor: '#f9fafb',
//   },
// });

export const passengerCardActive = style({
  backgroundColor:themeVars.color.primary2,
  borderRadius:'4px',
  padding: '10px',
  display: 'flex',
  flexDirection: 'column',
  marginLeft:'8px',
  marginRight:'10px',
});

export const passengerCardContainer = style({
  borderRadius: '4px',
  backgroundColor: '#ffffff',
  border:'none',
  padding: '10px',
  display: 'flex',
  flexDirection: 'column',
});

export const expandButton = style({
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
  color: '#6b7280',
  fontSize: '12px',
  ':hover': {
    color: '#374151',
  },
});


export const passengerType = style({
  padding:'0px 3px',
  borderRadius:'3px',
  marginLeft:'5px',
  fontSize: '8px',
  color: '#1A1A1A',
  backgroundColor:themeVars.color.primary3,
  fontWeight: '400',
});

export const bagIcon = style({
  color: '#6b7280',
  fontSize: '12px',
});

export const passengerName = style({
  fontSize: '12px',
  fontWeight: '700',
  color: '#1A1A1A',
  display: 'flex',
  alignItems: 'center',
});

export const passengerInfo = style({
  fontSize: '12px',
  color: '#6b7280',
  marginBottom: '6px',
});

export const serviceIcons = style({
  display: 'flex',
  alignItems: 'center',
});

export const serviceContainer = style({
  display: 'flex',
  alignItems: 'center',
  gap: '2px',
  backgroundColor: '#ffffff',
  borderRadius: '6px',
  padding: '4px 4px',
  // border: '1px solid #e5e7eb',
  width: 'fit-content',
  height: '24px',
});

export const serviceDivider = style({
  width: '1px',
  height: '16px',
  backgroundColor: '#e5e7eb',
  margin: '2px 2px',
});

export const addtionalinfo = style({
  display: 'flex',
  alignItems: 'center',
  fontSize:themeVars.fontSize.medium,
  gap: '2px',
  padding: '4px 0px',
  width: 'fit-content',
  height: '24px',
});

export const seatNumber = style({
  fontSize: '10px',
  fontWeight: '600',
  color: '#3b82f6',
});

export const serviceCount = style({
  fontSize: '10px',
  fontWeight: '600',
  color: '#1f2937',
  overflow:'nowrap',
});

export const serviceIcon = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#1f2937',
});

export const price = style({
  fontSize: '12px',
  fontWeight: '400',
  color: '#1A1A1A',
  flexShrink: 0,
});

export const seatInfo = style({
  marginTop: '8px',
  fontSize: '12px',
  color: '#3b82f6',
  fontWeight: '500',
});

export const viewTotal = style({
  position: 'sticky',
  bottom: '0',
  backgroundColor: '#ffffff',
  // borderTop: '1px solid #e5e7eb',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  zIndex: 10,
  marginTop: 'auto',
});

export const skipbutton = style({
  display:'flex',
  alignItems:'center',
  justifyContent:'center',
  width: '100%',
});

export const totalrow = style({
  display: 'flex',
  justifyContent: 'space-between',
  fontSize:'12px',
  fontWeight:'700',
  color:'#1A1A1A',
  borderBottom: '1px solid #CCCCCC',
});

export const applybutton = style({
  display:'flex',
  alignItems:'center',
  justifyContent:'center',
  width: '100%',

});