import { themeVars } from '@nevioservicecenter/design-system/theme';

export const preferredLanguageHeading = style({
  fontWeight: 'bold',
  fontSize: '14px',
  marginTop: '20px',
  marginBottom: '20px',
  marginLeft: '44px',
  color: '#000',
  '@media': {
    'screen and (max-width: 768px)': {
      marginLeft: '20px',
      fontSize: '13px',
    },
  },
});
import { style } from '@vanilla-extract/css';

export const languageContentArea = style({
  background: '#fff',
  marginLeft: '44px',
  width: '820px',
  height: '72px',
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
  borderRadius: '8px 8px 0px 0px',
  paddingTop: '13px',
  paddingRight: '24px',
  paddingLeft: '16px',
  gap: '24px',
  border: '1px solid #E5E7EB',
  '@media': {
    'screen and (max-width: 768px)': {
      width: '90%',
      marginLeft: '20px',
      paddingLeft: '12px',
      paddingRight: '12px',
    },
  },
});

export const languageContentaretwo = style({
  background: '#fff',
  marginLeft: '44px',
  width: '820px',
  minHeight: '300px',
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
  borderRadius: '0px 0px 8px 8px',
  paddingTop: '13px',
  paddingRight: '24px',
  paddingBottom: '20px',
  paddingLeft: '16px',
  gap: '24px',
  border: '1px solid #E5E7EB',
  '@media': {
    'screen and (max-width: 768px)': {
      width: '90%',
      marginLeft: '20px',
      paddingLeft: '12px',
      paddingRight: '12px',
    },
  },
});


export const container = style({
  width: '10000px',
  '@media': {
    'screen and (max-width: 768px)': {
      width: '100%',
    },
  },
});

export const languageRow = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',

});

export const languageRowNoBorder = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  padding: 0,

});

export const languageSectionTitle = style({
  fontSize: '12px',
  fontWeight: "bold",
  color: '#000',
});

export const languageSectionDesc = style({
  fontSize: '12px',
  color: '#000',
  marginTop: '4px',
 
});

export const languageValue = style({
  fontSize: '12px',
  color: '#000',
  fontWeight: "bold"
});

export const addLanguageButton = style({
  background: themeVars.color.primary1,
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  padding: '8px 20px',
  
  fontWeight: "bold",
  fontSize: '14px',
  cursor: 'pointer',
  transition: 'background 0.2s',
  ':hover': {
    background: '#1d4ed8',
  },
});

export const searchInputWrapper = style({
  position: 'relative',
  width: '100%',
  marginTop: '-5px',
});

export const searchIcon = style({
  position: 'absolute',
  left: '12px',
  top: '50%',
  transform: 'translateY(-50%)',
  pointerEvents: 'none',
  opacity: 0.5,
  zIndex: 1,
});

export const searchInput = style({
  width: '100%',
  padding: '10px 16px 10px 40px',
  border: '1px solid #E5E7EB',
  borderRadius: '8px',
  fontSize: '12px',
  outline: 'none',
  background: 'white',
  boxSizing: 'border-box',
});

export const languageGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
  gap: '22px',
  '@media': {
    'screen and (max-width: 768px)': {
      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
      gap: '12px',
    },
  },
});

export const languageCard = style({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-start',
  width: '100%',
  minWidth: '160px',
  height: '60px',
  background: '#fff',
  border: '1.5px solid #E5E7EB',
  borderRadius: '8px',
  paddingLeft: '12px',
  paddingTop: '10px',
  paddingBottom: '10px',
  boxSizing: 'border-box',
  cursor: 'pointer',
  transition: 'border 0.2s, box-shadow 0.2s, background 0.2s',
  position: 'relative',
  gap: '16px',
  ':hover': {
    border: '1.5px solid themeVars.color.primary1',
    boxShadow: '0 2px 8px rgba(37,99,235,0.08)',
  },
  '@media': {
    'screen and (max-width: 768px)': {
      minWidth: '140px',
      height: '55px',
      paddingLeft: '10px',
      gap: '8px',
    },
  },
});

export const languageCardSelected = style([
  languageCard,
  {
    background: themeVars.color.primary2,
    border: '1.5px solid #E5E7EB',
    boxShadow: 'none',
  },
]);

export const flagIcon = style({
  width: '32px',
  height: '17px',
  objectFit: 'cover',
  boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
});

export const languageTextCol = style({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: '2px',
});
export const languageName = style({
  fontWeight: "bold",
  fontSize: '12px',
  color: '#000',
  lineHeight: 1.1,
});

export const countryName = style({
  fontSize: '12px',
  color: '#000',
});

export const checkmarkCircle = style({
  position: 'absolute',
  top: '4px',
  right: '4px',
  width: '15px',
  height: '15px',
  background: '#fff',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: themeVars.color.primary2,
  fontSize: '9px',
  boxShadow: '0 1px 4px rgba(37,99,235,0.12)',
  zIndex: 1,
});