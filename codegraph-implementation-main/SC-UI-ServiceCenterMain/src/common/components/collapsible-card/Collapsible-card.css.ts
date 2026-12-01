import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const cardContainer = style({
    borderTop: '1px solid #CCCCCC',
    padding: '4px 0px 8px 0px'
});

export const cardOpen = style({
    backgroundColor: 'white',
});

export const cardClosed = style({
    backgroundColor: '#F2F2F2',
});

export const cardDisabled = style({
    opacity: 0.5,
});

export const headerContainer = style({
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: '10px',
    minHeight: '15px',
    textAlign: 'left',
    color: '#6B7280',
    flexWrap: 'wrap',
});


export const headerButton = style({
    display: 'flex',
    alignItems: 'center',
    ':hover': {
        color: '#374151', // hover:text-gray-800
    },
});

export const headerButtonDisabled = style({
    cursor: 'not-allowed',
});

export const chevronIcon = style({
    transition: 'transform 0.3s ease',
    marginRight: '10px', // mr-3
    transform: 'rotate(0deg)',
    color: '#000000'
});

const circleBase = style({
  width: '14px',
  height: '14px',
  borderRadius: '50%',
//   border: '1.5px solid',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '7px',
  flexShrink: 0,
  lineHeight: 1
})

export const circleDisabled = style([circleBase, {
  borderColor: themeVars.color.mutedText,
  backgroundColor: '#7c7878  ',
  color: themeVars.color.mutedText,
  opacity: 0.4
}])

export const chevronOpen = style({
    transform: 'rotate(180deg)',
});

export const chevronDisabled = style({
    color: '#9CA3AF', // text-gray-400
});

export const titleText = style({
    fontSize: '14px',
    fontWeight: 'bold', 
    color: '#1A1A1A',
    fontFamily: themeVars.font.heading
});

export const titleTextDisabled = style({
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#B3B3B3', // Light gray for disabled steps
    fontFamily: themeVars.font.heading
});

export const headerContent = style({
    flex: 1,
    minWidth: 0,
    marginLeft: '16px',
    width: '100%',
});

export const collapsedContent = style({
    paddingTop: '4px',
    paddingLeft: '4px',
    fontSize: '12px',
    lineHeight: '16px',
    color: '#1A1A1A',
    fontFamily: themeVars.font.body,
    fontWeight: 'normal',
});

export const contentSection = style({
    // paddingRight: '4px', // pr-6
    // paddingBottom: '4px', // pb-6
    // paddingLeft: '8px', // pl-6
    backgroundColor: 'white',
});

export const orderConfirmationCard = style({
    borderBottomLeftRadius: '8px',
    borderBottomRightRadius: '8px',
});