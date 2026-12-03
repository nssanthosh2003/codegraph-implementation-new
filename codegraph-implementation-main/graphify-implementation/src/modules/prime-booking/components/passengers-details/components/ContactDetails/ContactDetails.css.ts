import { style } from '@vanilla-extract/css';

export const contactInfoContainer = style({
  display: 'flex',
  flexDirection: 'column',
});

export const contactInfoTitle = style({
  fontSize: '13px',
  fontWeight: 'bold',
  lineHeight:'18px',
  color: '#1A1A1A',
  marginBottom: '1rem',
  paddingTop: '24px'
});

export const contactItemContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.25rem',
  marginBottom: '0.25rem',
  marginTop: '0.4rem',
});

export const contactGrid = style({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: '0.75rem',
  '@media': {
    'screen and (min-width: 768px)': {
      gridTemplateColumns: 'repeat(5, 1fr)',
    },
  },
});



// export const gridSpace = style({
//     marginRight: "32px"
// });

// export const addcontactContainer = style({
//     display: "flex",
//     flexDirection: "row",
//     alignItems: "start",
//     position: "relative",
//     paddingRight: "32px",
// });

export const removeButtonContainer = style({
display: 'flex', alignItems: 'flex-end', height: '100%', paddingBottom: '39px'
});

export const removeButton = style({
    marginTop:'1.3rem',
  padding: '0.5rem',
  color: '#dc2626',
  position: 'relative',
  borderRadius: '0.375rem',
  transition: 'color 0.2s, background-color 0.2s',
  ':hover': {
    color: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  paddingLeft: '0px'
});

export const removeButtonTooltip = style({
  visibility: 'hidden',
  opacity: 0,
  position: 'absolute',
  top: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  backgroundColor: '#333',
  color: '#fff',
  fontSize: '12px',
  padding: '4px 8px',
  borderRadius: '4px',
  whiteSpace: 'nowrap',
  transition: 'opacity 0.2s',
  zIndex: 10,
  selectors: {
    [`${removeButton}:hover &`]: {
      visibility: 'visible',
      opacity: 1,
    },
  },
});

// export const deleteButton = style({
//     position: 'absolute',
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     top: '22px',
//     right: '0',
//     padding: '0.25rem',
//     color: '#dc2626',
//     height: '2.125rem',
//     width: '2rem'
// });

// export const fieldWithDeleteContainer = style({
//   position: 'relative',
// });

// export const fieldWithDeleteInput = style({
//   width: '100%',
// });

// export const fieldFullWidth = style({
//   width: '100%',
// });

// export const inlineDeleteButton = style({
//   position: 'absolute',
//   top: '70%',
//   right: '-30px',
//   transform: 'translateY(-50%)',
//   display: 'flex',
//   alignItems: 'center',
//   justifyContent: 'center',
//   padding: '0.25rem',
//   color: '#dc2626',
//   backgroundColor: 'transparent',
//   border: 'none',
//   borderRadius: '0.375rem',
//   cursor: 'pointer',
//   transition: 'all 0.2s ease',
//   minWidth: '32px',
//   width: '32px',
//   height: '32px',
//   zIndex: 10,
//   ':hover': {
//     backgroundColor: '#fef2f2',
//     color: '#dc2626',
//   },
// });

export const addButton = style({
  width: 'fit-content',
  marginLeft: '0.5rem',
  minWidth: 'auto',
  alignSelf: 'flex-start',
});

export const disabledWrapper = style({
  opacity: 0.5,
  pointerEvents: 'none',
});

export const gridCol1 = style({
  '@media': {
    'screen and (min-width: 768px)': {
      gridColumn: 'span 1',
    },
  },
});

export const gridCol2 = style({
  '@media': {
    'screen and (min-width: 768px)': {
      gridColumn: 'span 2',
    },
  },
});

// export const gridColMd1 = style({
//   '@media': {
//     'screen and (min-width: 768px)': {
//       gridColumn: 'span 1',
//     },
//   },
// });