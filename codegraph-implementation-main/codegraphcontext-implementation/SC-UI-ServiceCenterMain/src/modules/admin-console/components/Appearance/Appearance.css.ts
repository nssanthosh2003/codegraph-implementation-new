import { style } from '@vanilla-extract/css';

export const container = style({
  display: 'flex',
  gap: '0',
  padding: '0',
  backgroundColor: '#f8f9fa',
  borderRadius: '0',
  width: '100%',
  height: '100vh',
  
});

export const leftContainer = style({
  flex: 1,
  width: '60%', // Increa
  height: '100vh',
  padding: '24px',
  backgroundColor: '#ffffff',
  overflow: 'auto'
});

export const mainHeading = style({
  fontSize: '14px',
  fontWeight: '600',
  marginBottom: '12px',
  marginTop: '0px',
  color: '#111827',});

export const section = style({
  padding: '12px 0 0 0',
  borderBottom: '1px solid #E5E7EB',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  height: '48px',
  width: '100%',
  margin: 0,
});

export const sectionTheme = style({
  padding: '0 16px',
  borderBottom: '1px solid #E5E7EB',
  height: '170px',
  marginLeft: '0',
  marginRight: '0',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
});

export const sectionThemeExpanded = style({
  padding: '0 16px',
  borderBottom: '1px solid #E5E7EB',
  height: '282px',
  marginLeft: '0',
  marginRight: '0',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-start',
});

export const sectionSmall = style({
  padding: '0 16px',
  borderBottom: '1px solid #E5E7EB',
  height: '56px',
  marginLeft: '0',
  marginRight: '0',
  display: 'flex',
  alignItems: 'center',
});

export const sectionFontsExpanded = style({
  padding: '16px 16px 8px 16px',
  borderBottom: '1px solid #E5E7EB',
  width: '100%',
  height: 'auto',
  minHeight: '420px',
  maxHeight: '60vh',
  overflowY: 'auto',
  marginLeft: '0',
  marginRight: '0',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-start',
});

export const sectionFirst = style({
  borderBottom: '1px solid #E5E7EB',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  height: '72px',
  marginLeft: '0',
  marginRight: '0',
});

export const sectionLast = style({
  padding: '0 16px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: '6px',
  height: '153px',
  marginLeft:'0',
  marginRight: '0',
});

export const heading2 = style({
  fontSize: '12px',
  fontWeight: '600',
  paddingTop: '16px',
});

export const sectionHeading = style({
  fontSize: '12px',
  fontWeight: '500',

  paddingTop: '16px',
});

export const logoHeaderWrapper = style({
  width: '100%',
  height: '72px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-start',
  padding: '8px 0 16px 0',
});

export const logoContentWrapper = style({
  padding: '0 16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  height: '100%',
});

export const textAndButtonWrapper = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  flex: 1,
});

export const uploadContainer = style({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '1rem',
  padding: '0',
  border: 'none',
  backgroundColor: 'transparent',
});

export const uploadLabel = style({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.5rem',
  width: 'auto',
  minWidth: 'fit-content',
  height: '32px',
  paddingLeft: '12px',
  paddingRight: '12px',
  color: '#0C66E1',
  backgroundColor: '#F0F4FD',
  fontWeight: '500',
  cursor: 'pointer',
  borderRadius: '4px',
  border: 'none',
  fontSize: '12px',
  whiteSpace: 'nowrap',
});

export const fileFormat = style({
  fontSize: '0.875rem',
  color: '#6b7280',
  marginTop: '0.5rem',
});

export const themeContainer = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginTop: '12px',
  marginBottom: '12px',
});

export const themeScrollContainer = style({
  display: 'flex',
  overflowX: 'auto',
  gap: '8px',
  flex: 1,
  paddingBottom: '4px',
  paddingTop: '30px',
  marginTop: '-30px',
  scrollbarWidth: 'thin',
  scrollbarColor: '#CBD5E1 #F1F5F9',
  selectors: {
    '&::-webkit-scrollbar': {
      height: '6px',
    },
    '&::-webkit-scrollbar-track': {
      backgroundColor: '#F1F5F9',
      borderRadius: '3px',
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: '#CBD5E1',
      borderRadius: '3px',
    },
    '&::-webkit-scrollbar-thumb:hover': {
      backgroundColor: '#94A3B8',
    },
  },
});

