import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const farecardContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.small,
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  overflow: 'visible',
});

export const farecardHeader = style({
  display: 'flex',
  flexDirection: 'column',
  position: 'relative',
});

export const farecardheadercontainer = style({
  padding: '14px 0 0 12px',
  background: 'linear-gradient(to bottom, #F2F2F2 0%, #FFFFFF 100%)',
})

export const buttonContainer = style({
  display: 'flex',
  gap: themeVars.spacing.large, 
  alignItems: 'center',
});

export const dividerLine = style({
  width: '100%',
  height: '1px',
  backgroundColor: '#E0E0E0',
  position: 'relative',
  marginTop: '4px',
});

export const thickerLine = style({
  height: '2px',
  // backgroundColor will be set dynamically via inline style
  position: 'absolute',
  top: '0px', // Position exactly on top of the divider line
  transition: 'all 0.3s ease',
  zIndex: 2,
  borderRadius: '1px',
  minWidth: '60px',
});

export const normalButton = style({
  background: 'none',
  border: 'none',
  fontSize: themeVars.fontSize.medium,
  color: "#000532",
  cursor: 'pointer',
  padding: `${themeVars.spacing.small} 0`,
  fontWeight: 'normal',
  transition: 'font-weight 0.2s ease',
});

export const selectedButton = style({
  background: 'none',
  border: 'none',
  fontSize: themeVars.fontSize.medium,
  color: "#000532", 
  cursor: 'pointer',
  padding: `${themeVars.spacing.small} 0`,
  fontWeight: 'bold',
  transition: 'font-weight 0.2s ease',
});

export const closeButton = style({
  background: 'none',
  border: 'none',
  fontSize: themeVars.fontSize.large,
  cursor: 'pointer',
  color: themeVars.color.mutedText,
  padding: themeVars.spacing.small,
  borderRadius: '50%',
  width: '32px',
  height: '32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'color 0.2s ease',
  position: 'absolute',
  top: themeVars.spacing.medium,
  right: themeVars.spacing.medium,
  
  ':hover': {
    color: themeVars.color.body,
  },
});

export const farecardContentWrapper = style({
  position: 'relative',
  width: '100%',
  paddingLeft: '0px',
  display: 'flex',
  alignItems: 'center',
});

export const farecardContent = style({
  display: 'flex',
  flexDirection: 'row',
  paddingLeft: '0',
  paddingRight: '20px',
  overflowX: 'auto',
  overflowY: 'clip',
  padding: `0 0 ${themeVars.spacing.small} 0`,
  scrollbarWidth: 'thin',
  marginLeft: '0',
  position: 'relative',
  zIndex: 99,
  gap: '4px',
  
  '::-webkit-scrollbar': {
    height: '8px',
  },
  '::-webkit-scrollbar-track': {
    background: '#f1f1f1',
  },
  '::-webkit-scrollbar-thumb': {
    background: '#888',
    borderRadius: '4px',
  },
  '::-webkit-scrollbar-thumb:hover': {
    background: '#555',
  },
});

export const backIconContainer = style({
  flexShrink: 0,
  cursor: 'pointer',
  zIndex: 1000,
  backgroundColor: '#FFFFFF',
  borderRadius: '50%',
  padding: '4px',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '32px',
  height: '32px',
  marginRight: '4px',
  
  ':hover': {
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
  },
});

export const cardRow = style({
  display: 'flex',
  justifyContent: 'flex-start',
  flex: '0 0 auto',
 padding: '10px 8px 10px 0px',
  minWidth: '300px',
  marginTop: '4px',
  overflow: 'visible',
});

export const cardHeaderContainer = style({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: '4px',
  padding: '0 4px 0 0',
  width: '100%',
  minHeight: '40px',
  position: 'relative',
  zIndex: 1,
  overflow: 'visible',
});

export const skuNameSection = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '2px',
  flex: 1,
  minHeight: '20px',
  justifyContent: 'flex-start',
  overflow: 'visible',
});

export const skuName = style({
  fontSize: themeVars.fontSize.medium,
  textDecoration: 'underline',
  cursor: 'pointer',
  fontWeight: 'bold',
  color: themeVars.color.body,
  lineHeight: 1.2,
  position: 'relative',
  selectors: {
    '&[data-sku]:hover::before': {
      content: 'attr(data-sku)',
      position: 'absolute',
      top: 'calc(100% + 8px)',
      left: '0',
      backgroundColor: '#1A1A1A',
      color: '#FFFFFF',
      padding: '8px 12px',
      borderRadius: '6px',
      fontSize: themeVars.fontSize.small,
      fontWeight: 'normal',
      whiteSpace: 'nowrap',
      zIndex: 9999,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
      pointerEvents: 'none',
    },
  },
});

export const skuNameWithTooltip = style({
  position: 'relative',
  display: 'inline-block',
});

export const priceSection = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end', 
  justifyContent: 'flex-start', 
  gap: '1px',
  minHeight: '20px',
  marginTop: '-2px',
});

export const originalPrice = style({
  fontSize: themeVars.fontSize.small,
  color: '#DF3127',
  textDecoration: 'line-through',
  fontWeight: 'normal',
});

