import { style } from '@vanilla-extract/css';

export const viewTotal = style({
  position: 'absolute',
  bottom: '0',
  left: '0',
  right: '0',
  display: 'flex',
  flexDirection: 'row',
  width: '100%',
  alignItems: 'center',
  justifyContent: 'space-between',
  backgroundColor: '#ffffff',
  boxShadow: '0 -2px 4px rgba(0, 0, 0, 0.1)',
  padding: '10px 5px',
  zIndex: 10,
});

export const totalrow = style({
  flex: '1',
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  fontWeight: '500',
  fontSize: '14px',
  paddingLeft: '10px',  
});

export const skipbutton = style({
  flex: '1',
});



export const applybutton = style({
  flex: '1',
  display: 'flex',
  justifyContent: 'flex-end',
});