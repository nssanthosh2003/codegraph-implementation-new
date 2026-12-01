import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const segmentHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: themeVars.spacing.medium,
  marginBottom: themeVars.spacing.small,
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  backgroundColor: themeVars.color.primary3,
  borderRadius: '4px'
});

export const segmentRouteContainer = style({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: themeVars.spacing.small,
  flexWrap: 'wrap'
});

export const segmentRouteCodes = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 700,
  color: themeVars.color.secondary
});

export const segmentTimes = style({
  fontWeight: 400,
  fontSize: '12px',
  color: themeVars.color.secondary
});

export const segmentFlightNumber = style({
  fontWeight: 400,
  fontSize: '12px',
  color: themeVars.color.secondary
});

export const segmentSeparator = style({
  fontWeight: 400,
  fontSize: '12px',
  color: themeVars.color.secondary
});

export const segmentFareContainer = style({
  display: 'flex',
  alignItems: 'center'
});

export const servicesCountBadge = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
  backgroundColor: 'white',
  borderRadius: '5px',
  fontSize: themeVars.fontSize.small,
  fontWeight: 600,
  color: 'black'
});

export const stopOverNumber = style({
  fontSize: '0.65em',
  marginLeft: '2px',
  color: '#DC2626'
})