import { keyframes, style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const tableShell = style({
	width: '100%',
	display: 'flex',
	flexDirection: 'column',
	flex: 1,
	minHeight: 0,
	position: 'relative',
})

/* Header lives outside the scrollport so the filter dropdowns are never clipped. */
export const tableHeaderWrapper = style({
	width: '100%',
	flexShrink: 0,
	position: 'relative',
	zIndex: 2,
})

export const tableWrapper = style({
	width: '100%',
	flex: 1,
	minHeight: 0,
	marginTop: '10px',
	overflowY: 'auto',
	overflowX: 'auto',
	overscrollBehavior: 'auto',
	position: 'relative',
	scrollbarWidth: 'none',
	msOverflowStyle: 'none',
	selectors: {
		'&::-webkit-scrollbar': {
			display: 'none',
		},
	},
})

export const deletePopupContainer = style({
	position: 'fixed',
	top: '310px',
	left: '45%',
	transform: 'translateX(-50%)',
	zIndex: 1100,
})

export const deletePopupCard = style({
	width: '313px',
	maxWidth: 'calc(100vw - 32px)',
	backgroundColor: '#FFFFFF',
	border: '1px solid #E2E8F0',
	borderRadius: '8px',
	padding: '18px 20px',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	gap: '12px',
	boxShadow: '0 12px 32px rgba(9, 30, 66, 0.24)',
})

export const deleteIconBox = style({
	width: '20px',
	height: '24px',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
})

export const deleteMessageText = style({
	fontFamily: themeVars.font.heading,
	margin: 0,
	textAlign: 'center',
	fontSize: "16px",
	fontWeight: '600',
	lineHeight: '1.45',
	color: themeVars.color.body,
})

export const deleteDetailsText = style({
	fontFamily: themeVars.font.body,
	margin: 0,
	textAlign: 'center',
	fontSize: "16px",
	fontWeight: '400',
	lineHeight: '1.4',
	color: '#1A1A1A',
	wordBreak: 'break-word',
})

export const deletePopupActions = style({
	width: '100%',
	display: 'flex',
	justifyContent: 'center',
	gap: '10px',
	paddingTop: '4px',
})

export const table = style({
	width: '100%',
	borderCollapse: 'collapse',
	tableLayout: 'fixed',
	backgroundColor: themeVars.color.teritary,
})

/* ── colgroup widths ── */
export const colCheckbox = style({ width: '40px' })
export const colName = style({ width: '24%' })
export const colService = style({ width: '19%' })
export const colCode = style({ width: '11%' })
export const colBound = style({ width: '18%' })
export const colFlight = style({ width: '13%' })
export const colPrice = style({ width: '11%' })
export const colAction = style({ width: '70px' })

/* ── th ── */
export const th = style({
	paddingTop: themeVars.spacing.small,
	paddingBottom: '10px',
	paddingLeft: '8px',
	textAlign: 'left',
	fontSize: '12px',
	fontWeight: '600',
	color: '#1A1A1A',
	whiteSpace: 'nowrap',
	userSelect: 'none',
	marginBottom: '20px',
	borderBottom: '2px solid #1A1A1A',
	verticalAlign: 'middle',
	position: 'relative',
	backgroundColor: themeVars.color.teritary,
	selectors: {
		'&::after': {
			content: '',
			position: 'absolute',
			right: '0',
			top: '10%',
			height: '60%',
			width: '0.5px',
			backgroundColor: '#DADADA',
		},
		'&:last-child::after': {
			display: 'none',
		},
	},
})

/* ── Inline filter row ── */
export const filterRow = style({
	backgroundColor: themeVars.color.teritary,
})

export const filterTh = style({
	paddingTop: '10px',
	paddingBottom: '10px',
	paddingLeft: '10px',
	paddingRight: '4px',
	// borderBottom: '2px solid #DADADA',
	// borderRight: '1px solid #DADADA',
	verticalAlign: 'middle',
	selectors: {
		'&:last-child': {
			borderRight: 'none',
		},
	},
})

export const dropdownWrapper = style({
	position: 'relative',
	width: '100%',
	backgroundColor: themeVars.color.teritary,
	borderRadius: '6px',
	border: '1px solid #DADADA',
	display: 'flex',
	alignItems: 'center',
	selectors: {
		'&::after': {
			content: '""',
			position: 'absolute',
			right: themeVars.spacing.small,
			top: '50%',
			transform: 'translateY(-50%)',
			pointerEvents: 'none',
			width: '0',
			height: '0',
			borderLeft: '4px solid transparent',
			borderRight: '4px solid transparent',
			borderTop: '5px solid #000532',
		},
	},
})

export const dropdownSelect = style({
	width: '100%',
	appearance: 'none',
	background: 'transparent',
	border: 'none',
	outline: 'none',
	cursor: 'pointer',
	paddingTop: themeVars.spacing.small,
	paddingBottom: themeVars.spacing.small,
	paddingLeft: themeVars.spacing.small,
	paddingRight: `calc(${themeVars.spacing.medium} + 8px)`,
	fontSize: themeVars.fontSize.small,
	color: themeVars.color.body,
})

export const sortIcon = style({
	all: 'unset',
	cursor: 'pointer',
	flexShrink: 0,
	color: themeVars.color.mutedText,
	// marginLeft: '4px',
	display: 'inline-flex',
	alignItems: 'center',
	transition: 'color 0.15s, transform 0.2s',
	':hover': {
		color: themeVars.color.body,
	},
})

export const sortIconActive = style({
	color: themeVars.color.body,
})

export const sortIconDesc = style({
	display: 'inline-flex',
	transform: 'rotate(180deg)',
})

/* ── header tr ── */
export const headerRow = style({
	backgroundColor: themeVars.color.teritary,
})

/* ── td ── */
export const td = style({
	paddingTop: themeVars.spacing.small,
	paddingBottom: themeVars.spacing.small,
	paddingLeft: '8px',
	paddingRight: '8px',
	borderBottom: '1px solid #DADADA',
	// borderRight: '1px solid #DADADA',
	verticalAlign: 'middle',
	selectors: {
		'&:last-child': {
			borderRight: 'none',
		},
	},
})

/* ── data tr ── */
export const dataRow = style({
	border: 'none',
	backgroundColor: themeVars.color.teritary,
	':hover': {
		backgroundColor: themeVars.color.primary3,
	},
})

export const checkboxInput = style({
	width: '16px',
	height: '16px',
	cursor: 'pointer',
	appearance: 'none',
	border: '1px solid #CCCCCC',
	borderRadius: '3px',
	display: 'block',
	margin: '0 auto',
	flexShrink: 0,
	transition: 'background-color 0.15s, border-color 0.15s',
	selectors: {
		'&:checked': {
			backgroundColor: themeVars.color.primary1,
			borderColor: themeVars.color.primary1,
			backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23ffffff' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' d='M3 8l3.5 3.5L13 4.5'/%3E%3C/svg%3E")`,
			backgroundRepeat: 'no-repeat',
			backgroundPosition: 'center',
			backgroundSize: '12px 12px',
		},
		'&:focus-visible': {
			outline: '2px solid  themeVars.color.primary3',
			outlineOffset: '2px',
		},
	},
})

export const nameCell = style({
	display: 'flex',
	flexDirection: 'column',
	gap: '2px',
	minWidth: 0,
})

/* Row used inside the Name th to align checkbox + label inline */
export const thNameCell = style({
	display: 'flex',
	alignItems: 'center',
	gap: '8px',
})

/* Row used inside the Name td to align checkbox + text block inline */
export const tdNameCell = style({
	display: 'flex',
	alignItems: 'center',
	gap: '15px',
	minWidth: 0,
	paddingLeft: '10px'
})

/* Fixed-width slot so the checkbox always reserves the same space,
   even when hidden — keeps Name text aligned across all rows */
export const checkboxSlot = style({
	width: '16px',
	flexShrink: 0,
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
})

/* Header-only variant: adds | left | right | pipe borders around the checkbox */
export const thCheckboxSlot = style({
	// width: '16px',
	flexShrink: 0,
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	borderLeft: '1px solid #DADADA',
	borderRight: '1px solid #DADADA',
	paddingLeft: '10px',
	paddingRight: '10px',
	alignSelf: 'stretch',
})

export const nameText = style({
	fontSize: themeVars.fontSize.small,
	fontWeight: '600',
	color: themeVars.color.body,
	lineHeight: '1.3',
	overflow: 'auto',
	// textOverflow: 'ellipsis',
	scrollbarWidth: 'none',
	whiteSpace: 'nowrap',
})

export const typeText = style({
	fontSize: '10px',
	color: themeVars.color.body,
	lineHeight: '1.3',
})

export const serviceCell = style({
	display: 'flex',
	flexDirection: 'column',
	gap: '2px',
	minWidth: 0,
})

export const serviceCategoryText = style({
	fontSize: '10px',
	fontWeight: '500',
	color: themeVars.color.body,
	lineHeight: '1.3',
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap',
})

export const serviceNameText = style({
	fontSize: '11px',
	color: '#1A1A1A',
	lineHeight: '1.3',
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap',
	fontWeight: '600',
})

export const codeLink = style({
	fontSize: themeVars.fontSize.medium,
	fontWeight: '500',
	color: '#1A1A1A',
	// textDecoration: 'underline',
	// cursor: 'default',
	// ':hover': {
	// 	opacity: 0.8,
	// },
})

export const boundPill = style({
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	paddingTop: '2px',
	paddingBottom: '2px',
	paddingLeft: '6px',
	paddingRight: '6px',
	border: `1px solid #0C66E1`,
	borderRadius: '9999px',
	fontSize: themeVars.fontSize.medium,
	fontWeight: '500',
	color: '#0C66E1',
	whiteSpace: 'nowrap',
})

export const flightText = style({
	fontSize: themeVars.fontSize.medium,
	color: themeVars.color.body,
	fontWeight: '400',
})

export const priceText = style({
	fontSize: themeVars.fontSize.medium,
	color: themeVars.color.body,
	fontWeight: '500',
	whiteSpace: 'nowrap',
})

export const pendingPrice = style({
	fontSize: themeVars.fontSize.medium,
	color: 'red',
	fontWeight: '500',
	whiteSpace: 'nowrap',
})

export const actionsCell = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: "flex-end",
	gap: themeVars.spacing.small,
})

