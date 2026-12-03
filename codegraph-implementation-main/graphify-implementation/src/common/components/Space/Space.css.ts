import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const container = style({
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderBottom: '1px solid #e5e7eb',
    height: '2rem',
    position: 'relative',
    zIndex: 1,
})

export const spaceTab = style({
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: themeVars.color.primary1,
    color: 'white',
    padding: '0.5rem 0.875rem',
    gap: '2.5rem'
})

export const spaceTabText = style({
    fontSize: themeVars.fontSize.medium,
    fontWeight: '500'
})

export const spaceTabCloseIcon = style({
    fontSize: themeVars.fontSize.medium,
    opacity: '80%',
    fontWeight: '500',
    cursor: 'default'
})

export const addSpaceIcon = style({
    padding: '0.5rem 0.4rem',
    color: '#1A1A1A',
    display: 'flex',
    alignItems: 'center',
    cursor:'default'
})

export const gap = style({
    flex: '1 1 0%'
})

export const iconGroup = style({
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 0.875rem',
})

export const icon = style({
    fontSize: themeVars.fontSize.medium,
    position: 'relative'
})


export const cartIconActive = style({
    position: 'relative',
    width: '22px',
    height: '22px',
    background: '#9FC6FF',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
})

export const bar = style({
    color: themeVars.color.mutedText,
    fontSize: '1rem'
})

export const cartBadge = style({
    position: 'absolute',
    top: '1px',
    right: '0px',
    backgroundColor: '#ef4444',
    color: 'white',
    fontSize: '0.5rem',
    borderRadius: '9999px',
    width: '0.75rem',
    height: '0.75rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
})
