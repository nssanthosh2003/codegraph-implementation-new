import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style, globalStyle } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

// Flight Card Styles
export const flightCard = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(120px, 1fr) minmax(100px, 0.8fr) minmax(120px, 1fr) minmax(150px, 1fr)',
  alignItems: 'center',
  gap: '8px',
  background: themeVars.color.background,
  borderRadius: themeVars.border.radius,
  padding: '0px 12px',
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.text,
  whiteSpace: 'nowrap',
  height: '48px',
  minHeight: '48px',
  maxHeight: '48px',
  marginBottom: '2px',
  boxShadow: '0 0 10px #E5E5E5',
  borderTopRightRadius: '0',
  borderBottomRightRadius: '0',
  '@media': {
    'screen and (max-width: 1024px)': {
      gridTemplateColumns: 'minmax(100px, 1fr) minmax(80px, 0.8fr) minmax(100px, 1fr) minmax(120px, 1fr)',
      gap: '6px',
      padding: '6px 10px',
      fontSize: '11px',
    },
    'screen and (max-width: 768px)': {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      whiteSpace: 'normal',
      height: 'auto',
      minHeight: 'auto',
      maxHeight: 'none',
      padding: '8px',
      fontSize: '10px',
    },
    'screen and (max-width: 480px)': {
      padding: '6px',
      gap: '3px',
    }
  }
});

export const FareTable_StickyColumn=style({
  position:'sticky',
  left:0,
  zIndex:50,
  backgroundColor:"white",
});

export const FareDetailsCardTD=style({
  // position:"",
  // left:0
});
export const flightSection = style({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
});

// Shop Offer Station Styles
export const station = recipe({
  base: {
    display: 'flex',
    flexDirection: 'column',
    fontFamily: themeVars.font.body,
    fontSize: themeVars.fontSize.medium,
    color: themeVars.color.text,
    height: '48px',
    justifyContent: 'center',
    
    '@media': {
      'screen and (max-width: 1024px)': {
        fontSize: '11px',
      },
      'screen and (max-width: 768px)': {
        height: 'auto',
        fontSize: '10px',
        padding: '4px 0',
      },
      'screen and (max-width: 480px)': {
        fontSize: '9px',
      }
    }
  },
  variants: {
    variant: {
      from: {
        textAlign: 'left',
      },
      to: {
        textAlign: 'right',
      }
    }
  },
  defaultVariants: {
    variant: 'from',
  }
});

export const timeContainer = style({
  position: 'relative',
  display: 'inline-block',
  whiteSpace: 'nowrap',
});

export const timeText = style({
  fontSize: '14px',
  fontWeight: 'bold',
  color: themeVars.color.text,
});

export const mutedText = style({
  color: '#666666',
  fontSize: '12px',
});

export const countSuperscript = style({
  color: '#DF3127',
  position: 'absolute',
  top: '4px',
  right: '-12px',
  fontSize: '10px',
  fontWeight: 'bold',
});

// Stops Styles
export const stopsContainer = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  fontFamily: themeVars.font.body,
  height: '34px',
  paddingTop: '8px',
  justifyContent: 'center',
  
  '@media': {
    'screen and (max-width: 768px)': {
      height: 'auto',
      padding: '4px 0',
    }
  }
});

export const travelHours = style({
  fontSize: '10px',
  // fontWeight: '600',
  color: themeVars.color.text,
  lineHeight: '1.4',
  paddingBottom: '2px'
  // padding: '4px',
});

export const stopLine = style({
  position: 'relative',
  width: '90px',
  height: '2px',
  backgroundColor: themeVars.color.primary,
  borderRadius: themeVars.border.radius,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-evenly',

  '::before': {
    content: '""',
    position: 'absolute',
    left: '0',
    top: '0',
    width: '85px',
    height: '2px',
    backgroundColor: themeVars.color.primary,
    borderRadius: themeVars.border.radius,
  }
});

