import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

// Scrollable container for cards grid (do not change grid or card styles)
export const scrollableCardsContainer = style({
  flex: 1,
  overflowY: 'auto',
  maxHeight: 'calc(100vh - 180px)', // Adjust as needed for your header height
});

// Root layout - full width, no sidebar
export const root = style({
  display: 'flex',
  width: '100%',
  height: '100%',
  backgroundColor: themeVars.color.background,
  // Single column layout - no sidebar
});

// Main content - full width like Feature Mapping
export const main = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  height: '100vh',
  backgroundColor: themeVars.color.teritary,
  paddingTop: '23px',
  paddingLeft: '24px',
  paddingRight: '24px',
  paddingBottom: '23px',
  overflow: 'hidden', // Prevent main scroll
});

// Header with title and search
export const header = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  marginBottom: '24px',
});

export const headerTop = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});

export const headerRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '24px',
});

export const titleBlock = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

export const title = style({
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.large,
  fontWeight: 600,
  color: themeVars.color.body,
  margin: 0,
});

export const subtitle = style({
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'normal',
  color: themeVars.color.secondary,
  margin: 0,
});

export const addRoleButton = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '8px 16px',
  backgroundColor: themeVars.color.primary,
  color: themeVars.color.background,
  border: 'none',
  borderRadius: themeVars.border.radius,
  cursor: 'pointer',
  fontSize: themeVars.fontSize.large,
  fontWeight: '500',
  ':hover': {
    backgroundColor: themeVars.color.primaryHover,
  },
});

export const addNewRoleButton = style({
  width: '140px',
  height: '32px',
  borderRadius: '8px',
});

export const addRoleBtn = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '8px 16px',
  backgroundColor: themeVars.color.primary,
  color: themeVars.color.background,
  border: 'none',
  borderRadius: themeVars.border.radius,
  cursor: 'pointer',
  fontSize: themeVars.fontSize.large,
  fontWeight: '500',
  ':hover': {
    backgroundColor: themeVars.color.primaryHover,
  },
});

export const searchContainer = style({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  width: '100%',
});

export const searchSection = style({
  marginBottom: 0, // Remove bottom margin, let rolesHeader handle spacing
});

export const searchWrapper = style({
  position: 'relative',
  flex: 1,
  maxWidth: '400px',
});

export const searchInput = style({
  width: '100%',
  padding: '8px 12px 8px 36px',
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: themeVars.border.radius,
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.large,
  lineHeight: '19px',
  outline: 'none',
  selectors: {
    '&::placeholder': {
      fontFamily: themeVars.font.body,
      fontSize: themeVars.fontSize.large,
      lineHeight: '19px',
    },
  },
  ':focus': {
    borderColor: themeVars.color.primary,
  },
});

export const searchIcon = style({
  position: 'absolute',
  left: '12px',
  top: '50%',
  transform: 'translateY(-50%)',
  color: themeVars.color.secondary,
  pointerEvents: 'none',
});

export const rolesHeader = style({
  position: 'sticky',
  top: 0,
  backgroundColor: themeVars.color.teritary,
  zIndex: 10,
  marginTop: '16px',

  padding: '8px 0',
  paddingBottom: '12px', // 12px padding bottom below roles heading
  borderBottom: `1px solid transparent`, // Add invisible border for better separation
});

export const rolesTitle = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: 600,
  color: themeVars.color.heading,
  margin: 0,
});

// Scrollable wrapper for roles section
export const rolesWrapper = style({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  minHeight: 0,
  overflow: 'hidden',
});

// Content area with cards grid
export const content = style({
  flex: 1,
  overflowY: 'scroll',
  overflowX: 'hidden',
  backgroundColor: themeVars.color.teritary, // Same background as main section
  scrollbarWidth: 'none', // Firefox - hide scrollbar
  msOverflowStyle: 'none', // IE and Edge - hide scrollbar
  '::-webkit-scrollbar': {
    display: 'none', // Chrome, Safari, Opera - hide scrollbar
  },
});

export const grid = style({
  display: 'grid',
  backgroundColor: themeVars.color.teritary,
  gridTemplateColumns: 'repeat(auto-fill, minmax(386px, 1fr))', // Start from 386px
  gap: '14px', // 14px gap between cards
  paddingBottom: '32px', // Add bottom padding for scroll spacing
  '@media': {
    'screen and (max-width: 768px)': {
      gridTemplateColumns: '1fr',
    },
  },
});

