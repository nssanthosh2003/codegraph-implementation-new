import { style, globalStyle } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';
import { recipe } from '@vanilla-extract/recipes';

export const cardWrapper = style({});
export const editDisabledCard = style({});
export const deleteDisabledCard = style({});

globalStyle(`${editDisabledCard} button[data-testid$="_edit"]`, {
  opacity: 0.5,
  pointerEvents: 'auto',
  cursor: 'not-allowed',
});

globalStyle(`${deleteDisabledCard} button[data-testid$="_delete"]`, {
  opacity: 0.5,
  pointerEvents: 'auto',
  cursor: 'not-allowed',
});

export const cardHeading = style({
  fontSize: '14px',
  fontWeight: '700',
});

globalStyle(`${cardWrapper} [class*="collapsableHeaderContent"]`, {
  color: '#000532',
});

globalStyle(`${cardWrapper} button[data-testid$="_edit"]:not(:disabled):hover svg`, {
  fill: '#1A6CF6'
});

globalStyle(`${cardWrapper} button[data-testid$="_delete"]:not(:disabled):hover svg`, {
  fill: '#ef4444'
});

// Edit button tooltip
globalStyle(`${cardWrapper} button[data-testid$="_edit"]:not(:disabled)`, {
  position: 'relative'
});

globalStyle(`${cardWrapper} button[data-testid$="_edit"]:not(:disabled)::before`, {
  content: '"Edit"',
  position: 'absolute',
  top: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  marginTop: '0.25rem',
  paddingLeft: '0.5rem',
  paddingRight: '0.5rem',
  paddingTop: '0.25rem',
  paddingBottom: '0.25rem',
  backgroundColor: '#1f2937',
  color: themeVars.color.primary3,
  fontSize: themeVars.fontSize.medium,
  borderRadius: '0.25rem',
  opacity: '0',
  transition: 'opacity 0.2s',
  whiteSpace: 'nowrap',
  zIndex: '10',
  pointerEvents: 'none'
});

globalStyle(`${cardWrapper} button[data-testid$="_edit"]:not(:disabled):hover::before`, {
  opacity: '1'
});

// Delete button tooltip
globalStyle(`${cardWrapper} button[data-testid$="_delete"]:not(:disabled)`, {
  position: 'relative'
});

globalStyle(`${cardWrapper} button[data-testid$="_delete"]:not(:disabled)::before`, {
  content: '"Delete"',
  position: 'absolute',
  top: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  marginTop: '0.25rem',
  paddingLeft: '0.5rem',
  paddingRight: '0.5rem',
  paddingTop: '0.25rem',
  paddingBottom: '0.25rem',
  backgroundColor: '#1f2937',
  color: themeVars.color.primary3,
  fontSize: themeVars.fontSize.medium,
  borderRadius: '0.25rem',
  opacity: '0',
  transition: 'opacity 0.2s',
  whiteSpace: 'nowrap',
  zIndex: '10',
  pointerEvents: 'none'
});

globalStyle(`${cardWrapper} button[data-testid$="_delete"]:not(:disabled):hover::before`, {
  opacity: '1'
});

export const flightTimeContainer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: '0.75rem',
  marginTop: '0.75rem',
  padding: '0 8px'
});

export const departureContainer = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  minWidth: '60px'
});

export const header = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%'
})

export const locationPrice = style({
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
})

export const headerText = style({
  fontSize: '10px',
  color: '#6b7280',
  fontWeight: 'normal',
  lineHeight: '1.2'
})

export const fare = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'end'
})

export const headerPrice = style({
  fontSize: '12px',
  fontWeight: 'normal',
})

export const fareUpdate = style({
  display: 'flex',
  alignItems: 'center',
  color: '#E6A23C',
  fontSize: '10px',
  fontWeight: 'normal',
  gap: '2px'
})

export const toasterContainer = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.1rem',
  padding: '0.2rem',
  borderRadius: themeVars.border.radius,
  fontWeight: '400',
  fontSize: '10px',
  minHeight: '1.05rem',
  maxWidth: '520px',
  border: 'none',
  zIndex: 9999,
  backgroundColor: '#fefbf1',
  color: '#1A1A1A',
  borderLeft: '4px solid #f59e0b',
  margin: '0 7px'
})

export const toasterIcon = style({
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
});

export const toasterContent = style({
  flex: '1',
  lineHeight: '1.5',
});

export const infoIcon = style({
  color: themeVars.color.secondary,
  cursor: 'pointer',
  position: 'relative',
  display: 'inline-flex',
  selectors: {
    '&[data-tooltip]:hover::before': {
      content: 'attr(data-tooltip)',
      position: 'absolute',
      top: 'calc(100% + 5px)',
      right: '0',
      backgroundColor: '#1a1a2e',
      color: '#fff',
      padding: '8px 12px',
      borderRadius: '4px',
      whiteSpace: 'normal',
      width: '230px',
      fontSize: '12px',
      zIndex: 1000,
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
      textAlign: 'left',
      lineHeight: '1.4',
    },
    '&[data-tooltip]:hover::after': {
      content: '""',
      position: 'absolute',
      top: 'calc(100% + 4px)',
      right: '8px',
      border: '6px solid transparent',
      borderBottomColor: '#1a1a2e',
      zIndex: 1000,
    },
  },
})