export const stopDot = style({
  position: 'relative',
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  backgroundColor: themeVars.color.primary,
  // border: `2px solid ${themeVars.color.background}`
  zIndex: 1,
  
  selectors: {
    '&:first-child': {
      marginLeft: '0',
    },
    '&:last-child': {
      marginRight: '0',
    }
  }
});

export const stopText = style({
  fontSize: '10px',
  color: themeVars.color.text,
  fontWeight: '500',
  lineHeight: '1.4',
});

export const stopsInfo = style({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  // marginTop: '4px',
});

export const tooltipIcon = style({
  width: '10px',
  height: '10px',
  cursor: 'pointer',
  color: themeVars.color.mutedText,
  transition: 'opacity 0.2s ease',
  opacity: 1,
  zIndex: 10001,
  position: 'relative',
  
  ':hover': {
    opacity: 0.8,
    color: themeVars.color.primary,
  },
  
  selectors: {
    '&:focus': {
      outline: `2px solid ${themeVars.color.primary}`,
      outlineOffset: '1px',
      borderRadius: '2px',
    }
  }
});

export const tooltipContent = style({
  padding: themeVars.spacing.medium,
  backgroundColor: themeVars.color.background,
  borderRadius: themeVars.border.radius,
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  maxWidth: '300px',
  fontSize: themeVars.fontSize.medium,
  lineHeight: '1.4',
});

export const customTooltip = style({
  backgroundColor: themeVars.color.background,
  borderRadius: themeVars.border.radius,
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  border: `1px solid ${themeVars.border.color}`,
  maxWidth: '300px',
  minWidth: '250px',
  position: 'relative',
});

export const tooltipCloseButton = style({
  position: 'absolute',
  top: '8px',
  right: '8px',
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  color: themeVars.color.mutedText,
  padding: '2px',
  borderRadius: '2px',
  
  ':hover': {
    color: themeVars.color.primary,
    backgroundColor: themeVars.color.mutedBackground,
  }
});

// Airlines Styles
export const airlinesContainer = recipe({
  base: {
    display: 'flex',
    flexDirection: 'column',
    fontFamily: themeVars.font.body,
    padding: '4px 8px',
    gap: '2px',
    lineHeight: '1.3',
    width: '100%',
    minWidth: 'fit-content',
    whiteSpace: 'nowrap',
    flex: '1',
    '@media': {
      'screen and (max-width: 768px)': {
        minWidth: '0',
        whiteSpace: 'normal',
        wordBreak: 'break-word',
      }
    }
  },
  variants: {
    align: {
      left: {
        alignItems: 'flex-start',
      },
      center: {
        alignItems: 'center',
      },
      right: {
        alignItems: 'flex-end',
      }
    }
  },
  defaultVariants: {
    align: 'left',
  }
});

export const airlineNames = style({
  fontSize: '12px',
  fontWeight: '600',
  color: themeVars.color.heading,
  lineHeight: '1.3',
  margin: '0',
  width: '100%',
});

export const flightCodes = style({
  fontSize: '10px',
  fontWeight: '400',
  color: '#666666',
  lineHeight: '1.2',
  margin: '0',
  width: '100%',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

// Fare section styles
export const fareSection = style({
  padding: themeVars.spacing.medium,
  borderTop: `1px solid ${themeVars.border.color}`,
  backgroundColor: themeVars.color.teritary,
});

export const fareGrid = recipe({base:
  {
  display: 'flex',
  flexDirection: 'row', // Always display fare columns horizontally side by side
  // gap: themeVars.spacing.small,
  alignItems: 'stretch', // Make all columns same height
  
  
  '@media': {
    'screen and (max-width: 768px)': {
      flexDirection: 'column',
      gap: themeVars.spacing.small,
    }
  }
},variants: {
    selected: {
      true: {
        backgroundColor: themeVars.color.primary3,
      }
    }
  }
});

export const fareCard = style({
  flex: 1,
  textAlign: 'center',
  cursor: 'pointer',
  padding: themeVars.spacing.medium,
  borderRadius: themeVars.border.radius,
  border: `1px solid ${themeVars.border.color}`,
  transition: 'all 0.2s ease',
  backgroundColor: themeVars.color.background,
  
  ':hover': {
    backgroundColor: themeVars.color.mutedBackground,
    borderColor: themeVars.color.primary,
  }
});

export const fareType = style({
  fontSize: themeVars.fontSize.small,
  fontWeight: '600',
  color: themeVars.color.primary,
  marginBottom: themeVars.spacing.small,
});

export const farePrice = style({
  fontSize: '12px',
  fontWeight: 'bold',
  color: themeVars.color.primary,
  marginBottom: themeVars.spacing.small,
  position: 'relative',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
});

export const lowestFare = style({
  fontSize: themeVars.fontSize.small,
  color: '#10b981',
  fontWeight: '500',
});

export const fareHint = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.mutedText,
  marginTop: themeVars.spacing.small,
});

