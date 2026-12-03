import { style, globalStyle } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const filterRow = style({
	backgroundColor: themeVars.color.teritary,
})

export const filterTh = style({
	paddingTop: '6px',
	paddingBottom: '6px',
	paddingLeft: '6px',
	paddingRight: '1px',
	verticalAlign: 'middle',
	selectors: {
		'&:last-child': { borderRight: 'none' },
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
	paddingTop: '6px',
	paddingBottom: '6px',
	paddingLeft: '4px',
	paddingRight: '4px',
	fontSize: '11px',
	color: themeVars.color.body,
})

export const multiWrapper = style({
	position: 'relative',
	width: '100%',
})

export const multiControl = style({
	fontSize:'11px',
	display: 'flex',
	alignItems: 'center',
	backgroundColor: themeVars.color.teritary,
	borderRadius: '6px',
	border: '1px solid #DADADA',
	cursor: 'pointer',
	paddingRight: '8px',
	position: 'relative',
	paddingTop: '1px',
	paddingBottom: '1px',
})

export const tagsScroll = style({
	display: 'flex',
	flexDirection: 'row',
	flexWrap: 'nowrap',
	overflowX: 'auto',
	overflowY: 'hidden',
	gap: '4px',
	paddingTop: themeVars.spacing.small,
	paddingBottom: themeVars.spacing.small,
	paddingLeft: themeVars.spacing.small,
	flexGrow: 1,
	msOverflowStyle: 'none',
	scrollbarWidth: 'none',
	selectors: {
		'&::-webkit-scrollbar': { display: 'none' },
	},
})

export const multiPlaceholder = style({
	fontSize: themeVars.fontSize.medium,
	color: themeVars.color.body,
	whiteSpace: 'nowrap',
})

export const tag = style({
	display: 'inline-flex',
	alignItems: 'center',
	gap: '4px',
	backgroundColor: '#F0F0F0',
	borderRadius: '4px',
	paddingTop: '1px',
	paddingBottom: '1px',
	paddingLeft: '6px',
	paddingRight: '4px',
	fontSize: '9px',
	color: themeVars.color.body,
	whiteSpace: 'nowrap',
	flexShrink: 0,
})

export const tagClose = style({
	background: 'none',
	border: 'none',
	cursor: 'pointer',
	padding: '0',
	lineHeight: '1',
	fontSize: '14px',
	paddingBottom:'2px',
	color: '#555',
	':hover': { color: '#000' },
})

export const multiArrow = style({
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
})

export const multiDropdown = style({
	position: 'absolute',
	top: 'calc(100% + 2px)',
	left: '0',
	right: '0',
	backgroundColor: themeVars.color.teritary,
	border: '1px solid #DADADA',
	borderRadius: '6px',
	zIndex: 100,
	boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
	overflowY: 'auto',
	maxHeight: '200px',
})

export const multiDropdownOption = style({
	paddingTop: themeVars.spacing.small,
	paddingBottom: themeVars.spacing.small,
	paddingLeft: themeVars.spacing.small,
	paddingRight: themeVars.spacing.small,
	fontSize: themeVars.fontSize.small,
	cursor: 'pointer',
	':hover': { backgroundColor: '#F5F5F5' },
})


export const SummaryTypeSelect = style({
	paddingTop: '6px',
	paddingBottom: '6px',
	paddingLeft: '6px',
	paddingRight: '1px',
	verticalAlign: 'middle',
});

globalStyle(`${SummaryTypeSelect} button`, {
	width: '100%',
	minWidth: '0',
	marginLeft: '0',
});

globalStyle(`${SummaryTypeSelect} button + div`, {
	width: '100%',
	minWidth: '100%',
	marginLeft: '0',
	textAlign:'left',
	paddingRight:'15px'
});

export const clearFilterTh = style({
	paddingTop: '6px',
	paddingBottom: '6px',
	paddingLeft: '4px',
	paddingRight: '10px',
	verticalAlign: 'middle',
	whiteSpace: 'nowrap',
});


