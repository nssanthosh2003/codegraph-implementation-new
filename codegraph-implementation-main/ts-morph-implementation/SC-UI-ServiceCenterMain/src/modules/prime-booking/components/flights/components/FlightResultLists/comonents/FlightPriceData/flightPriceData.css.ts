import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const flightPriceContainer = style({
  display: 'flex',
  gap: 0,
  textAlign: 'center',
  width: '100%',
  height: '60px',
  alignItems: 'center',
  overflow: 'visible',
  position: 'relative',
  zIndex: 1,
});

export const priceColumn = style({
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  padding: '0 0 0 16px',
  flex: '1',
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  color: themeVars.color.body,
  height: '60px',
  borderLeft: '1px solid #E0E0E0',
  position: 'relative',
  ':first-child': {
    borderLeft: 'none',
  },
  ':last-child': {
    borderTopRightRadius: '8px',
    borderBottomRightRadius: '8px',
  },
});

export const priceWrapper = style({
  position: 'relative',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'flex-start',
  width: '100%',
  height: '100%',
  paddingRight: '8px',
  paddingTop: '6px',
  boxSizing: 'border-box',
  flexDirection: 'column',

});

export const tooltipWrapper = style({
  position: 'relative',
  // zIndex: 100000,
  // overflow: 'visible',
});

export const seatCountBox = style({
  position: 'absolute',
  // top: '4px',
  bottom: '4px',
  right: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
  backgroundColor: '#FED8C3',
  height: '17px',
  width: '27px',
  borderRadius: '4px',
  fontSize: '10px',
  zIndex: 10,
  cursor: 'pointer',
});

export const seatNumber = style({
  fontSize: '10px',
  fontWeight: 'bold',
  color: themeVars.color.body,
  lineHeight: 1,
});

export const clickableColumn = style({
  cursor: 'pointer',
  borderRadius: '0',
  position: 'relative',
  zIndex: 1,
  overflow: 'visible',
  ':hover': {
    backgroundColor: themeVars.color.primary3,
  },
});

export const disabledColumn = style({
  cursor: 'default',
  position: 'relative',
  zIndex: 1,
  overflow: 'visible',
  ':hover': {
    backgroundColor: themeVars.color.primary3,
  },
});

export const priceValue = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'center',
  transform: 'translateY(0)',
  transition: 'transform 0.2s ease',
  selectors: {
    [`${priceColumn}:hover &, ${clickableColumn}:hover &, ${disabledColumn}:hover &`]: {
      transform: 'translateY(-6px)',
    },
  },
});

export const priceText = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: '500',
  color: themeVars.color.body,
  whiteSpace: 'nowrap',
});

export const priceRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
});

export const paxLabel = style({
  fontSize: '10px',
  fontWeight: '400',
  color: '#666666',
  whiteSpace: 'nowrap',
  opacity: 0,
  height: 0,
  overflow: 'hidden',
  transition: 'opacity 0.2s ease, height 0.2s ease',
  selectors: {
    [`${priceColumn}:hover &, ${clickableColumn}:hover &, ${disabledColumn}:hover &`]: {
      opacity: 1,
      height: '14px',
    },
  },
});

export const priceColumnLowest = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: themeVars.spacing.small,
  flex: '1',
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  color: themeVars.color.body,
  height: '60px',
  borderLeft: '1px solid #E0E0E0',
  position: 'relative',
  ':first-child': {
    borderLeft: 'none',
  },
  ':last-child': {
    borderTopRightRadius: '8px',
    borderBottomRightRadius: '8px',
  },
});



export const currencyIcon = style({
  position: 'absolute',
  // top: '4px',
  bottom: '4px',
  right: '4px',
  backgroundColor: '#C8FDBF',
  color: '#1A1A1A',
  fontSize: '10px',
  fontWeight: 'bold',
  height: '17px',
  width: '27px',
  borderRadius: '4px',
  zIndex: 5,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
});

export const currencyIconWithSeats = style({
  position: 'absolute',
  // top: '4px',
  bottom: '4px',
  right: '32px',
  backgroundColor: '#C8FDBF',
  color: '#1A1A1A',
  fontSize: '10px',
  fontWeight: 'bold',
  height: '17px',
  width: '27px',
  borderRadius: '4px',
  zIndex: 5,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
});




export const tooltipContainer = style({
  position: 'relative',
  zIndex: 99999,
});

export const infoIconContainer = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  marginLeft: '4px',
});

export const infoIconTrigger = style({
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  padding: '2px',
  borderRadius: '4px',
  ':hover': {
    backgroundColor: '#f0f0f0',
  },
});

