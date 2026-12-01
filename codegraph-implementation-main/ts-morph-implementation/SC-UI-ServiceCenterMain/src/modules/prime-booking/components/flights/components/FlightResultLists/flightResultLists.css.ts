import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const flightResultsContainer = style({
  width: '100%',
  padding: themeVars.spacing.small,
  paddingLeft: '12px',
  paddingRight: '12px',
});

export const mainTable = style({
  width: '100%',
  maxWidth: '100%',
  borderCollapse: 'separate',
  borderSpacing: '0 3px',
  tableLayout: 'fixed',
  marginTop: '-12px',
  minWidth: '420px',
});

export const leftHeaderCell = style({
  paddingTop: themeVars.spacing.small,
  paddingBottom: themeVars.spacing.small,
  paddingLeft: '12px',
  paddingRight: themeVars.spacing.medium,
  textAlign: 'left',
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  color: '#000000',
  height: '40px',
  verticalAlign: 'middle',
  backgroundColor: '#E5E5E5',
  borderRight: '1px solid #E0E0E0',
  borderTopLeftRadius: '8px',
  borderBottomLeftRadius: '8px',
});

export const rightHeaderCell = style({
  padding: 0,
  //paddingRight: '1px',
  height: '40px',
  backgroundColor: '#E5E5E5',
  verticalAlign: 'middle',
  overflow: 'hidden',
  borderTopRightRadius: '8px',
  borderBottomRightRadius: '8px',
});

export const rightScrollContainer = style({
  overflowX: 'auto',
  overflowY: 'hidden',
  scrollbarWidth: 'none',
  position: 'relative',
  msOverflowStyle: 'none',
  '::-webkit-scrollbar': {
    display: 'none',
    width: '0',
    height: '0',
  },
});

export const rightScrollContainerWithBar = style({
  overflowX: 'auto',
  overflowY: 'visible',
  scrollbarWidth: 'none',
  position: 'relative',
  msOverflowStyle: 'none',
  '::-webkit-scrollbar': {
    display: 'none',
    width: '0',
    height: '0',
},
  // ORIGINAL SCROLL BAR STYLES (commented out - uncomment to show scroll bars):
  // '::-webkit-scrollbar': {
  //   height: '4px',
  // },
  // '::-webkit-scrollbar-track': {
  //   background: 'transparent',
  // },
  // '::-webkit-scrollbar-thumb': {
  //   background: themeVars.color.mutedText,
  //   borderRadius: '4px',
  // },
  });

export const rightScrollContainerLocked = style({
  overflowX: 'hidden',
  overflowY: 'hidden',
  scrollbarWidth: 'none',
  position: 'relative',
  msOverflowStyle: 'none',
  '::-webkit-scrollbar': {
    display: 'none',
    width: '0',
    height: '0',
  },
});

export const priceHeaderContainer = style({
  display: 'flex',
  flexDirection: 'row',
  width: '100%',
});

export const priceHeaderColumn = style({
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  padding: '0 0 0 26px',
  flex: '1',
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  color: '#000532',
  textAlign: 'left',
  borderLeft: `1px solid #E0E0E0`,
  height: '40px',
  position: 'relative',
  ':first-child': {
    borderLeft: 'none',
  },
  ':last-child': {
    borderTopRightRadius: '8px',
    borderBottomRightRadius: '8px',
  },

});

export const priceHeaderColumnName = style({
  position: 'relative',
  display: 'inline-block',
  cursor: 'default',
});

// export const priceHeaderColumnHighlighted = style({
//   backgroundColor: '#9FC6FF',
//   // borderTop: '3px solid #1976D2',
//   // borderBottom: '3px solid #1976D2',
//   color: '#000532',
//   fontWeight: 'bold',
//   // transform: 'scale(1.02)',
//   zIndex: 1,
//   // boxShadow: '0 2px 8px rgba(25, 118, 210, 0.2)',
// });

export const connectionBoundsRow = style({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  width: '100%',
  gap: '16px',
  paddingTop: '10px',
});