export const actionButton = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	background: 'none',
	border: 'none',
	cursor: 'pointer',
	padding: '4px',
	borderRadius: themeVars.border.radius,
	':hover': {
		backgroundColor: 'themeVars.color.primary3',
	},
	':disabled': {
		opacity: '50%',
		cursor: 'not-allowed'
	}
})

/* ── Deleting row state ── */
export const deletingRow = style({
	opacity: 0.45,
	pointerEvents: 'none',
	transition: 'opacity 0.2s',
})

const spin = keyframes({
	'0%': { transform: 'rotate(0deg)' },
	'100%': { transform: 'rotate(360deg)' },
})

export const spinner = style({
	display: 'block',
	width: '14px',
	height: '14px',
	border: '2px solid #CCCCCC',
	borderTopColor: '#000532',
	borderRadius: '50%',
	flexShrink: 0,
	animationName: spin,
	animationDuration: '0.6s',
	animationTimingFunction: 'linear',
	animationIterationCount: 'infinite',
})

export const emptyMessage = style({
	padding: '40px 20px',
	textAlign: 'center',
	fontSize: themeVars.fontSize.medium,
	color: themeVars.color.mutedText,
	fontWeight: '500',
})


export const serviceHeading = style({
	display: 'flex',
	flexDirection: 'row',
	gap: '4px'
})

export const headingsItems = style({
	display: 'flex',
	flexDirection: 'row',
	gap: '4px'
})

export const codeHeading = style({
	display: 'flex',
	flexDirection: 'row',
	gap: '4px'
})

export const flightHeading = style({
	display: 'flex',
	flexDirection: 'row',
	gap: '4px'
})
export const headingBoundSegment = style({
	display: 'flex',
	flexDirection: 'row',
	gap: '4px',
	borderRight: '1px solid #DADADA'
})

export const priceHeading = style({
	display: 'flex',
	flexDirection: 'row',
	gap: '4px',
})

export const sortButtonHeader = style({
	paddingTop: '2px'
})