export const cardGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(386px, 1fr))', // Start from 386px
  gap: '14px', // 14px gap between cards
  '@media': {
    'screen and (max-width: 768px)': {
      gridTemplateColumns: '1fr',
    },
  },
});

export const card = style({
  display: 'flex',
  margin: '5px',
  flexDirection: 'column',
  backgroundColor: themeVars.color.teritary,
  borderRadius: themeVars.border.radius,
  overflow: 'hidden',
  minWidth: '386px', // Minimum width 386px, responsive above this
  minHeight: '127px', // Changed from fixed height to minHeight for flexibility
  boxShadow: '1px 2px 2px 2px #00000014', // Box shadow without border
  position: 'relative', // For proper button positioning
});

export const cardHeader = style({
  padding: 0, // Remove padding since card has direct padding now
  border: 'none', // Remove border
});

export const roleLabel = style({
  position: 'absolute',
  top: '12px',
  right: '12px',
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'bold',
  color: '#1A1A1A4D',
  // textTransform: 'uppercase',
  letterSpacing: '0.5px'
});

export const cardTitle = style({
  fontSize: '16px',
  fontWeight: 600,
  color: themeVars.color.text,
  margin: 0,
  marginBottom: '12px', // 12px gap between role name and description
  textTransform: 'capitalize',
});

export const cardDescWrapper = style({
  position: 'relative',
});

export const cardDescCollapsed = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.secondary,
  margin: 0,
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  WebkitLineClamp: 1, // Show read-more after 1 line
  lineHeight: '20px',
  letterSpacing: '0.5px', // Added letter spacing
});

export const cardDescExpanded = style({
  fontSize: themeVars.fontSize.medium,
  color: themeVars.color.secondary,
  margin: 0,
  letterSpacing: '0.5px', // Added letter spacing
});

export const cardMore = style({
  color: themeVars.color.primary,
  textDecoration: 'none',
  fontSize: themeVars.fontSize.medium,
  ':hover': {
    textDecoration: 'underline',
  },
});

export const readMoreButton = style({
  background: 'none',
  border: 'none',
  color: themeVars.color.primary1, // Same as view button background color
  cursor: 'pointer',
  fontSize: themeVars.fontSize.medium,
  padding: 0,
  marginTop: '8px', // Gap between description and read more
  textDecoration: 'underline', // Default underline
  letterSpacing: '0.5px', // Added letter spacing
  ':hover': {
    textDecoration: 'none', // Hide underline on hover
  },
});

export const readMoreBtn = style({
  background: 'none',
  border: 'none',
  color: themeVars.color.primary1, // Same as view button background color
  cursor: 'pointer',
  fontSize: themeVars.fontSize.medium,
  padding: 0,
  marginTop: '8px', // Gap between description and read more
  textDecoration: 'underline', // Default underline
  letterSpacing: '0.5px', // Added letter spacing
  ':hover': {
    textDecoration: 'none', // Hide underline on hover
  },
});

export const cardContent = style({
  flex: 1,
  padding: '9px 12px 0 12px', // 9px top, 12px sides, no bottom (button handles bottom)
  display: 'flex',
  flexDirection: 'column',
});

export const cardButtonWrapper = style({
  display: 'flex',
  gap: '8px', // 8px gap between buttons
  alignItems: 'center',
  padding: '8px 12px 12px 12px', // 8px top gap, 12px sides, 12px bottom spacing
  marginTop: 'auto', // Push to bottom when card is taller than content
});

export const cardBtn = style({
  width: '100%',
  padding: '8px 16px',
  backgroundColor: 'transparent',
  color: themeVars.color.primary,
  border: `1px solid ${themeVars.color.primary}`,
  borderRadius: themeVars.border.radius,
  cursor: 'pointer',
  fontSize: themeVars.fontSize.large,
  fontWeight: '500',
  ':hover': {
    backgroundColor: themeVars.color.primary,
    color: themeVars.color.background,
  },
});

export const viewButton = style({
  width: '100%',
  padding: '8px 16px',
  backgroundColor: 'transparent',
  color: themeVars.color.primary,
  border: `1px solid ${themeVars.color.primary}`,
  borderRadius: themeVars.border.radius,
  cursor: 'pointer',
  fontSize: themeVars.fontSize.large,
  fontWeight: '500',
  ':hover': {
    backgroundColor: themeVars.color.primary,
    color: themeVars.color.background,
  },
});

