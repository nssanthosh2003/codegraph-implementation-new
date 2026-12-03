import { style} from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const boundsContainer = style({
  borderBottom: '1px solid #cccccc',
  borderTop: '1px solid #cccccc',
});


export const boundsTabsWrapper = style({
  display: 'flex',
  gap: '8px',
  position: 'relative',
  width:'100%',
  justifyContent: 'flex-start',
  alignItems: 'center',
});

export const boundTabContainer = style({
  position: 'relative',
});

export const boundButtonActive = style({
  padding: '5px 10px',
  margin:'5px',
  background: themeVars.color.primary1,
  borderRadius:'5px',
  border: 'none',
  fontSize: '12px',
  color: 'white',
  cursor: 'pointer',
});



export const boundButton = style({
  margin:'5px',
  padding: '5px 8px',
  border: 'none',
  fontSize: '12px',
  fontWeight: '500',
  color: themeVars.color.body,
  cursor: 'pointer',
  transition: 'color 0.2s',
  ':hover': {
    color: '#374151',
  },
});



export const checkedIcon=style({
  display:'inline-block',
  alignItems:'center',
  flexDirection:'column',
  justifyContent:'center',
  marginLeft:'6px',
  paddingBottom:'2px',
});

export const boundSeparator = style({
  color: '#cccccc',
  border:"1px solid #CCCCCC",
  top:'0',
  bottom:'0',
  height:'22px',
});