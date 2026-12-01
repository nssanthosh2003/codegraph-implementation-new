import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const cardContainer = style({
    border: '1px solid #CCCCCC',
    padding:'16px 9px 16px 16px',
    margin:"5px 5px 0px 0px"
});

export const cardOpen = style({
    backgroundColor: 'white',
    borderRadius:'4px',
});

export const cardClosed = style({
    backgroundColor: 'white',
    borderRadius:'4px',
    height:'73px',
});

export const cardDisabled = style({
    opacity: 0.5,
});

export const headerContainer = style({
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    // paddingRight: '16px', // pr-4
    // paddingTop: '16px', // pt-4
    height: '15px',
    textAlign: 'left',
    color: '#6B7280', // text-gray-600
});

export const headerContainerPassengerDetails = style({
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    height: 'auto',
    minHeight: '34px',
    paddingTop: '0px',
});

export const headerContentPassengerDetails = style({
    flex: 1,
    marginLeft: '0px',
    width: 'auto',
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
    transform: 'rotate(0deg)',
    color: '#000000'
});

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
    marginLeft: '10px',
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