// Add New Role Page Styles
export const addNewRolePage = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  height: 'calc(100vh - 36px)',
  backgroundColor: themeVars.color.teritary,
  paddingTop: '23px',
  paddingLeft: '24px',
  paddingRight: '24px',
  paddingBottom: '23px',
  overflow: 'hidden', // Prevent page scroll, let content handle it
});

export const addNewRoleHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  width: '100%',
});

export const backButtonContainer = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

export const backButton = style({
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
  display: 'flex',
  alignItems: 'center',
});

export const backArrowIcon = style({
  color: '#000000 !important',
  width: '20px !important',
  height: '20px !important',
});

export const addNewRoleTitle = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: 600,
  color: themeVars.color.body,
  margin: 0,
});

export const roleNameInput = style({
  fontSize: '16px',
  fontWeight: 600,
  color: themeVars.color.body,
  border: 'none', // Remove border
  background: 'transparent',
  outline: 'none',
  padding: '0px 0',
  margin: 0,
  width: 'auto',
  minWidth: '200px',
  selectors: {
    '&::placeholder': {
      color: '#9CA3AF',
      fontWeight: 400,
      opacity: 1,
    },
  },
});

export const required = style({
  color: '#DF3127',
  marginLeft: '0.2em',
});

export const headerActions = style({
  display: 'flex',
  alignItems: 'center',
  gap: '12px', // 12px gap between dropdown and save button
});

export const copyFromRoleContainer = style({
  display: 'flex',
  alignItems: 'center',
  width: '186px',
  height: '32px',
});

export const copyFromDropdown = style({
  width: '186px',
  height: '32px !important',
});

export const saveChangesBtnContainer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '32px',
  // Removed gap for direct placement
});

export const saveChangesBtn = style({
  padding: '6px 16px',
});

export const roleDescriptionSection = style({
  marginBottom: '16px',
  display: 'flex',
  alignItems: 'center',
  paddingLeft: '32px',
});

export const roleDescInput = style({
  fontSize: '14px',
  fontWeight: 400,
  color: themeVars.color.body,
  border: 'none',
  background: 'transparent',
  outline: 'none',
  padding: '0px 0',
  margin: 0,
  width: 'auto',
  minWidth: '200px',
  selectors: {
    '&::placeholder': {
      color: '#9CA3AF',
      fontWeight: 400,
      opacity: 1,
    },
  },
});

// ── Add New Role Form Section ────────────────────────────────────────────────

export const addNewRoleFormSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  marginBottom: '16px',
  width: '100%',
});

export const addNewRoleFormField = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

export const addNewRoleFieldLabel = style({
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'normal',
  color: themeVars.color.secondary,
  margin: 0,
});

export const charCountHint = style({
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.small,
  color: '#9CA3AF',
  textAlign: 'right',
  marginTop: '2px',
});

export const roleDescTextarea = style({
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.medium,
  fontWeight: 'normal',
  color: themeVars.color.body,
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: themeVars.border.radius,
  background: themeVars.color.background,
  outline: 'none',
  padding: '8px 12px',
  margin: 0,
  width: '100%',
  resize: 'vertical',
  lineHeight: '1.5',
  selectors: {
    '&::placeholder': {
      color: '#9CA3AF',
      fontWeight: 'normal',
      opacity: 1,
    },
    '&:focus': {
      borderColor: themeVars.color.primary,
    },
  },
});

export const featureSearchSection = style({
  marginBottom: '16px',
});

export const featureMappingSection = style({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  overflow: 'hidden',
  width: '100%',
});

export const tableHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  height: '36px', // Match feature mapping
  padding: `0 ${themeVars.spacing.medium}`, // Match feature mapping
  borderBottom: '2px solid #000000', // Match feature mapping
  fontFamily: 'Roboto, sans-serif',
  fontSize: '14px',
  fontWeight: '500',
  // Remove background color and border radius to match feature mapping
});

export const enableHeader = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0px',
  marginRight: themeVars.spacing.medium, // Match feature mapping
});

