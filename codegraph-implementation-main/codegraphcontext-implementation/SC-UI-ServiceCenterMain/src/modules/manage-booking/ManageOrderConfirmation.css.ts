import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const container = style({
    backgroundColor: themeVars.color.background,
    borderRadius: themeVars.border.radius,
    paddingTop: 0,
    paddingLeft: 0,
    paddingRight: themeVars.spacing.small,
    display: 'flex',
    flexDirection: 'column',
    height: '80vh'
});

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
    borderTop: `1px solid ${themeVars.border.color}`,
    marginTop: themeVars.spacing.medium,
    '@media': {
        'screen and (min-width: 1024px)': {
            borderTop: 'none',
            marginTop: 0
        }
    }
});

export const cartSidebarWrapper = style({
    width: '20.46vw',
    flexShrink: 0,
    borderTop: `1px solid ${themeVars.border.color}`,
    marginTop: themeVars.spacing.medium,
    '@media': {
        'screen and (min-width: 1024px)': {
            borderTop: 'none',
            marginTop: 0
        }
    }
});

export const cartWrapper = style({
    height: '100%',
    boxShadow: '-2px 0 12px rgba(0, 0, 0, 0.08)',
    borderRadius: '8px',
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

export const headerRow = style({
    display: 'flex',
    paddingTop:'2px',
    alignItems: 'start',
    gap: themeVars.spacing.xsmall,
    flexWrap: 'nowrap'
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

export const breadcrumb = style({
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    padding: `${themeVars.spacing.small} ${themeVars.spacing.medium}`,
    // fontSize: '12px',
    color: themeVars.color.neutral9,
});

export const breadcrumbButton = style({
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#000000',
    fontSize: '12px',
    padding: 0,
    selectors: {
        '&:hover': {
            textDecoration: 'underline',
        }
    }
});

export const breadcrumbSeparator = style({
    // paddingTop: '2.5px',
    color: themeVars.color.neutral9,
    userSelect: 'none',
});

export const breadcrumbCurrent = style({
    color: '#000000',
    fontSize: '12px',
    fontWeight: 'bold',
});