export const themeGrid = style({
  display: 'flex',
  gap: '8px',
  minWidth: 'fit-content',
});

export const themeOption = style({
  position: 'relative',
  width: '84px',
  height: '84px',
  flexShrink: 0,
  border: '2px solid transparent',
  borderRadius: '6px',
  cursor: 'pointer',
  transition: 'all 0.2s',
  overflow: 'hidden',
  ':hover': {
    borderColor: '#d1d5db',
  },
});

export const themeOptionSelected = style({
  borderColor: '#9ca3af',
  backgroundColor: '#f3f4f6',
});

export const colorPreview = style({
  width: '100%',
  height: '100%',
  borderRadius: '4px',
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gridTemplateRows: '1fr 1fr',
  overflow: 'hidden',
});

export const colorSection = style({
  display: 'flex',
  width: '100%',
});

export const colorSectionTop = style({
  height: '100%',
  width: '100%',
});

export const colorSectionSecond = style({
  height: '100%',
  width: '100%',
  display: 'flex',
  flexDirection: 'row',
});

export const colorSectionSecondLeft = style({
  height: '100%',
  width: '50%',
});

export const colorSectionSecondRight = style({
  height: '100%',
  width: '50%',
});

export const colorSectionThird = style({
  height: '100%',
  width: '100%',
});



export const colorSectionBottom = style({
  height: '100%',
  width: '100%',
});

export const colorText = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'white',
  fontWeight: 'bold',
  fontSize: '12px',
  height: '100%',
});

export const customizeButton = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  border: '2px dashed #d1d5db',
  borderRadius: '6px',
  cursor: 'pointer',
  width: '84px',
  height: '84px',
  flexShrink: 0,
  gap: '4px',
  ':hover': {
    borderColor: '#3b82f6',
  },
});

export const formGroup = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  height: '100%',
  paddingTop: '0',
  paddingBottom: '0',
});

export const label = style({
  fontSize: '12px',
  fontWeight: '500',
});

export const labelRegular = style({
  fontSize: '12px',
  fontWeight: 'normal',
});

export const select = style({
  padding: '6px 8px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  backgroundColor: 'white',
  width: '56px',
  height: '30px',
  fontSize: '12px',
  marginLeft: 'auto',
});

export const selectMinimal = style({
  padding: '0',
  border: 'none',
  borderRadius: '0',
  backgroundColor: 'transparent',
  fontSize: '12px',
  appearance: 'none',
  paddingRight: '2rem',
});

export const selectWrapper = style({
  position: 'relative',
  display: 'inline-block',
});

export const dropdownIconWrapper = style({
  position: 'absolute',
  right: '0.5rem',
  top: '50%',
  transform: 'translateY(-50%)',
  pointerEvents: 'none',
});

export const customDropdown = style({
  position: 'relative',
  display: 'inline-block',
  marginLeft: 'auto',
});

export const dropdownTrigger = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  cursor: 'pointer',
  fontSize: '12px',
});

export const dropdownOptions = style({
  position: 'absolute',
  top: '100%',
  left: 0,
  right: 0,
  backgroundColor: 'white',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  zIndex: 1000,
  maxHeight: '200px',
  overflowY: 'auto',
});

export const dropdownOption = style({
  padding: '8px 12px',
  cursor: 'pointer',
  fontSize: '12px',
  ':hover': {
    backgroundColor: '#F3F4F6',
  },
});

export const hidden = style({
  display: 'none',
});

export const sectionsWrapper = style({
  border: '1px solid #CCCCCC',
  borderRadius: '8px',
  backgroundColor: '#ffffff',
  width: '100%',
  boxSizing: 'border-box',
});

export const customColorContainer = style({
  display: 'flex',
  flexDirection: 'row',
  gap: '12px',
  padding: '16px',
  backgroundColor: 'white',
  borderRadius: '8px',
  border: '1px solid #D1D5DB',
  margin: '12px 0',
  alignItems: 'flex-end',
});

export const colorInputGroup = style({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  paddingBottom: '0',
});

export const colorInputLabel = style({
  fontSize: '12px',
  fontWeight: '500',
});

export const colorInputWrapper = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
});

export const colorInput = style({
  width: '136px',
  height: '32px',
  borderRadius: '4px',
  border: '1px solid #DADADA',
  padding: '6px 24px 6px 8px',
  fontSize: '12px',
  backgroundColor: 'white',
});

