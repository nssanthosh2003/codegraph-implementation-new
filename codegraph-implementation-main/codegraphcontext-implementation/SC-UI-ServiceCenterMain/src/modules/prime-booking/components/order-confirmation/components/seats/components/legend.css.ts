import { style} from '@vanilla-extract/css';


export const legend = style({
  position: 'sticky',
  bottom: '0',
  display: 'flex',
  width:'100%',
  gap: '20px',
  padding:'12px 16px',
  zIndex: 10,
});

export const legendItem = style({
  display: 'flex',
  alignItems: 'center',
  gap: '2px',
  fontSize: '10px',
  color: '#6b7280',
  fontWeight: '400',
});

export const legendname = style({
  maxWidth: '80px',
  overflow: 'hidden',
  fontWeight:'700',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});