import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";
import { calc } from "@vanilla-extract/css-utils";

export const container = style({
    backgroundColor: themeVars.color.background,
    borderRadius: themeVars.border.radius,
    paddingTop: 0,
    paddingBottom: themeVars.spacing.large,
    paddingLeft: 0,
    paddingRight: themeVars.spacing.small,
    display: 'flex',
    flexDirection: 'column',
    gap: themeVars.spacing.medium,
    height: '80vh'
});

// Add proper responsive layout styles
export const responsiveLayout = style({
    display: 'flex',
    flexDirection: 'row',
    gap: 0,
    height: '100%',
    flex: 1,
    '@media': {
        'screen and (max-width: 1024px)': {
            flexDirection: 'column'
        }
    }
});

export const contentWrapper = style({
    flex: 1,
    minWidth: 0,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
});

export const sidebarWrapper = style({
    width: '20rem',
    flexShrink: 0,
    height: '100%',
    borderTop: `1px solid ${themeVars.border.color}`,
    marginTop: themeVars.spacing.medium,
    '@media': {
        'screen and (min-width: 1024px)': {
            borderTop: 'none',
            marginTop: 0
        }
    }
});

export const mainLayout = style({
    display: 'flex',
    position: 'relative',
    flex: 1,
    '@media': {
        'screen and (max-width: 1024px)': {
            flexDirection: 'column'
        }
    }
});

export const mobileLayout = style({
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    gap: themeVars.spacing.medium
});

export const contentArea = style({
    flex: 1,
    minWidth: 0,
    '@media': {
        'screen and (max-width: 1024px)': {
            paddingRight: 0
        }
    }
});

export const mobileContentArea = style({
    flex: 1,
    paddingRight: 0
});

export const stickyHeader = style({
    position: 'sticky',
    top: 0,
    zIndex: 20,
    backgroundColor: themeVars.color.background,
    
});

export const headerContent = style({
    padding: `${themeVars.spacing.medium} ${themeVars.spacing.medium}`,
    backgroundColor: themeVars.color.background,
    maxWidth: '100%',
    width: '100%',
    flex: '1 1 auto',
    '@media': {
        'screen and (max-width: 1200px)': {
            padding: `${themeVars.spacing.small} ${themeVars.spacing.small}`
        },
        'screen and (max-width: 768px)': {
            padding: `${themeVars.spacing.xsmall} ${themeVars.spacing.xsmall}`
        },
        'screen and (max-width: 480px)': {
            padding: `${themeVars.spacing.xsmall} ${themeVars.spacing.xxsmall}`
        }
    }
});





export const scrollableContent = style({
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden',
    paddingBottom: themeVars.spacing.xlarge,
    scrollBehavior: 'smooth',
    minHeight: 0
});

export const hideScrollbar = style({
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
    selectors: {
        '&::-webkit-scrollbar': {
            width: '0px',
            background: 'transparent'
        }
    }
});



export const sidebar = style({
    width: '320px',
    flexShrink: 0,
    position: 'relative',
    borderLeft: `1px solid ${themeVars.border.color}`,
    overflow: 'auto',
    '@media': {
        'screen and (max-width: 1024px)': {
            width: '100%',
            borderLeft: 'none',
            borderTop: `1px solid ${themeVars.border.color}`,
            marginTop: themeVars.spacing.medium
        }
    }
});

export const desktopSidebar = style({
    width: '320px',
    flexShrink: 0,
    position: 'relative',
    borderLeft: `1px solid ${themeVars.border.color}`,
    overflow: 'auto'
});

export const mobileSidebar = style({
    width: '100%',
    position: 'relative',
    borderLeft: 'none',
    borderTop: `1px solid ${themeVars.border.color}`,
    overflow: 'visible',
    marginTop: themeVars.spacing.medium
});

export const sidebarContent = style({
    height: '100%',
    padding: themeVars.spacing.medium,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
});

export const emptyState = style({
    textAlign: 'center',
    padding: `${themeVars.spacing.large} 0`,
    color: themeVars.color.mutedText
});

export const emptyStateTitle = style({
    fontSize: themeVars.fontSize.large,
    fontWeight: 500,
    marginBottom: themeVars.spacing.small
});