export const colorSquare = style({
  position: 'absolute',
  right: '6px',
  top: '50%',
  transform: 'translateY(-50%)',
  width: '12px',
  height: '12px',
  borderRadius: '2px',
  border: '1px solid #DADADA',
  backgroundColor: '#CCCCCC',
  cursor: 'pointer',
});

export const hiddenColorInput = style({
  position: 'absolute',
  width: '0',
  height: '0',
  opacity: '0',
  visibility: 'hidden',
});

export const colorPickerInput = style({
  width: '100%',
  height: '40px',
  borderRadius: '4px',
  border: '1px solid #DADADA',
  cursor: 'pointer',
  appearance: 'none',
  selectors: {
    '&::-webkit-color-swatch-wrapper': {
      padding: '0',
    },
    '&::-webkit-color-swatch': {
      borderRadius: '3px',
      border: 'none',
    },
  },
});

export const colorPickerButtons = style({
  display: 'flex',
  gap: '8px',
  justifyContent: 'flex-end',
});

export const colorPickerButton = style({
  padding: '6px 12px',
  border: '1px solid #D1D5DB',
  borderRadius: '4px',
  backgroundColor: 'white',
  cursor: 'pointer',
  fontSize: '12px',
  ':hover': {
    backgroundColor: '#F3F4F6',
  },
});

export const colorPickerButtonPrimary = style({
  padding: '6px 12px',
  border: 'none',
  borderRadius: '4px',
  backgroundColor: '#3B82F6',
  color: 'white',
  cursor: 'pointer',
  fontSize: '12px',
  ':hover': {
    backgroundColor: '#2563EB',
  },
});

export const applyButton = style({
  width: '76px',
  height: '32px',
  padding: '0',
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
  ':hover': {
    backgroundColor: '#2563EB',
  },
});

export const applyButtonDisabled = style({
  width: '76px',
  height: '32px',
  padding: '0',
  backgroundColor: '#E6E6E6',
  color: '#B3B3B3',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '500',
  cursor: 'not-allowed',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

// Text styles
export const logoDescription = style({
  margin: '0',
  fontSize: '12px',
  fontWeight: '400'
});

export const customizeText = style({
  fontSize: '12px',
  color: '#6B7280',
  fontWeight: '500'
});

// Layout styles
export const relativePosition = style({
  position: 'relative'
});

export const cornerRadiusWrapper = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'center'
});

export const cornerRadiusSelect = style({
  appearance: 'none',
  paddingRight: '30px'
});

export const dropdownIconPosition = style({
  position: 'absolute',
  right: '8px',
  pointerEvents: 'none'
});

export const fontsFormGroup = style({
  cursor: 'pointer'
});

export const arrowRotation = style({
  transform: 'rotate(0deg)',
  transition: 'transform 0.3s'
});

export const arrowRotationOpen = style({
  transform: 'rotate(180deg)',
  transition: 'transform 0.3s'
});

// Color picker styles
export const colorPickerPosition = style({
  position: 'absolute',
  top: '100%',
  left: '0',
  zIndex: 1000,
  marginTop: '8px'
});

// Font section styles
export const fontSectionContainer = style({
  marginTop: '16px'
});

export const headingSection = style({
  marginBottom: '24px'
});

export const fontControlsWrapper = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between'
});

export const fontPreviewText = style({
  margin: '0'
});

export const fontControlsGroup = style({
  display: 'flex',
  gap: '12px'
});

export const fontSelectWrapper = style({
  position: 'relative',
  width: '88px'
});

export const fontSelect = style({
  width: '88px',
  height: '30px',
  padding: '7px 7px 7px 7px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  appearance: 'none',
  backgroundColor: 'white',
  fontSize: '12px'
});

export const sizeSelectWrapper = style({
  position: 'relative',
  width: '56px'
});

export const sizeSelect = style({
  width: '56px',
  height: '30px',
  padding: '7px 7px 7px 7px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  appearance: 'none',
  backgroundColor: 'white',
  fontSize: '12px'
});

export const fontDropdownIcon = style({
  position: 'absolute',
  right: '8px',
  top: '50%',
  transform: 'translateY(-50%)',
  pointerEvents: 'none'
});

export const fontHeadingTitle = style({
  fontSize: '12px',
  fontWeight: '600',
  margin: '0 0 8px 0',
  color: '#1A1A1A'
});