// Price hover effect styles
export const priceContainer = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  height: 'auto',
  width: '100%',
  overflow: 'visible',
  
  '@media': {
    'screen and (max-width: 768px)': {
      height: 'auto',
      minHeight: 'auto',
      maxHeight: 'none',
    }
  }
});

export const priceTextWithIcon = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#000000',
  transition: 'transform 0.2s ease',
});

export const priceTextHovered = style({
  transform: 'translateY(-24px)', // Move up when hovered
});

export const adultText = style({
  fontSize: '12px',
  color: '#090D39',
  fontWeight: 'normal',
  position: 'absolute',
  top: '0',
  left: '0',
  opacity: 0,
  transition: 'opacity 0.2s ease',
  display: 'flex',
  alignItems: 'center',
  height: '100%',
});

export const adultTextVisible = style({
  opacity: 1,
});

// Responsive styles
export const responsiveFlightCard = style({
  '@media': {
    'screen and (max-width: 768px)': {
      flexDirection: 'column',
      gap: themeVars.spacing.medium,
      padding: themeVars.spacing.medium,
    }
  }
});

export const responsiveSection = style({
  '@media': {
    'screen and (max-width: 768px)': {
      width: '100%',
      justifyContent: 'center',
      marginBottom: themeVars.spacing.small,
    }
  }
});

// Flight result container
export const flightResultContainer = style({
  transition: 'all 0.2s ease',
  position: 'relative',
  marginBottom: '0px',
  
  selectors: {
    '&:nth-child(even)': {
      backgroundColor: '#FAFAFA',
    },
    '&:nth-child(odd)': {
      backgroundColor: 'white',
    },
  },
});

// Main row layout styles
export const flightMainRow = style({
  display: 'flex',
  alignItems: 'stretch',
  height:'48px',
  gap: '0', // Remove gap to make sections stick together
  
  '@media': {
    'screen and (max-width: 1024px)': {
      flexDirection: 'column',
      gap: themeVars.spacing.small,
    }
  }
});

export const flightInfoSection = style({
  flex: '1',
  minWidth: 0,
  borderTopLeftRadius: themeVars.border.radius,
  borderBottomLeftRadius: themeVars.border.radius,
  borderTopRightRadius: '0',
  borderBottomRightRadius: '0',
  border: 'none',
  backgroundColor: 'inherit',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
});

export const flightInfoSectionSelected = style({
  backgroundColor: '#EFF6FF', // blue-50
  
  borderColor: '#60A5FA', // blue-400
  ':hover': {
    backgroundColor: '#DBEAFE', // blue-100
  }
});

// Update fare section for horizontal layout - always rounded on right side
export const fareSectionHorizontal = style({
  // padding: themeVars.spacing.medium,
  backgroundColor: 'inherit',
  minWidth: '260px', // Minimum width for fare columns
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center', // Center the fare cards vertically
  border: 'none',
  borderLeft: '1px solid #E5E5E5',
  position: 'relative',
  overflow: 'visible', // Changed from 'hidden' to 'visible' for tooltip display
  borderTopRightRadius: themeVars.border.radius,
  borderBottomRightRadius: themeVars.border.radius,
  borderRadius: themeVars.border.radius,
  borderTopLeftRadius: '0',
  borderBottomLeftRadius: '0',
  height: '48px',
  minHeight: '48px',
  maxHeight: '48px',  
  marginBottom: '2px',
  boxShadow: '0 0 10px #E5E5E5',
  
  '@media': {
    'screen and (max-width: 1024px)': {
      minWidth: 'auto',

      borderTop: 'none', // Remove border on mobile too
      borderLeft: 'none', // Remove vertical border on mobile
      height: 'auto',
      justifyContent: 'flex-start',
      border: 'none',
      boxShadow: 'none',
      borderRadius: themeVars.border.radius,
    }
  }
});

