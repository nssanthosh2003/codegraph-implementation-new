import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const popupOverlay = style({
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
});

export const popupContainer = style({
  backgroundColor: themeVars.color.primary3,
  borderRadius: themeVars.border.radius,
  padding: themeVars.spacing.xlarge,
  maxWidth: '80%',
  maxHeight: '80%',
  overflow: 'auto',
  boxShadow: themeVars.boxShadow,
  position: 'relative',
});

export const popupHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: themeVars.spacing.large,
  borderBottom: `1px solid ${themeVars.border.color}`,
  paddingBottom: themeVars.spacing.medium,
});

export const popupTitle = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: 'bold',
  color: themeVars.color.body,
});

export const closeButton = style({
  backgroundColor: 'transparent',
  border: 'none',
  fontSize: '24px',
  cursor: 'pointer',
  color: themeVars.color.mutedText,
  padding: themeVars.spacing.small,
  borderRadius: themeVars.border.radius,
  
  ':hover': {
    backgroundColor: themeVars.color.secondary,
    color: themeVars.color.body,
  },
});

export const popupContent = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.large,
});

export const popupSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.medium,
});

export const sectionTitle = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: 'bold',
  color: themeVars.color.body,
  borderLeft: `4px solid ${themeVars.color.primary1}`,
  paddingLeft: themeVars.spacing.medium,
});

export const detailGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: themeVars.spacing.medium,
});

export const detailItem = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.small,
  padding: themeVars.spacing.medium,
  backgroundColor: themeVars.color.secondary,
  borderRadius: themeVars.border.radius,
});

export const detailLabel = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.mutedText,
  fontWeight: 'bold',
});

export const detailValue = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.body,
});