export const colorControlSection = style({
  marginTop: '16px'
});

export const colorInputLabelFont = style({
  fontSize: '12px',
  fontWeight: '500',
  color: '#1A1A1A',
  display: 'block'
});

export const colorInputWrapperFont = style({
  position: 'relative',
  width: '136px'
});

export const colorInputFont = style({
  width: '136px',
  height: '32px',
  padding: '8px 8px 8px 8px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '12px',
  backgroundColor: 'white'
});

export const colorSquareFont = style({
  position: 'absolute',
  right: '12px',
  top: '50%',
  transform: 'translateY(-50%)',
  width: '12px',
  height: '12px',
  borderRadius: '3px',
  border: '1px solid #D1D5DB',
  cursor: 'pointer'
});

export const deleteButton = style({
  position: 'absolute',
  top: '-8px',
  right: '-8px',
  width: '20px',
  height: '20px',
  backgroundColor: '#EF4444',
  borderRadius: '50%',
  border: '2px solid white',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: '12px',
  color: 'white',
  fontWeight: 'bold',
  zIndex: 10,
  ':hover': {
    backgroundColor: '#DC2626',
  },
});

export const selectedThemeIndicator = style({
  position: 'absolute',
  top: '4px',
  right: '4px',
  width: '20px',
  height: '20px',
  backgroundColor: '#3B82F6',
  borderRadius: '50%',
  border: '2px solid white',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 5,
});

// Theme close button (× on theme cards)
export const themeCloseButton = style({
  position: 'absolute',
  top: '4px',
  right: '4px',
  width: '18px',
  height: '18px',
  borderRadius: '50%',
  background: '#F3F4F6',
  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  zIndex: 10,
});

// Confirm popup overlay
export const confirmOverlay = style({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(255, 255, 255, 0.8)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1001,
});

// Confirm popup modal card
export const confirmModal = style({
  backgroundColor: 'white',
  padding: '24px',
  borderRadius: '8px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
  minWidth: '300px',
  textAlign: 'center',
});

export const confirmModalWide = style({
  backgroundColor: 'white',
  padding: '24px',
  borderRadius: '8px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
  minWidth: '320px',
  textAlign: 'center',
});

export const confirmTitle = style({
  margin: '0 0 16px 0',
  fontSize: '16px',
  fontWeight: '600',
  color: '#111827',
});

export const confirmText = style({
  margin: '0 0 24px 0',
  fontSize: '14px',
  color: '#666',
});

export const confirmActions = style({
  display: 'flex',
  gap: '12px',
  justifyContent: 'center',
});

// Body section in fonts panel
export const bodySection = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
});

export const fontBodyTitle = style({
  fontSize: '12px',
  fontWeight: '600',
  margin: '0 0 8px 0',
  color: '#1A1A1A',
});

export const bodyFontControlsGroup = style({
  display: 'flex',
  gap: '12px',
});

export const bodyFontSelectWrapper = style({
  position: 'relative',
  width: '88px',
});

export const bodyFontSelect = style({
  width: '88px',
  height: '30px',
  padding: '7px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  appearance: 'none',
  backgroundColor: 'white',
  fontSize: '12px',
});

export const bodySizeSelectWrapper = style({
  position: 'relative',
  width: '56px',
});

export const bodySizeSelect = style({
  width: '56px',
  height: '30px',
  padding: '7px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  appearance: 'none',
  backgroundColor: 'white',
  fontSize: '12px',
});

export const bodySelectDropdownIcon = style({
  position: 'absolute',
  right: '8px',
  top: '50%',
  transform: 'translateY(-50%)',
  pointerEvents: 'none',
});

export const bodyColorSection = style({
  marginTop: '16px',
});

export const bodyColorLabel = style({
  fontSize: '12px',
  fontWeight: '500',
  color: '#1A1A1A',
  display: 'block',
});

export const bodyColorInputWrapper = style({
  position: 'relative',
  width: '136px',
});

export const bodyColorInput = style({
  width: '136px',
  height: '32px',
  padding: '8px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '12px',
  backgroundColor: 'white',
});

export const bodyColorSquare = style({
  position: 'absolute',
  right: '12px',
  top: '50%',
  transform: 'translateY(-50%)',
  width: '12px',
  height: '12px',
  borderRadius: '3px',
  border: '1px solid #D1D5DB',
  cursor: 'pointer',
});