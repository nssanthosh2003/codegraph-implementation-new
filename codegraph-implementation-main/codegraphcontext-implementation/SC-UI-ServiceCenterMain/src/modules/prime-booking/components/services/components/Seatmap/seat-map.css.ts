import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const seatMapContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1px',
  position: 'relative',
  height: 'fit-content',
  overflow: 'visible',
});

export const seatGridVertical = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  // gap: '40px',
  backgroundColor: '#ffffff',
  borderRadius: '0 0 8px 8px',
  // border: '1px solid #e5e7eb',
  borderTop: 'none',
  position: 'relative',
  overflow: 'visible',
});

export const verticalAircraftWrapper = style({
  position: 'relative',
  width: 'fit-content',
  height: '300px',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: '#ffffff', 
});

export const columnNumberContainerVertical = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position:'sticky',
  top:'0px',
  height: '32px',
  gap: '5px',
  padding: '30px 0px',
  width: '100%',
  backgroundColor: '#ffffff',
  zIndex: 10,
});

export const columnNumberSpacerVertical = style({
  display: 'flex',
  alignItems: 'center',
  padding: '0px',
  height: '32px',
  gap: '5',
  margin: '5px 0px',
  justifyContent: 'center',
  minHeight: '32px',
  fontSize: '10px',
  fontWeight: '700',
  color: '#1A1A1A',
  width: '22530px',
});

export const seatsVertical = style({
  display: 'flex',
  gap: '5px',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 1,
  padding: '0px',
  height: '32px',
  width:'100%',
  overflow: 'visible',
});

export const seatEmpty = style({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '30px',
    height: '32px',
    justifyContent: 'center',
});

export const seatWrapper = style({
  position: 'static',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '30px',
  height: '32px',
});

export const seatRowVertical = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0px',
  padding: '0px',
  minHeight: '28px',
  width: '100%',
  margin: '0px',
  boxSizing: 'border-box',
  overflow: 'visible',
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

export const seatContainerVertical = style({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  // width: 'calc(100% - 196px)',
  marginLeft: '98px',
  marginRight: '98px',
  marginBottom:'50px',
  height: '300px',

  zIndex: 1,
  overflowY: 'auto',
  overflowX: 'visible',
  backgroundColor: '#ffffff', 
  gap: '0px',
  // paddingBottom: '80px', // Add padding to prevent overlap with viewTotal
  selectors: {
    '&::-webkit-scrollbar': {
      display: 'none',
    },
  },
  scrollbarWidth: 'none',
  msOverflowStyle: 'none',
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

export const facilityIcon = style({
  position: 'absolute',
  top: '2px',
  right: '2px',
  zIndex: 5,
  pointerEvents: 'none',
});

export const facilityWrapper = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '30px',
  height: '32px',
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

export const suggestedSeat = style({
  background: '#F1F5FF 0% 0% no-repeat padding-box',
  border: '1.5px solid #0C66E1',
  borderRadius: '5px',
  opacity: 1,
});

export const currencySymbolOverlay = style({
  position: 'absolute',
  top: '40%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '8px',
  height: '18px',
  color:'#FFFFFF',
  opacity: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '10px',
  fontWeight: 'regular',
  borderRadius: '2px',
  zIndex: 10,
  cursor: 'pointer',
  pointerEvents: 'none',
});