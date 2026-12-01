import { style, globalStyle } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const cardHeading = style({
  fontSize: '14px',
  fontWeight: '700',
});

// Base tooltip style for reuse
const tooltipBase = style({
  position: 'absolute',
  bottom: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  marginBottom: '0.5rem',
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

export const cardWrapper = style({});
export const editDisabledCard = style({});
export const deleteDisabledCard = style({});

globalStyle(`${editDisabledCard} button[data-testid="cart_guests_edit"]`, {
  opacity: 0.5,
  pointerEvents: 'auto',
  cursor: 'not-allowed',
});

globalStyle(`${deleteDisabledCard} button[data-testid="cart_guests_delete"]`, {
  opacity: 0.5,
  pointerEvents: 'auto',
  cursor: 'not-allowed',
});

globalStyle(`${cardWrapper} [class*="collapsableHeaderContent"]`, {
  color: '#000532',
});

globalStyle(`${cardWrapper} button[data-testid="cart_guests_edit"]:not(:disabled):hover svg`, {
  fill: '#1A6CF6'
});

globalStyle(`${cardWrapper} button[data-testid="cart_guests_delete"]:not(:disabled):hover svg`, {
  fill: '#ef4444'
});

// Edit button tooltip
globalStyle(`${cardWrapper} button[data-testid="cart_guests_edit"]:not(:disabled)`, {
  position: 'relative'
});

globalStyle(`${cardWrapper} button[data-testid="cart_guests_edit"]:not(:disabled)::before`, {
  content: '"Edit"',
  position: 'absolute',
  bottom: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  marginBottom: '0.5rem',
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

globalStyle(`${cardWrapper} button[data-testid="cart_guests_edit"]:not(:disabled):hover::before`, {
  opacity: '1'
});

// Delete button tooltip
globalStyle(`${cardWrapper} button[data-testid="cart_guests_delete"]:not(:disabled)`, {
  position: 'relative'
});

globalStyle(`${cardWrapper} button[data-testid="cart_guests_delete"]:not(:disabled)::before`, {
  content: '"Delete"',
  position: 'absolute',
  bottom: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  marginBottom: '0.5rem',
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

globalStyle(`${cardWrapper} button[data-testid="cart_guests_delete"]:not(:disabled):hover::before`, {
  opacity: '1'
});

export const emptyMessage = style({
  borderRadius: '0.5rem',
  padding: '0.75rem',
  textAlign: 'center'
});

export const emptyText = style({
  fontSize: themeVars.fontSize.large,
  color: '#4b5563'
});

export const guestDetailsContainer = style({
  borderRadius: '0.5rem'
});

export const header = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%'
})

export const heading = style({
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between'
})

export const headerText = style({
  fontSize: themeVars.fontSize.small,
  color: '#6b7280',
  fontWeight: 'normal',
  lineHeight: '1.2'
})

export const headerCount = style({
  alignItems: 'flex-end',
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'normal'
})

export const passengerContent = style({
  padding: '0.5rem'
});

export const sectionTitle = style({
  fontSize: themeVars.fontSize.small,
  color: '#111827',
  marginBottom: '0.25rem'
});

export const passengerGroup = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem'
});

export const passengerList = style({
  display: 'flex',
  flexDirection: 'column',
});

export const passengerRow = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between'
});

export const passengerInfo = style({
  flex: '1'
});

export const passengerHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  // gap: '0.5rem',
  marginBottom: '0.25rem'
});

export const passengerName = style({
  fontSize: themeVars.fontSize.medium,
  color: '#111827'
});

export const primaryIndicator = style({
  position: 'relative'
});

export const starIcon = style({
  width: '1rem',
  height: '1rem',
  color: '#8b5cf6',
  fill: 'currentColor'
});

export const tooltip = style([tooltipBase, {}]);

globalStyle(`${primaryIndicator}:hover ${tooltip}`, {
  opacity: '1'
});

export const contactInfo = style({
  fontSize: themeVars.fontSize.medium,
  color: '#6b7280'
});

export const detailValue = style({
  fontSize: themeVars.fontSize.small,
  color: '#1A1A1A',
  fontWeight: 'normal',
  lineHeight: '1.2',
  marginTop: '0.25rem'
});
