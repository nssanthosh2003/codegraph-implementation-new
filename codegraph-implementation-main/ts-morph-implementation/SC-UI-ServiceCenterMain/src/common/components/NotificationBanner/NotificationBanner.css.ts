import { style } from '@vanilla-extract/css';
import { themeVars } from "@nevioservicecenter/design-system/theme";

export const banner = style({
  padding: '0.5rem 0.75rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  fontSize: themeVars.fontSize.medium,
  borderBottomWidth: '0.18rem',
  borderBottomColor: '#FF8838',
  backgroundColor: '#FEF0E7',
  color: themeVars.color.body,
  height: '2rem',
});

export const contentContainer = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.25rem',
});

export const alertIcon = style({
  height: '1.5rem',
  width: '1.5rem',
  flexShrink: 0,
});

export const messageText = style({
  overflow: 'hidden',
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
});

export const readMoreLink = style({
  fontWeight:'bold',
  textDecoration: 'underline',
  ':hover': {
    textDecoration: 'none',
  },
});

export const closeButton = style({
  flexShrink: 0,
  marginLeft: '0.5rem',
  color: '#1A1A1A',
  ':hover': {
    opacity: 0.75,
  },
});