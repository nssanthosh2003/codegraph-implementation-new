import { style, styleVariants } from '@vanilla-extract/css';
import { recipe } from '@vanilla-extract/recipes';
import { themeVars } from "@nevioservicecenter/design-system/theme";
import { calc } from "@vanilla-extract/css-utils";

// Base styles
export const mobileMenuButton = style({
  display: 'none',
});

export const mobileOverlay = style({
  display: 'none',
});

export const sidebar = recipe({
  base: {
    borderRight: '1px solid #F1F5FD',
    display: 'flex',
    flexDirection: 'column',
    transition: 'all 0.3s ease',
    position: 'relative',
    zIndex: 40,
    height: '100%',
    backgroundColor: themeVars.color.primary3,
  },
  variants: {
    isMobileOpen: {
      true: {},
      false: {},
    },
    isCollapsed: {
      true: {
        width: '4vw',
        minWidth: '4vw',
      },
      false: {
        minWidth: '14vw',
      },
    },
  },
});

export const sidebarContent = style({
  padding: '0.8rem 0.5rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.15rem',
  flex: 1,
  overflowY: 'auto',
});

export const menuButton = recipe({
  base: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    paddingLeft: '0.75rem',
    paddingRight: '0.75rem',
    paddingTop: '0.625rem',
    paddingBottom: '0.625rem',
    textAlign: 'left',
    fontSize: '12px',
    fontWeight: 500,
    borderRadius: themeVars.border.radius,
    color: themeVars.color.body,
    height: '30px',
    ':disabled': {
      cursor: 'not-allowed',
      opacity: 0.5,
    },
    selectors: {
      '&:hover:not(:disabled)': {
        backgroundColor: themeVars.color.primary2,
      },
      '&:disabled:hover': {
        backgroundColor: 'transparent',
      },
    },
  },
  variants: {
    isActive: {
      true: {
        backgroundColor: themeVars.color.primary2,
        color: themeVars.color.body,
        selectors: {
          '&:hover:not(:disabled)': {
            backgroundColor: themeVars.color.primary2,
          },
        },
      },
      false: {},
    },
    isCollapsed: {
      true: {
        justifyContent: 'center',
        paddingLeft: '0.5rem',
        paddingRight: '0.5rem',
        width: '30px',
      },
      false: {
        justifyContent: 'space-between',
      },
    },
  },
});

export const menuItemContent = style({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
});

export const menuIcon = style({
  height: '0.8rem',
  width: '0.8rem',
  flexShrink: 0,
});

export const menuIconVariants = styleVariants({
  createOrder: {
    height: '1rem',
    width: '1rem',
    flexShrink: 0,
  },
  groupOrder: {
    height: '1rem',
    width: '1rem',
    flexShrink: 0,
  },
  manageOrder: {
    height: '1rem',
    width: '1rem',
    flexShrink: 0,
    transform: 'scaleX(-1)',
  },
  flightStatus: {
    height: '1rem',
    width: '1rem',
    flexShrink: 0,
  },
  tools: {
    height: '1rem',
    width: '1rem',
    flexShrink: 0,
  },
  aiMode: {
    height: '1rem',
    width: '1rem',
    flexShrink: 0,
  },
});

export const menuLabel = recipe({
  base: {
    fontSize: '12px',
    flex: 1,
  },
  variants: {
    isActive: {
      true: {
        fontWeight: 'bold',
      },
      false: {
        fontWeight: 'normal',
      },
    },
    isCollapsed: {
      true: {
        display: 'none',
      },
      false: {},
    },
  },
});

export const menuShortcut = recipe({
  base: {
    fontSize: '8px',
    fontWeight: 500,
    paddingLeft: '0.375rem',
    paddingRight: '0.375rem',
    paddingTop: '0.125rem',
    paddingBottom: '0.125rem',
    borderRadius: themeVars.border.radius,
    color: themeVars.color.primary1,
    marginLeft: '46px',
  },
  variants: {
    isCollapsed: {
      true: {
        display: 'none',
      },
      false: {},
    },
  },
});

export const divider = style({
  marginTop: "2px",
  borderTop: '1px solid #d1d5db',
});

export const collapseButton = style({
  display: 'flex',
  position: 'absolute',
  bottom: '1.8rem',
  right: '0.5rem',
  left: 'auto',
  top: 'auto',
  padding: '8px',
  borderRadius: themeVars.border.radius,
  cursor: 'pointer',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 9999,
  minWidth: '36px',
  minHeight: '36px',
  width: '36px',
  height: '36px',
  transition: 'all 0.2s ease',
  backgroundColor: themeVars.color.primary3,
  border: `1px solid ${themeVars.color.border}`,
  selectors: {
    '&:hover': {
      backgroundColor: themeVars.color.primary2,
    },
  },
});

export const collapseIcon = recipe({
  base: {
    transition: 'all 0.3s ease',
    color: themeVars.color.primary1,
    pointerEvents: 'none', // Prevent icon from blocking click events
  },
  variants: {
    isCollapsed: {
      true: {
        transform: 'rotate(0deg)',
      },
      false: {
        transform: 'rotate(180deg)',
      },
    },
  },
});

export const popupOverlay = style({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 9999,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

export const popupContent = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '20px',
  padding: '25px 14px 14px 14px',
  justifyContent: 'center'
});

export const popupTitle = style({
  margin: 0,
  fontSize: '18px',
  fontWeight: 500,
  textAlign: 'center',
});

export const popupMessage = style({
  margin: 0,
  fontSize: '14px',
  textAlign: 'center',
  padding: '0 6px'
});

export const popupButtons = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  width: '100%',
});

export const popupButtonOne = style({
  width: '100%',
  border: '1px solid themeVars.color.primary1',
  textAlign: 'center',
  backgroundColor: themeVars.color.primary1,
  color: 'white',
  fontSize:'12px',
  borderRadius: themeVars.border.radius,
  height: '27px'
});

export const popupButtonTwo = style({
  width: '100%',
  border: '1px solid #0c66e1',
  fontSize:'12px',
  borderRadius: themeVars.border.radius,
  height: '27px',
  color: themeVars.color.primary1
});



export const confirmOverlay = style({
  position: 'fixed',
  inset: 0,
  // backgroundColor: 'rgba(0, 0, 0, 0.35)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 9998,
  padding: '1rem',
});

export const confirmCard = style({
  width: '100%',
  maxWidth: '440px',
  backgroundColor: 'white',
  borderRadius: themeVars.border.radius,
  border: '1px solid #D7DFEA',
  boxShadow: '0 12px 32px rgba(0, 0, 0, 0.2)',
  padding: '1rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
});

export const confirmTitle = style({
  margin: 0,
  fontSize: '16px',
  fontWeight: 700,
  color: themeVars.color.body,
});

export const confirmMessage = style({
  margin: 0,
  fontSize: '13px',
  lineHeight: 1.4,
  color: themeVars.color.body,
});

export const confirmActions = style({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '0.5rem',
});

export const confirmSecondaryButton = style({
  border: '1px solid #C8D2E0',
  backgroundColor: themeVars.color.primary3,
  color: themeVars.color.body,
  borderRadius: themeVars.border.radius,
  padding: '0.45rem 0.9rem',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer',
});

export const confirmPrimaryButton = style({
  border: '1px solid transparent',
  backgroundColor: themeVars.color.primary1,
  color: themeVars.color.primary3,
  borderRadius: themeVars.border.radius,
  padding: '0.45rem 0.9rem',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer',
});