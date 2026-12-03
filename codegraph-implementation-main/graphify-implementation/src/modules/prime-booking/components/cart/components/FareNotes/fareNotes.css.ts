import { style, globalStyle } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const overlay = style({
  position: 'fixed',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 500,
});

export const modalContainer = style({
  display: 'flex',
  flexDirection: 'column',
  margin: '1rem',
  width: '90%',
  maxWidth: '560px',
  height: '70vh',
  // backgroundColor: themeVars.color.background,
  borderRadius: themeVars.border.radius,
  overflow: 'hidden',
});

export const headerTab = style({
  display: 'flex',
  flex: 'none',
  justifyContent: 'space-between',
  alignItems: 'center',
  font: themeVars.font.heading,
  fontSize: '16px',
  fontWeight: 'bold',
  padding: '8px',
});

export const flightInfoBanner = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '8px',
  background: '#EBF3FF 0% 0% no-repeat padding-box',
  borderLeft: `6px solid ${themeVars.color.primary1}`,
  borderRadius: '4px',
  opacity: 1,
  padding: '8px 12px',
  marginBottom: '8px',
  flexShrink: 0,
  // whiteSpace: 'nowrap',
  // overflow: 'hidden',
});

export const flightInfoText = style({
  font: 'normal normal medium 10px/13px Roboto',
  letterSpacing: '0px',
  color: '#1A1A1A',
  textAlign: 'left',
  opacity: 1,
  // overflow: 'hidden',
  // textOverflow: 'ellipsis',
  // whiteSpace: 'nowrap',
});

export const passengerTabsWrapper = style({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  paddingBottom: '8px',
  flexShrink: 0,
  overflow: 'hidden',
});

export const passengerTabs = style({
  display: 'flex',
  flexWrap: 'nowrap',
  gap: '8px',
  overflow: 'hidden',
  flex: 1,
});

export const tabButton = style({
  minWidth: '80px',
  padding: `4px 12px`,
  maxWidth: '120px',
  border: `2px solid ${themeVars.border.color}`,
  borderRadius: themeVars.border.radius,
  backgroundColor: 'white',
  color: themeVars.color.body,
  fontSize: themeVars.fontSize.medium,
  fontWeight: '500',
  cursor: 'pointer',
  overflow: 'hidden',
  flexShrink: 0,
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
});

export const tabButtonActive = style({
  minWidth: '80px',
  padding: `4px 12px`,
  maxWidth: '120px',
  border: `2px solid #2093da`,
  borderRadius: themeVars.border.radius,
  backgroundColor: 'white',
  color: '#000000',
  fontSize: themeVars.fontSize.medium,
  fontWeight: '500',
  cursor: 'pointer',
  overflow: 'hidden',
  flexShrink: 0,
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
});

export const tabArrowButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  flexShrink: 0,
  borderRadius: themeVars.border.radius,
  height: '2rem',
  padding: '0 2px',
});

export const tabArrowGroup = style({
  display: 'flex',
  alignItems: 'center',
  gap: '2px',
  flexShrink: 0,
  position: 'relative',
});

globalStyle(`${tabArrowGroup}::before`, {
  content: '""',
  position: 'absolute',
  right: '100%',
  top: 0,
  width: '8rem',
  height: '100%',
  pointerEvents: 'none',
  background: 'linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 100%)',
});

export const tabArrowButtonDisabled = style({
  opacity: 0.35,
  cursor: 'default',
  pointerEvents: 'none',
});

export const cardContainer = style({
  display: 'flex',
  flexDirection: 'column',
  height: 'calc(70vh - 60px)',
  overflow: 'hidden',
});

export const scrollableContent = style({
  flex: 1,
  overflowY: 'auto',
  overflowX: 'hidden',
  scrollbarWidth: 'thin',
  padding: '0 8px',
});

export const scrollableContentLoading = style({
  flex: 1,
  overflowY: 'hidden',
  overflowX: 'hidden',
});

export const loadingWrapper = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
});

export const boundTabs = style({
  display: 'flex',
  gap: '0',
  borderBottom: '2px solid #e5e7eb',
  marginBottom: '8px',
  flexShrink: 0,
});

export const boundTab = style({
  padding: '6px 12px',
  background: 'none',
  border: 'none',
  borderBottom: '2px solid transparent',
  marginBottom: '-2px',
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: '500',
  color: '#6b7280',
  whiteSpace: 'nowrap',
});

export const boundTabActive = style({
  padding: '6px 12px',
  background: 'none',
  border: 'none',
  borderBottom: '2px solid #2093da',
  marginBottom: '-2px',
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: '700',
  color: '#000000',
  whiteSpace: 'nowrap',
});

export const accordionRow = style({
  borderBottom: '1px solid #e5e7eb',
});

export const accordionHeader = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  width: '100%',
  padding: '10px 0',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: '500',
  color: '#1A1A1A',
  textAlign: 'left',
});

export const accordionContent = style({
  padding: '4px 0 10px 32px',
  fontSize: '12px',
  color: '#090909',
});