// Cabintype styles
export const cabinCard = style({
    padding: '8px 12px',
    paddingBottom: '6px',
    fontSize: themeVars.fontSize.medium,
    color: themeVars.color.body,
    marginBottom: '0px',
    whiteSpace: 'nowrap',
    width: '100%',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    position: 'relative',
    minWidth: '200px',
    height: '48px',
    minHeight: '48px',
    maxHeight: '48px',
    display: 'block',
    overflow: 'visible',
    border: 'none',
    zIndex: 1,
    
    selectors: {
      '&:has([data-tooltip-open="true"])': {
        zIndex: 10000,
      }
    },
    
    '@media': {
      'screen and (max-width: 1024px)': {
        minWidth: 'auto',
        flex: '1',
        padding: '6px 10px',
        fontSize: '11px',
      },
      'screen and (max-width: 768px)': {
        whiteSpace: 'normal',
        marginBottom: '4px',
        minWidth: 'auto',
        height: 'auto',
        minHeight: 'auto',
        maxHeight: 'none',
        padding: '8px',
        fontSize: '10px',
      },
      'screen and (max-width: 480px)': {
        padding: '6px',
        fontSize: '9px',
      }
    }
});

export const cabinSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

export const cabinHeaderContainer = style({
  display: 'flex',
  width: '100%',
  fontWeight: 'bold',
  gap: '4px',
  alignItems: 'center',
  justifyContent: 'space-between',
});

export const cabinPriceContainer = style({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
});

export const cabinDownIcon = recipe({
  base: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2px',
    borderRadius: '4px',
    width: '27px',
    height: '17px',
    fontSize: '10px',
    color: themeVars.color.text,
  },
  variants: {
    isLowest: {
      true: {
        background: '#C8FDBF', // Green background for lowest fare
      },
      false: {
        background: '#f3f4f6', // Gray background for regular fares
      }
    }
  },
  defaultVariants: {
    isLowest: false
  }
});

export const cabinSeatIcon = style({
  background: '#FED8C3',
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
  borderRadius: '4px',
  width: '27px',
  height: '17px',
  fontSize: '10px',
  color: themeVars.color.text,
});

export const cabinIconText = style({
  fontSize: '12px'
});

export const cabinIconsGroup = style({
  display: 'flex',
  alignItems: 'flex-end',
  justifyItems: 'center',
  gap: '8px'
});

export const cabinIconSize = style({
  width: '10px',
  height: '10px',
  fontSize: '10px !important',
});

export const materialIconSmall = style({
  fontSize: '10px !important',
  width: '10px',
  height: '10px',
});

export const cabinClickableIcon = style({
  cursor: 'pointer',
  color: themeVars.color.mutedText,
  ':active': {
    color: themeVars.color.primary,
  },
});

export const cabinTooltipIcon = style({
  width: '14px',
  height: '14px',
  color: themeVars.color.mutedText,
  cursor: 'pointer',
  
  ':hover': {
    color: themeVars.color.primary,
  }
});

export const cabinTopRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: '8px',
  minHeight: '20px',
});

export const cabinFirstRow = style({
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  width: '100%',
  minHeight: '24px',
  marginBottom: '12px',
});

export const cabinFirstRowContent = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

export const cabinSecondRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%',
});

export const cabinTopRightSection = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '2px',
});

export const lowestFareText = style({
  fontSize: '12px',
  color: '#10b981',
  fontWeight: '500',
  textAlign: 'right',
});

