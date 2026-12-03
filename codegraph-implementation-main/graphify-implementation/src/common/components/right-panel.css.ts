import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const container = style({
  display: 'none',
  width: '20.46vw',
  backgroundColor: themeVars.color.background,
  flexDirection: 'column',
  marginTop: '3px',
  boxShadow: '0px 31px 24px #0101011F',
  position: 'relative',
  zIndex: 200,
  overflow: 'visible',
  '@media': {
    '(min-width: 1024px)': {
      display: 'flex',
    },
  },
});

export const arrow = style({
  position: 'absolute',
  top: -3,
  right: 9,
  width: 0,
  height: 0,
  borderLeft: '11px solid transparent',
  borderRight: '11px solid transparent',
  borderBottom: '8px solid #F2F2F2',
  zIndex: 40,
});   