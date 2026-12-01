import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const container = style({
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
})

export const text = style({
    fontSize: themeVars.fontSize.small,
    fontWeight: 'medium',
    color: themeVars.color.body,
    opacity: 0.5
})

export const tabs = style({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
    fontStyle: themeVars.font.body
})
