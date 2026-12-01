import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'
import { SUMMARY_PANEL_HEIGHT } from '../../../utils/layout.constants'

export const fixedBox = style({
	background: themeVars.color.teritary,
	borderRadius: themeVars.border.radius,
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'stretch',
	justifyContent: 'flex-start',
	overflow: 'hidden',
	height: SUMMARY_PANEL_HEIGHT,
	minHeight: 0,
})

/** Inner column that lets the list absorb the leftover height. */
export const summaryInner = style({
	display: 'flex',
	flexDirection: 'column',
	flex: 1,
	minHeight: 0,
})

export const manageOrderToggleRow = style({
	display: 'flex',
	gap: themeVars.spacing.large,
	padding: `${themeVars.spacing.large} ${themeVars.spacing.large}`,
	borderBottom: `1px solid ${themeVars.color.primary3}`,
	flexShrink: 0,
})

export const manageOrderToggleButton = style({
	appearance: 'none',
	border: `1px solid ${themeVars.color.body}`,
	backgroundColor: themeVars.color.teritary,
	color: themeVars.color.body,
	fontFamily: themeVars.font.body,
	fontSize: themeVars.fontSize.medium,
	fontWeight: 600,
	padding: `${themeVars.spacing.medium} ${themeVars.spacing.medium}`,
	borderRadius: themeVars.border.radius,
	cursor: 'pointer',
})

export const manageOrderToggleButtonActive = style({
	backgroundColor: themeVars.color.primary2,
	borderColor: themeVars.color.primary2,
	color: themeVars.color.body,
})