export const totalPrice = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  color: themeVars.color.body,
});

export const seatCountDisplay = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
  backgroundColor: '#FED8C3',
  height: '17px',
  width: '27px',
  borderRadius: '4px',
  fontSize: '10px',
});

export const seatNumber = style({
  fontSize: '10px',
  fontWeight: 'bold',
  color: themeVars.color.body,
  lineHeight: 1,
});

export const cardContent = style({
  padding: 0,
  textAlign: 'center',
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.body,
  overflow: 'hidden',
  width: '100%',
});

export const cardFooter = style({
  display: 'flex',
  justifyContent: 'center',
  paddingLeft:'2px'
});

export const farecardSection = style({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.small,
});

export const farecardActions = style({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: themeVars.spacing.small,
  marginTop: themeVars.spacing.medium,
});

export const selectButton = style({
  padding: `${themeVars.spacing.small} ${themeVars.spacing.large}`,
  backgroundColor: themeVars.color.primary1,
  color: themeVars.color.teritary,
  border: 'none',
  borderRadius: themeVars.border.radius,
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  
  ':hover': {
    backgroundColor: themeVars.color.primary2,
    transform: 'translateY(-1px)',
  },
});

export const detailsButton = style({
  padding: `${themeVars.spacing.small} ${themeVars.spacing.large}`,
  backgroundColor: 'transparent',
  color: themeVars.color.primary1,
  border: `1px solid ${themeVars.color.primary1}`,
  borderRadius: themeVars.border.radius,
  fontSize: themeVars.fontSize.medium,
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  
  ':hover': {
    backgroundColor: themeVars.color.primary1,
    color: themeVars.color.teritary,
  },
});

// SKU Details Popup Styles
export const popupContent = style({
  fontSize: themeVars.fontSize.medium,
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.medium,
});

export const popupCardContent = style({
  padding: `${themeVars.spacing.small} ${themeVars.spacing.small} ${themeVars.spacing.small} 32px`,
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

export const popupText = style({
  margin: `${themeVars.spacing.small} 0`,
  color: themeVars.color.mutedText,
});

export const emptyState = style({
  textAlign: 'center',
  padding: `${themeVars.spacing.large} ${themeVars.spacing.large}`,
  color: themeVars.color.mutedText,
  fontSize: themeVars.fontSize.large,
  width: '100%',
});

// Benefit and Terms Item Styles
// Services section - horizontal layout with dots
export const benefitItem = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '4px',
  width: '100%',
  selectors: {
    '&:not(:last-child)': {
      marginBottom: '10px',
    },
  },
});

export const benefitLabelWithDot = style({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  flexShrink: 0,
  paddingTop: '1px',
});

export const benefitLabel = style({
  color: '#666666',
  fontSize: themeVars.fontSize.small,
  fontWeight: 400,
  whiteSpace: 'nowrap',
  flexShrink: 0,
});

export const benefitValue = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.body,
  textAlign: 'left',
  display: 'flex',
  alignItems: 'flex-start',
  gap: '2px',
  flex: '1 1 auto',
  minWidth: 0,
  wordWrap: 'break-word',
  overflowWrap: 'break-word',
});

export const statusDotFlag = style({
  width: '6px',
  height: '6px',
  borderRadius: '50%',
  flexShrink: 0,
  backgroundColor: 'var(--flag-color, #9E9E9E)',
  marginTop: '2px',
});

export const benefitValueText = style({
  wordWrap: 'break-word',
  overflowWrap: 'break-word',
  minWidth: 0,
  fontWeight: 700,
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.body,
  textAlign: 'left',
  flex: '1 1 auto',
  paddingTop: '2px',
});

export const groupDivider = style({
  width: '100%',
  height: '1px',
  backgroundColor: '#e5e7eb',
  margin: '6px 0',
});

export const groupHeader = style({
  fontSize: themeVars.fontSize.small,
  fontWeight: 700,
  color: themeVars.color.body,
  marginBottom: '8px',
  marginTop: '4px',
});

export const termItem = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
  width: '100%',
  selectors: {
    '&:not(:last-child)': {
      marginBottom: '4px',
    },
  },
});

export const termLabel = style({
  color: themeVars.color.body,
  fontSize: themeVars.fontSize.small,
  fontWeight: 700,
  textAlign: 'left',
  wordWrap: 'break-word',
});

export const termValue = style({
  fontSize: themeVars.fontSize.small,
  color: '#666666',
  textAlign: 'left',
  wordBreak: 'break-word',
  overflowWrap: 'break-word',
  paddingLeft: '0',
});

export const upgradeCard = style({
  flex: '0 0 auto',
  width: '300px',
  padding: '10px 8px 10px 20px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'center',
  minHeight: '200px',
});

export const upgradeText = style({
  fontSize: '14px',
  fontWeight: 400,
});

export const upgradeCabinName = style({
  fontSize: '12px',
  paddingTop: '14px',
  fontWeight: 'bold',
  color: themeVars.color.body,
});

export const upgradePrice = style({
  fontSize: '12px',
  fontWeight: 'bold',
  color: themeVars.color.body,
  paddingBottom: '10px',
});