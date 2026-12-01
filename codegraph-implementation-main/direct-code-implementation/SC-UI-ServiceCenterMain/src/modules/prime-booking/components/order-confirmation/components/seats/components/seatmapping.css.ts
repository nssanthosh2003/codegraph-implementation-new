import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';


export const seatMapContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1px',
  gridColumn:"span 3",
  position: 'relative',
  height: 'fit-content',
  overflow: 'visible',
});

export const seatGridVertical = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#ffffff',
  borderRadius: '0 0 8px 8px',
  borderTop: 'none',
  position: 'relative',
  overflow: 'visible',
});

export const seatMapWithLabel = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '20px',
});

export const flightLabel = style({
  display: 'flex',
  alignItems: 'center',
  height: '32px',
  fontWeight: '600',
  fontSize: '14px',
  color: '#1A1A1A',
  whiteSpace: 'nowrap',
  paddingTop: '0px',
});

export const Label = style({
  position: 'absolute',
  left: '88px',
  top: '0px',
  display: 'flex',
  alignItems: 'center',
  height: '32px',
  width: '32px',
  fontWeight: '600',
  fontSize: '10px',
  color: '#1A1A1A',
  justifyContent: 'center',
  zIndex: 22,
  backgroundColor: '#ffffff',
});

export const seatContainerVertical = style({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  marginLeft: '88px',
  marginRight: '88px',
  // marginBottom: '50px',
  paddingLeft: '10px',
  paddingRight: '10px',

  height: '300px',
  overflowY: 'auto',
  overflowX: 'hidden', 

  boxSizing: 'border-box',
  zIndex: 1,
  backgroundColor: '#ffffff',
  gap: '0px',

  selectors: {
    '&::-webkit-scrollbar': { 
      display: 'none',
    },
  },

  scrollbarWidth: 'none',  
  msOverflowStyle: 'none', 
});

export const columnNumberContainerVertical = style({
  display: 'flex',
  position:'sticky',
  top:'0px',
  height: '32px',
  width: '100%',
  backgroundColor: '#ffffff',
  zIndex: 20,
  alignItems: 'center',
  justifyContent: 'center',
});

export const columnNumberSpacerVertical = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '32px',
  gap: '5px',
  minHeight: '32px',
  fontSize: '10px',
  fontWeight: '700',
  color: '#1A1A1A',
  flex: 1,
  backgroundColor: '#ffffff',
  position: 'relative',
  zIndex: 21,
});

export const columnNumberLeftSpacer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '32px',
  height: '32px',
  backgroundColor: '#ffffff',
});

export const columnNumberRightSpacer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '32px',
  height: '32px',
  backgroundColor: '#ffffff',
});


export const seatColumnVertical = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '0px',
  width: '30px',
  height: '24px',
  padding: '0px',
  margin: '0px',
  boxSizing: 'border-box',
  justifyContent: 'center',
});

export const columnLabelVertical = style({
  fontSize: '10px',
  fontWeight: '700',
  color: '#1A1A1A',
  textAlign: 'center',
  width: '30px',
  height: '24px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  letterSpacing: '0px',
  backgroundColor: 'transparent',
});

export const exitRowSpacing = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '0px',
  padding: '15px 30px',
  minHeight: '16px',
  margin: '0px',
  boxSizing: 'border-box',
  backgroundColor: 'transparent',
});


export const seatRowVertical = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor:'white',
  gap: '0px',
  padding: '0px',
  minHeight: '28px',
  width: '100%',
  margin: '0px',
  boxSizing: 'border-box',
  overflow: 'visible',
});

export const wingAreaRow = style({
  borderLeft: '10px solid rgba(156, 163, 175, 0.3)',
  borderRight: '10px solid rgba(156, 163, 175, 0.3)',
});

export const wingAreaRowFirst = style({
  borderLeft: '10px solid rgba(156, 163, 175, 0.3)',
  borderRight: '10px solid rgba(156, 163, 175, 0.3)',
  borderTopLeftRadius: '10px',
  borderTopRightRadius: '10px',
});

export const wingAreaRowLast = style({
  borderLeft: '10px solid rgba(156, 163, 175, 0.3)',
  borderRight: '10px solid rgba(156, 163, 175, 0.3)',
  borderBottomLeftRadius: '10px',
  borderBottomRightRadius: '10px',
});

export const wingAreaRowFirstAndLast = style({
  borderLeft: '10px solid rgba(156, 163, 175, 0.3)',
  borderRight: '10px solid rgba(156, 163, 175, 0.3)',
  borderTopLeftRadius: '10px',
  borderTopRightRadius: '10px',
  borderBottomLeftRadius: '10px',
  borderBottomRightRadius: '10px',
});

export const leftRowNumberVertical = style({
  display: 'flex',
  alignItems: 'center',
  borderLeft: '2px solid #CCCCCC',
  padding: '0px',
  height: '32px',
  gap: '0',
  margin: '0',
  justifyContent: 'center',
  minHeight: '32px',
  fontSize: '10px',
  fontWeight: '700',
  color: '#1A1A1A',
  width: '32px',
});

export const seatsVertical = style({
  display: 'flex',
  gap: '5px',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 1,
  padding: '0px',
  height: '32px',
  overflow: 'visible',
});

export const facilityIcon = style({
  position: 'absolute',
  top: '2px',
  right: '2px',
  zIndex: 5,
  pointerEvents: 'none',
});

export const seatEmpty = style({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '30px',
    height: '32px',
    justifyContent: 'center',
});

export const rightRowNumberVertical = style({
  display: 'flex',
  alignItems: 'center',
  borderRight: '2px solid #CCCCCC',
  padding: '0px',
  height: '32px',
  gap: '0',
  margin: '0',
  justifyContent: 'center',
  minHeight: '32px',
  fontSize: '10px',
  fontWeight: '700',
  color: '#1A1A1A',
  width: '32px',
});


export const facilityWrapper = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '30px',
  height: '32px',
});

export const seatWrapper = style({
  position: 'static',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '30px',
  height: '32px',
});

export const suggestedSeat = style({
  background: '#F1F5FF 0% 0% no-repeat padding-box',
  border: '1.5px solid #0C66E1',
  borderRadius: '5px',
  opacity: 1,
});

export const buttonContainer = style({
  display:'flex',
  gridRow:'4',
  gridColumn:'3',
  justifyContent:'flex-end',
  gap:"12px",
  padding: '20px 8px 20px 8px'
});