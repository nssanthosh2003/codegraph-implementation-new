import { themeVars } from '@nevioservicecenter/design-system/theme';
import { style } from '@vanilla-extract/css';
import { recipe } from '@vanilla-extract/recipes';

export const sidebarContainer = recipe({
  base: {
    backgroundColor: themeVars.color.primary3,
    borderRight: '1px solid #e2e8f0',
    padding: '0',
    height: '100%',
  },
  variants: {
    isCollapsed: {
      true: {
        width: "40px"
      },
      false: {
        width: "198px"
      }
    }
  }
});

export const modulesHeaderTab = style({
  display: 'flex',
  color: themeVars.color.body
})

export const modulesHeader = recipe({
  base: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: themeVars.color.body,
    letterSpacing: '0.05em',
    padding: '4px',
    height: '35px',
    marginLeft: '6px'
  },
  variants: {
    isCollapsed: {
      true: {
        display: 'none'
      }
    }
  }
});

export const menuList = recipe({
  base: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  variants: {
    isCollapsed: {
      true: {
        display: 'none'
      }
    }
  }
});

export const menuContainer = style({
  padding: '10px',
  height: '100%',
  overflow: 'auto',
  // Hide scrollbars cross-browser
  scrollbarWidth: 'none', // Firefox
  msOverflowStyle: 'none', // IE/Edge
  '::-webkit-scrollbar': {
    display: 'none', // Chrome/Safari/Webkit
  },
});

export const menuItem = style({
  cursor: 'pointer',
  fontSize: '12px',
  color: themeVars.color.body,
  fontWeight: 'normal',
  height: '35px',
  padding: '8px',
  borderLeft: '3px solid transparent',
  borderRadius: '6px',
  ':hover': {
    opacity: '80%'
  },
});

export const menuItemActive = style({
  backgroundColor: themeVars.color.primary2,
  color: themeVars.color.body,
  fontWeight: 'bold',
  height: '35px',
  padding: '8px',
  borderRadius: '6px'
});

export const menuItemWithSeparator = style({
  position: 'relative',
  marginBottom: '8px',
  '::after': {
    content: '""',
    position: 'absolute',
    bottom: '-8px',
    left: '0',
    right: '0',
    height: '1px',
    backgroundColor: themeVars.color.primary2,
  }
});

export const menuItemAfterSeparator = style({
  marginTop: '18px',
});