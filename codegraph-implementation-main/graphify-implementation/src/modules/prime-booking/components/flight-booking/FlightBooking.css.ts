import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const scrollContainer = style({
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    minWidth: 0,
    overflow: 'hidden'
});

export const expandedScrollContainer = style({
    flex: '0 0 auto',
    height: 'calc(100vh - 150px)',
    minHeight: 0,
    minWidth: 0,
    overflowY: 'auto',
    overflowX: 'auto',
});

export const container = style({
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    boxSizing: 'border-box',
    overflow: 'hidden',
    borderRadius: `clamp(0rem,${themeVars.border.radius},0.5rem)`,
    backgroundColor: themeVars.color.teritary,
    border: '1px solid #CCCCCC',
    scrollbarWidth: 'none',
    minWidth: '900px',
});

export const expandedContainer = style([container, {
    flex: '0 0 auto',
    minHeight: 'auto',
    overflow: 'visible',
}]);

export const searchSection = style({
    flexShrink: 0,
});