export const lowestFareIndicator = style({
  backgroundColor: '#10b981',
  color: 'white',
  fontSize: '10px',
  fontWeight: '600',
  padding: '2px 6px',
  borderRadius: '4px',
  textAlign: 'center',
  lineHeight: '1',
});

// Responsive styles for cabin cards
export const responsiveCabinCard = style({
  '@media': {
    'screen and (max-width: 768px)': {
      width: '100%',
      marginBottom: themeVars.spacing.small,
      whiteSpace: 'normal',
    }
  }
});
export const flightResultTable = style ({
  width: '100%',
   borderCollapse: 'collapse',
    border: 'none',
     padding: 0,
      margin: 0,
      position:'relative',
      overflow: 'visible',
      zIndex: 1,

})

export const responsiveFareGrid = style({
  '@media': {
    'screen and (max-width: 768px)': {
      flexDirection: 'column',
      gap: themeVars.spacing.small,
    }
  }
});

// Global styles for tooltip content elements
globalStyle(`${tooltipContent} h4`, {
  margin: '0 0 8px 0',
  fontSize: themeVars.fontSize.large,
  fontWeight: '600',
  color: themeVars.color.heading,
});

globalStyle(`${tooltipContent} p`, {
  margin: '4px 0',
  color: themeVars.color.text,
});

globalStyle(`${tooltipContent} strong`, {
  fontWeight: '600',
  color: themeVars.color.heading,
});

globalStyle(`${tooltipContent} em`, {
  color: themeVars.color.mutedText,
  fontSize: themeVars.fontSize.small,
});

// CSS Custom Properties for individual cabin column width syncing
export const fareWidthSync = style({
  vars: {
    '--fare-section-width': '260px', // Default fallback width for entire section
    '--economy-column-width': 'auto', // Individual Economy column width
    '--business-column-width': 'auto', // Individual Business column width
    '--first-class-column-width': 'auto', // Individual First Class column width
    // Width adjustment parameters - add these numbers to increase individual column widths
    '--economy-width-adjustment': '20px', // Extra width for Economy column (change this number)
    '--business-width-adjustment': '30px', // Extra width for Business column (change this number)  
    '--first-class-width-adjustment': '40px', // Extra width for First Class column (change this number)
  }
});

// Banner Card Styles
export const bannerCard = style({
  width: '100% !important',
  height: '40px !important',
  marginBottom: themeVars.spacing.small,
  paddingLeft: `${themeVars.spacing.medium} !important`,
  // paddingRight: `${themeVars.spacing.medium} !important`,
  paddingTop: '0px !important',
  paddingBottom: '0px !important',
  // paddingLeft :'0px !important',
  paddingRight :'0px !important',
  borderRadius: themeVars.border.radius,
  borderTopRightRadius:"0px",
  borderBottomRightRadius:"0px",
  background: '#E5E5E5 0% 0% no-repeat padding-box !important',
  opacity: 1,
  display: 'flex !important',
  alignItems: 'center !important',
  justifyContent: 'space-between !important',
  border: 'none !important',
  flexDirection: 'row',
});

export const CabinTypeCard= style({
  width: '100% !important',
  height: '40px !important',
  marginBottom: '4px',
  paddingLeft: `0px`,
  paddingTop: '0px !important',
  paddingBottom: '0px !important',
  paddingRight :'0px !important',
  background: themeVars.color.primary2,
  opacity: 1,
  display: 'flex !important',
  alignItems: 'center !important',
  justifyContent: 'space-between !important',
  border: 'none !important',
  flexDirection: 'row',
  borderRadius: themeVars.border.radius,
  borderTopLeftRadius:"0px",
  borderBottomLeftRadius:"0px",
});
// Banner container for layout
export const bannerContainer = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%',
  height: '48px !important',
});

// Banner layout styles
export const bannerLeftSection = style({
  display: 'flex',
  alignItems: 'center',
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.medium,
  lineHeight: '16px',
  fontWeight: 'bold',
  letterSpacing: '0px',
  color: themeVars.color.text,
  opacity: 1,
  textAlign: 'left',
  flex: '0 0 auto',
  justifyContent: 'flex-start',
  height: '100% !important',
  minWidth: '260px',
});

