import { style, globalStyle } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

// Root layout styles using the theme contract variables
export const rootLayout = style({
  fontFamily: themeVars.font.body,
  color: themeVars.color.body,
  backgroundColor: themeVars.color.teritary,
  minHeight: '100vh',
})

export const bodyLayout = style({
  margin: 0,
  padding: 0,
  backgroundColor: themeVars.color.teritary,
  color: themeVars.color.body,
  fontFamily: themeVars.font.body
})

// Main content container style
export const mainContainer = style({
  height: '100vh',
  overflow: 'hidden',
  backgroundColor: themeVars.color.teritary,
  fontFamily: themeVars.font.body
})

// Global styles for theme variables
globalStyle('html', {
  vars: themeVars,
})

globalStyle('h1,h2,h3',{
  fontFamily: themeVars.font.heading
})