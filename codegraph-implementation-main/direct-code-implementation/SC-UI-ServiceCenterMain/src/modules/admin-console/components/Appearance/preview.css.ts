import { style } from '@vanilla-extract/css';

export const rightContainer = style({
  width: '40%',
  height: '100vh',
  borderLeft: '1px solid #E5E7EB',
  backgroundColor: '#ffffff',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'flex-start',
  padding: '24px',
  position: 'relative',
});

export const previewText = style({
  fontSize: '14px',
  fontWeight: '600',
  color: '#374151',
  marginBottom: '10px',
  alignSelf: 'flex-start'
});

export const applicationPreview = style({
  position: 'relative',
  width: '390px',
  height: '253px',
  border: '8px solid #d1d5db',
  borderRadius: '8px',
  overflow: 'hidden',
  marginBottom: '24px',
});

export const previewCancelButton = style({
  position: 'absolute',
  top: '195px',
  left: '235px',
  width: '59px',
  height: '20px',
  backgroundColor: 'white',
  color: '#0C66E1',
  border: '1px solid #0C66E1',
  borderRadius: '4px',
  fontSize: '12px',
  fontWeight: '500',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 10,
  ':hover': {
    backgroundColor: '#F0F4FD',
  },
});

export const previewApplyButton = style({
  position: 'absolute',
  top: '195px',
  left: '303px',
  width: '58px',
  height: '20px',
  backgroundColor: '#3B82F6',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  fontSize: '12px',
  fontWeight: '500',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 10,
  ':hover': {
    backgroundColor: '#2563EB',
  },
});

export const amadeusHeader = style({
  position: 'absolute',
  top: '0px',
  left: '0px',
  width: '374px',
  height: '22px',
  color: 'white',
  display: 'flex',
  alignItems: 'center',
  paddingLeft: '12px',
  fontSize: '12px',
  fontWeight: '500'
});

export const amadeusText = style({
  fontFamily: 'inherit'
});

export const uploadedLogoStyle = style({
  marginLeft: 'auto',
  marginRight: '12px',
  height: '24px',
  maxWidth: '80px',
  objectFit: 'contain'
});

export const primaryColorTab = style({
  position: 'absolute',
  top: '22px',
  left: '0px',
  width: '374px',
  height: '20px',
  display: 'flex',
  alignItems: 'center'
});

export const primaryTabLeft = style({
  width: '101px',
  height: '100%',
  display: 'flex',
  alignItems: 'center'
});

export const primaryTabRight = style({
  flex: 1,
  height: '100%',
  border: '1px solid #CCCCCC',
  display: 'flex',
  alignItems: 'center',
  paddingLeft: '12px'
});

export const plusText = style({
  color: '#000',
  fontSize: '14px',
  fontWeight: '500'
});

export const mainContentArea = style({
  position: 'absolute',
  top: '42px',
  left: '0px',
  width: '374px',
  height: 'calc(100% - 42px)',
  display: 'flex'
});

export const leftSidebar = style({
  width: '101px',
  padding: '8px',
  height: '100%'
});

export const sidebarTabMain = style({
  height: '20px',
  borderRadius: '4px',
  marginBottom: '8px'
});

export const sidebarTabSecondary = style({
  height: '16px',
  borderRadius: '4px',
  opacity: 0.7
});

export const rightMainContent = style({
  flex: 1,
  position: 'relative'
});

export const contentBorder = style({
  margin: '12px',
  border: '1px solid #e5e7eb',
  height: '60%'
});

export const tapToZoomText = style({
  fontSize: '12px',
  color: '#6b7280',
  textAlign: 'center',
  marginTop: '12px',
  marginBottom: '16px'
});

export const buttonsContainer = style({
  display: 'flex',
  gap: '12px',
  width: '100%',
  maxWidth: '312px',
  justifyContent: 'center',
  marginTop: '24px',
  zIndex: 1000,
  '@media': {
    '(max-width: 768px)': {
      gap: '8px',
      maxWidth: '280px',
    },
    '(max-width: 480px)': {
      flexDirection: 'column',
      gap: '8px',
      maxWidth: '250px',
    }
  }
});

export const previewCancelButtonBottom = style({
  minWidth: '140px',
  maxWidth: '190px',
  height: '40px',
  backgroundColor: 'white',
  color: '#0C66E1',
  border: '1px solid #0C66E1',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '500',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flex: '1',
  ':hover': {
    backgroundColor: '#F0F4FD',
  },
  '@media': {
    '(max-width: 480px)': {
      width: '100%',
      maxWidth: 'none',
    }
  }
});

export const previewApplyButtonBottom = style({
  minWidth: '140px',
  maxWidth: '190px',
  height: '40px',
  backgroundColor: '#3B82F6',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '500',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flex: '1',
  ':hover': {
    backgroundColor: '#2563EB',
  },
  '@media': {
    '(max-width: 480px)': {
      width: '100%',
      maxWidth: 'none',
    }
  }
});

// Loading state placeholder
export const loadingPreview = style({
  backgroundColor: '#f5f5f5',
  borderRadius: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#9ca3af',
  fontSize: '14px',
});

// Zoomable content container (transform wrapper)
export const zoomableContent = style({
  width: '100%',
  height: '100%',
  position: 'relative',
});

// Logo divider vertical line in header
export const logoDivider = style({
  width: '0px',
  height: '17px',
  borderLeft: '1px solid rgba(255, 255, 255, 0.3)',
  marginLeft: '8px',
  marginRight: '8px',
});

// Brand logo image in header
export const logoImage = style({
  height: '16px',
  maxWidth: '60px',
  objectFit: 'contain',
});

// Right group of icons in tab bar
export const tabRightGroup = style({
  marginLeft: 'auto',
  marginRight: '12px',
  display: 'flex',
  alignItems: 'center',
  gap: '7.34px',
});

// Thin vertical divider inside tab bar right group
export const tabDivider = style({
  width: '0px',
  height: '10px',
  borderLeft: '1px solid #CCCCCC',
});

// Small icon wrapper in tab bar
export const tabIconWrapper = style({
  width: '7px',
  height: '7px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});