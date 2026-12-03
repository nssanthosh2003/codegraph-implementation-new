import { style} from '@vanilla-extract/css';
import { themeVars } from "@nevioservicecenter/design-system/theme";

export const legend = style({
  position: 'sticky',
  bottom: '0',
  display: 'flex',
  flexWrap: 'nowrap',
  width:'100%',
  gap: '12px',
  padding:'20px 10px',
  paddingLeft: '12px',
  zIndex: 10,
  overflowX: 'auto',
  scrollbarWidth: 'none',
});

export const legendItem = style({
  display: 'flex',
  alignItems: 'center',
  gap: '2px',
  fontSize: '12px',
  flexShrink: 0,
  color: themeVars.color.body,
});

export const legendname = style({
  maxWidth: '80px',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  marginLeft: '4px'
});