export const bannerRightSection = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0px',
  width: 'var(--fare-section-width, auto)', // Copy the same dynamic width from fare section
  flex: '0 0 auto', // Fixed width based on CSS variable
  justifyContent: 'flex-end',
  height: '100% !important',
});

// Banner fare grid - dynamic layout container for banner columns
export const bannerFareGrid = style({
  display: 'flex',
  flexDirection: 'row', // Always display banner columns horizontally side by side
  alignItems: 'center', // Make all columns same height
  width: '100%',
  height: '100%',

  
  '@media': {
    'screen and (max-width: 768px)': {
      flexDirection: 'column',
      gap: themeVars.spacing.small,
    }
  }
});

export const bannerCabinColumn = recipe({
  base: {
    textAlign: 'left',
    display: 'flex',
    alignItems: 'center',
    fontFamily: themeVars.font.body,
    fontSize: themeVars.fontSize.medium,
    lineHeight: '16px',
    fontWeight: 'bold',
    letterSpacing: '0px',
    color: themeVars.color.text,
    opacity: 1,
    minWidth: '200px',
    width: '215px',
    height: '100% !important',
    backgroundColor: 'white',
    
  },
  variants: {
    highlighted: {
      true: {
        background: '#9FC6FF 0% 0% no-repeat padding-box',
        opacity: 1,
      }
    },
    cabinType: {
      economy: {},
      business: {},
      firstClass: {},
    },
    singleColumn: {
      true: {
        justifyContent: 'flex-start',
        marginLeft:'20px',
        paddingLeft: '20px',
        
      },
      false: {
        justifyContent: 'center',
      }
    },
  },
  defaultVariants: {
    highlighted: false,
    singleColumn: false
  }
});

export const fareColumnDivider = style({
  width: '1px',
  backgroundColor: '#CCCCCC',
  alignSelf: 'stretch',
  minHeight: '45px',
  '@media': {
    'screen and (max-width: 768px)': {
      display: 'none', // Hide dividers on mobile when columns stack vertically
    }
  }
});

// Banner-specific divider with different background color
export const bannerFareColumnDivider = style({
  width: '1px',
  backgroundColor: '#E5E5E5', // Example: blue highlight for banner, adjust as needed
  alignSelf: 'stretch',
  minHeight: '45px',
  '@media': {
    'screen and (max-width: 768px)': {
      display: 'none',
    }
  }
});

// Fare card highlighting for selected card from cart
export const fareCardHighlighted = style({
  position: 'relative',
  backgroundColor: '#EFF6FF',
  border: '2px solid #3B82F6',
  borderRadius: '6px',
  padding: '2px',
});

// Global style for highlighted fare card children
globalStyle(`${fareCardHighlighted} > *`, {
  backgroundColor: '#EFF6FF !important',
  borderRadius: '4px',
  position: 'relative',
  zIndex: 1,
});

// Hide scrollbar
export const hideScrollbar = style({
  scrollbarWidth: 'none', /* Firefox */
  msOverflowStyle: 'none', /* IE and Edge */

  selectors: {
    '&::-webkit-scrollbar': {
      display: 'none',
    }
  }
});

// Tooltip container styles to ensure proper visibility above table elements
export const tooltipContainer = style({
  position: 'relative',  
  zIndex: 10000,
});

// High z-index tooltip overlay for fare columns
export const fareTooltipOverlay = style({
  position: 'fixed',
  zIndex: 10000,
  pointerEvents: 'none',
});

// Style to ensure tooltips appear above all other content
globalStyle('[data-tooltip-root]', {
  zIndex: '10000 !important',
  position: 'relative',
});

globalStyle('[data-tooltip-content]', {
  zIndex: '10001 !important',
  position: 'fixed',
});

// Additional styling for tooltip triggers in table cells
globalStyle('td [data-tooltip-trigger]', {
  position: 'relative',
  zIndex: '10000 !important',
});