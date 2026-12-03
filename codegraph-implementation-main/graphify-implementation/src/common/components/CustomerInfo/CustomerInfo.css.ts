import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";
import { calc } from "@vanilla-extract/css-utils";

export const container = style({
    margin: '0.75rem',
    padding: '0.75rem',
    paddingRight: '0.3rem',
    backgroundColor: themeVars.color.primary3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1.5rem',
    fontSize: themeVars.fontSize.medium,
    // borderRadius: calc.multiply(themeVars.border.radius,2),
    borderRadius: '0.625rem',
    height: '2.125rem'
})

export const dataGroup = style({
    display: 'flex',
    alignItems: 'center',
    gap: '1.1rem',
    color: 'black',
    fontWeight: '500',
})

export const data = style({
    display: 'flex',
    alignItems: 'center',
    gap: '0.7rem',
})



export const button = style({
    display: 'flex',
    alignItems: 'center',
    color: 'white',
    gap: '0.5rem',
    backgroundColor: themeVars.color.primary1,
    borderRadius: themeVars.border.radius,
    padding: '0.2rem 0.438rem',
    fontSize: themeVars.fontSize.medium,
    cursor:'default'
})

export const callStatus = style({
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: 'black',
    fontWeight: '500',
    // marginRight: '0.75rem',
})

export const greenIndicator = style({
    width: '8px',
    height: '8px',
    backgroundColor: '#10B981',
    borderRadius: '50%',
    flexShrink: 0,
})

export const verticalLine = style({
    color: '#CCCCCC'
})

export const userName = style({
    fontWeight: 'bold',
    color: 'black',
})

export const mutedText = style({
    color: '#1A1A1AB3',
    opacity:'0.3'
})