export const connectionBoundsLeft = style({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'flex-start',
  flex: 1,
});

export const connectionBoundsSort = style({
  minWidth: 'fit-content',
});

export const connectionBoundsWrapper = style({
  marginBottom: '16px',
  display: 'flex',
  justifyContent: 'center',
});

export const tableRows = style({
  boxShadow: '0px 1px 16px #0000001F',
  borderRadius: '8px',
})

export const leftBodyCell = style({
  padding: themeVars.spacing.small,
  paddingRight: '4px',
  verticalAlign: 'middle',
  height: '48px',
  overflow: 'visible',
  borderRight: '1px solid #E0E0E0',
  justifyContent: 'center',
  position: 'relative',
  borderTopLeftRadius: '8px',
  borderBottomLeftRadius: '8px',
});

export const rightBodyCell = style({
  padding: 0,
  verticalAlign: 'middle',
  height: '48px',
  overflow: 'hidden',
  position: 'relative',
  borderTopRightRadius: '8px',
  borderBottomRightRadius: '8px',
});

export const farecardRowVisible = style({
  display: 'table-row',
});

export const farecardRowHidden = style({
  display: 'none',
});

export const farecardCell = style({
  padding: themeVars.spacing.medium,
  borderTop: '1px solid #E0E0E0',
  verticalAlign: 'top',
  backgroundColor: '#FFFFFF',
  borderBottomLeftRadius: '8px',
  borderBottomRightRadius: '8px',
});

export const noResults = style({
  textAlign: 'center',
  padding: themeVars.spacing.large,
  color: themeVars.color.mutedText,
  fontSize: themeVars.fontSize.large,
});

export const loadingState = style({
  textAlign: 'center',
  padding: themeVars.spacing.large,
  color: themeVars.color.mutedText,
  fontSize: themeVars.fontSize.medium,
});

export const errorState = style({
  textAlign: 'center',
  padding: themeVars.spacing.large,
  color: themeVars.color.primary1,
  fontSize: themeVars.fontSize.medium,
  borderRadius: '4px',
  margin: themeVars.spacing.medium,
});


export const priceHeaderColumnHighlighted = style({
  backgroundColor: '#9FC6FF',
  // borderTop: '3px solid #1976D2',
  // borderBottom: '3px solid #1976D2',
  color: '#000532',
  fontWeight: 'bold',
  // transform: 'scale(1.02)',
  zIndex: 1,
  // boxShadow: '0 2px 8px rgba(25, 118, 210, 0.2)',
});
export const fixedScrollbarStrip = style({
  position: 'fixed',
  bottom: 0,
  zIndex: 100,
  backgroundColor: '#ffffff',
  overflowX: 'auto',
  overflowY: 'hidden',
  scrollbarWidth: 'thin',
  height: '14px',
  '::-webkit-scrollbar': {
    height: '8px',
  },
  '::-webkit-scrollbar-track': {
    background: '#f0f0f0',
  },
  '::-webkit-scrollbar-thumb': {
    background: '#999',
    borderRadius: '4px',
  },
});

export const scrollbarFooterLeft = style({
  padding: 0,
  border: 'none',
  backgroundColor: '#ffffff',
});

export const scrollbarFooterRight = style({
  padding: 0,
  border: 'none',
  overflow: 'visible',
  height: '14px',
  backgroundColor: '#ffffff',
});

export const stickyScrollbarStrip = style({
  overflowX: 'auto',
  overflowY: 'hidden',
  scrollbarWidth: 'thin',
  width: '100%',
  height: '10px',
  '::-webkit-scrollbar': {
    height: '8px',
  },
  '::-webkit-scrollbar-track': {
    background: '#f0f0f0',
  },
  '::-webkit-scrollbar-thumb': {
    background: '#999',
    borderRadius: '4px',
  },
});

export const scrollbarContentSpacer = style({
  height: '1px',
  width: 'var(--scrollbar-content-width)',
});