// export const priceWithTooltip = style({
//   display: 'flex',
//   alignItems: 'center',
//   gap: '2px',
//   justifyContent: 'center',
//   position: 'relative',
//   overflow: 'visible',
// });
export const priceWithTooltip = style({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  // justifyContent: 'flex-start',
  // marginLeft:'1rem',
  // width: '100%',
  position: 'relative',
  overflow: 'visible',
  whiteSpace: 'nowrap',
});

export const popupContentRightAligned = style({
  backgroundColor: '#ffffff',
  border: '1px solid #e0e0e0',
  borderRadius: '8px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
  minWidth: '260px',
  maxWidth: '300px',
  maxHeight: '250px',
  animation: 'fadeIn 0.2s ease-out',
  position: 'relative',
  '::before': {
    content: '""',
    position: 'absolute',
    top: '50%',
    left: '-8px',
    transform: 'translateY(-50%)',
    width: 0,
    height: 0,
    borderRight: '8px solid #ffffff',
    borderTop: '8px solid transparent',
    borderBottom: '8px solid transparent',
    zIndex: 1,
  },
  '::after': {
    content: '""',
    position: 'absolute',
    top: '50%',
    left: '-9px',
    transform: 'translateY(-50%)',
    width: 0,
    height: 0,
    borderRight: '9px solid #e0e0e0',
    borderTop: '9px solid transparent',
    borderBottom: '9px solid transparent',
    zIndex: 0,
  },
});

export const popupContentLeftAligned = style({
  backgroundColor: '#ffffff',
  border: '1px solid #e0e0e0',
  borderRadius: '8px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
  minWidth: '260px',
  maxWidth: '300px',
  maxHeight: '250px',
  animation: 'fadeIn 0.2s ease-out',
  position: 'relative',
  '::before': {
    content: '""',
    position: 'absolute',
    top: '50%',
    right: '-8px',
    transform: 'translateY(-50%)',
    width: 0,
    height: 0,
    borderLeft: '8px solid #ffffff',
    borderTop: '8px solid transparent',
    borderBottom: '8px solid transparent',
    zIndex: 1,
  },
  '::after': {
    content: '""',
    position: 'absolute',
    top: '50%',
    right: '-9px',
    transform: 'translateY(-50%)',
    width: 0,
    height: 0,
    borderLeft: '9px solid #e0e0e0',
    borderTop: '9px solid transparent',
    borderBottom: '9px solid transparent',
    zIndex: 0,
  },
});


export const popupHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '12px 16px 2px 10px',
  // borderBottom: '1px solid #e0e0e0',
});

export const popupTitle = style({
  fontSize: '14px',
  fontWeight: 'bold',
  color: '#1a1a1a',
  margin: 0,
  paddingLeft: '6px'
});

export const popupBody = style({
  padding: '12px 20px 16px 16px',
  maxHeight: '200px',
  overflowY: 'auto',
});

export const promoBadge = style({
  background: '#F4ECFA 0% 0% no-repeat padding-box',
  width: '250px',
  border: '1px solid #913FC9',
  borderRadius: '4px',
  opacity: 1,
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '6px 8px',
  marginBottom: '8px',
});

export const promoBadgeText = style({
  fontSize: '12px',
  color: '#913FC9',
});

export const closeButton = style({
  cursor: 'pointer',
  padding: '1px 1px 1px 20px',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'transparent',
  font: 'bold',
  border: 'none',
  ':hover': {
    backgroundColor: 'transparent',
  },
});

export const passengerRow = style({
  display: 'flex',
  alignItems: 'center',
  paddingBottom: '6px',
  gap: '12px',
  ':last-child': {
    borderBottom: 'none',
    paddingBottom: 0,
  },
});

export const passengerInfo = style({
  fontSize: '10px',
  color: '#090D39',
  fontWeight: '500',
  fontFamily: themeVars.font.body,
  width: '80px',
  flexShrink: 0,
  whiteSpace: 'nowrap',
});

export const priceRange = style({
  fontSize: '12px',
  color: '#1A1A1A',
  fontWeight: 'bold',
  fontFamily: themeVars.font.body,
  whiteSpace: 'nowrap',
});

export const originalPrice = style({
  fontSize: themeVars.fontSize.small,
  fontWeight: 'normal',
  color: '#DF3127',
  textDecoration: 'line-through',
  lineHeight: 1.2,
  whiteSpace: 'nowrap',
});

export const percentage = style({
  position: "absolute",
  top: "0",
  left: "0",
  width: "32px",
  height: "32px",
  paddingTop: "2px",
  background: "linear-gradient(135deg, #913FC9 50%, transparent 50%)",
  display: "flex",
  zIndex: 2,
  opacity: 1,
});