export const headerIcon = style({
  padding: '4px',
  borderLeft: `1px solid ${themeVars.border.color}`,
  borderRight: `1px solid ${themeVars.border.color}`,
  cursor: 'pointer',
  minWidth: '24px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

export const featureNameHeader = style({
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

export const columnHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

export const actionColumnHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  textAlign: 'center',
  width: '170px', // Match the data row checkbox section width
  gap: '4px',
  flexDirection: 'row',
  borderLeft: `1px solid ${themeVars.border.color}`,
  paddingRight: themeVars.spacing.medium, // Match data row padding
  paddingLeft: '10px',
});

export const infoIcon = style({
  color: themeVars.color.secondary,
  cursor: 'pointer',
  position: 'relative',
  display: 'inline-flex',
  selectors: {
    '&[data-tooltip]:hover::before': {
      content: 'attr(data-tooltip)',
      position: 'absolute',
      top: 'calc(100% + 10px)',
      right: '0',
      backgroundColor: '#1a1a2e',
      color: '#fff',
      padding: '8px 12px',
      borderRadius: '4px',
      whiteSpace: 'normal',
      width: '200px',
      fontSize: '12px',
      zIndex: 1000,
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
      textAlign: 'left',
      lineHeight: '1.4',
    },
    '&[data-tooltip]:hover::after': {
      content: '""',
      position: 'absolute',
      top: 'calc(100% + 4px)',
      right: '8px',
      border: '6px solid transparent',
      borderBottomColor: '#1a1a2e',
      zIndex: 1000,
    },
  },
});

export const headerText = style({
  fontFamily: themeVars.font.body,
  fontSize: themeVars.fontSize.large,
  fontWeight: 'bold',
  color: themeVars.color.body,
  letterSpacing: '0.5px',
});

export const featuresContainer = style({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  overflow: 'auto',
  paddingBottom: '16px',
  scrollbarWidth: 'none', /* Firefox */
  msOverflowStyle: 'none', /* IE and Edge */

  /* Hide scrollbar for Chrome, Safari and Opera */
  '::-webkit-scrollbar': {
    display: 'none'
  }
});

export const loadingState = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '40px',
  color: themeVars.color.secondary,
});

export const errorText = style({
  color: '#ef4444',
  margin: 0,
  marginBottom: '8px',
});

export const emptyText = style({
  color: themeVars.color.secondary,
  margin: 0,
  marginBottom: '8px',
});

export const retryButton = style({
  background: 'none',
  border: 'none',
  color: themeVars.color.primary1,
  cursor: 'pointer',
  textDecoration: 'underline',
  ':hover': {
    color: themeVars.color.primary2,
  },
});

// Loading and empty states
export const loadingContainer = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  height: '200px',
});

export const emptyState = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '200px',
  color: themeVars.color.secondary,
  fontSize: '14px',
});

export const errorState = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '200px',
  color: '#ef4444',
  fontSize: '14px',
});

// Feature rendering styles for Add New Role
export const featureRow = style({
  display: 'grid',
  gridTemplateColumns: '40px 1fr 80px 80px', // Toggle, Name, Show, Disable
  alignItems: 'center',
  padding: '8px 0',
  borderBottom: '1px solid #f0f0f0',
  minHeight: '40px',
});

export const toggleColumn = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
});

export const toggleButton = style({
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '24px',
  height: '24px',
  borderRadius: '4px',
  ':hover': {
    backgroundColor: '#f0f0f0',
  },
});

export const featureNameColumn = style({
  display: 'flex',
  alignItems: 'center',
  paddingLeft: '8px',
});

export const featureName = style({
  fontSize: '14px',
  color: themeVars.color.body,
  fontWeight: '500',
});

export const actionColumn = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
});

export const checkbox = style({
  width: '16px',
  height: '16px',
  cursor: 'pointer',
  accentColor: themeVars.color.primary1,
});

export const addNewRoleActions = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '16px',
  marginTop: '24px',
  paddingTop: '24px',
  borderTop: `1px solid ${themeVars.border.color}`,
});

export const addNewRoleButtonInner = style({
  gap: '8px',
  display:"flex",
  alignItems:"center",
  justifyContent:"center",
  alignContent:"center"
});

export const rolesGridLoading = style({
  gridColumn: '1 / -1',
  textAlign: 'center',
  padding: '40px',
});

export const rolesGridError = style({
  gridColumn: '1 / -1',
  textAlign: 'center',
  padding: '40px',
  color: '#ff0000',
});

export const retryLink = style({
  textDecoration: 'underline',
  background: 'none',
  border: 'none',
  color: '#0066cc',
  cursor: 'pointer',
});

export const rolesGridEmpty = style({
  gridColumn: '1 / -1',
  textAlign: 'center',
  padding: '40px',
  color: '#666',
});