export const headerOperatedBy = style({
  fontSize: '10px',
  color: '#1A1A1A',
  fontWeight: 'normal',
  lineHeight: '1.2',
  marginTop: '0.25rem'
})

export const departureContainerNextDay = style([
  departureContainer,
  {
    paddingTop: '15px'
  }
]);

export const timeText = style({
  fontWeight: '500',
  fontSize: '12px',
  color: '#1A1A1A',
  lineHeight: '1.2'
});

export const dateText = style({
  fontSize: '10px',
  color: '#1A1A1A',
  fontWeight: 'normal'
});

export const locationCode = style({
  fontWeight: 'normal',
  fontSize: '10px',
  color: '#1A1A1A80',
  lineHeight: '1.2',
  marginTop: '0.25rem'
});

export const connectionContainer = recipe({
  base: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: '1',
    position: 'relative'
  },
  variants: {
    position: {
      isNextDay: {
        marginTop: '14px'
      }
    }
  }
});

export const arrowLine = style({
  width: '100%',
  height: '1px',
  backgroundColor: '#D1D5DB',
  position: 'relative',
  maxWidth: '80px'
});

export const arrowHead = style({
  position: 'absolute',
  left: '50%',
  top: '50%',
  transform: 'rotate(45deg) translateX(-4px)',
  width: '6px',
  height: '6px',
  borderTop: '1.5px solid #707070',
  borderRight: '1.5px solid #707070'
});

export const arrivalContainer = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  minWidth: '60px'
});

export const nextDayIndicator = style({
  fontSize: '10px',
  color: '#ef4444',
  verticalAlign: 'super'
});

export const description = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  backgroundColor: themeVars.color.primary3,
  width: '100%',
  border: 'none',
  cursor: 'pointer',
  padding: '4px 0.5rem',
  borderRadius: '4px',
  fontSize: '12px'
});

export const flightDetailsContainer = style({
  display: 'grid',
  gridTemplateColumns: '60% 40%',
  gap: '0.75rem',
  marginBottom: '0.75rem',
  padding: '0 8px'
});

export const detailItem = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.3125rem'
});

export const detailLabel = style({
  fontSize: '10px',
  color: '#6b7280',
  fontWeight: '400',
  lineHeight: '1.2'
});

export const detailValue = style({
  fontSize: '10px',
  color: '#000000',
  fontWeight: '500',
  lineHeight: '1.2'
});

export const durationValue = style({
  display: 'flex',
  flexDirection: 'row',
  gap: '0.125rem'
});

export const durationTime = style({
  fontSize: '10px',
  color: '#000000',
  fontWeight: '500',
  lineHeight: '1.2'
});

export const durationVia = style({
  fontSize: '10px',
  color: '#1A1A1A80',
  fontWeight: '400',
  lineHeight: '1.2'
});

export const fareNotesLink = style({
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '2px 0.5rem',
  fontSize: '11px',
  color: '#1A6CF6',
  textDecoration: 'underline',
  fontWeight: '500',
});

export const originalPrice = style({
  fontSize: '8px',
  color: '#DF3127',
  textDecoration: 'line-through',
  fontWeight: 'normal',
});

export const skuDetails = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  flex: 1,
  minWidth: 0,
  position: 'relative',
  selectors: {
    '&[data-sku]:hover::before': {
      content: 'attr(data-sku)',
      position: 'absolute',
      bottom: 'calc(100% + 8px)',
      backgroundColor: '#1A1A1A',
      color: '#FFFFFF',
      padding: '8px 12px',
      borderRadius: '6px',
      fontSize: '12px',
      whiteSpace: 'nowrap',
      zIndex: 9999,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
      pointerEvents: 'none',
    },
  },
});

export const skuName = style({
  display: 'flex',
  alignItems: 'center',
  minWidth: 0,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  fontWeight: '500',
});

export const skuFirstWord = style({
  flexShrink: 0,
  marginRight: '0.25rem',
});

export const skuSecondGroup = style({
  display: 'flex',
  flexShrink: 0,
});

export const skuSecondWord = style({
  display: 'block',
  whiteSpace: 'nowrap',
});

export const skuEllipsis = style({
  flexShrink: 0,
});

export const skuRemainingWords = style({
  display: 'none',
});

export const bookingClass = style({
  flexShrink: 0,
  marginLeft: '2px',
  whiteSpace: 'nowrap',
  fontWeight: '500',
});