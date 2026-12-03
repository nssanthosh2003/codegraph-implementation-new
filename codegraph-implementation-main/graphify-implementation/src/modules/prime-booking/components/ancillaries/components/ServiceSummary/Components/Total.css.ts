import { style } from '@vanilla-extract/css'

export const container = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	padding: '8px 8px',
	backgroundColor: '#FFFFFF',
	borderTop: '1px solid #F0F0F0',
	width: '100%',
	paddingRight: '0px',
	flexShrink: 0,
})

export const leftSection = style({
	display: 'flex',
	alignItems: 'center',
	gap: '16px',
})

export const text = style({
	fontSize: '13px',
	color: '#1A1A1A',
})

export const deleteButton = style({
	display: 'inline-flex',
	alignItems: 'center',
	gap: '6px',
	padding: '2px 4px',
	fontSize: '12px',
	color: '#DF3127',
	backgroundColor: 'transparent',
	border: '1px solid #DF3127',
	borderRadius: '4px',
	cursor: 'pointer',
	fontWeight: 550,
	':hover': {
		backgroundColor: '#FFEAEA',
	},
})

export const deleteButtonDisabled = style({
	display: 'inline-flex',
	alignItems: 'center',
	gap: '6px',
	padding: '2px 4px',
	fontSize: '12px',
	color: '#B3B3B3',
	backgroundColor: 'transparent',
	border: '1px solid #B3B3B3',
	borderRadius: '4px',
	cursor: 'not-allowed',
	fontWeight: 550,
	opacity: 0.6,
})

export const modifyInARDButton = style({
	display: 'inline-flex',
	alignItems: 'center',
	gap: '6px',
	padding: '2px 4px',
	fontSize: '12px',
	color: '#0C66E1',
	backgroundColor: 'transparent',
	border: '1px solid #0C66E1',
	borderRadius: '4px',
	cursor: 'pointer',
	fontWeight: 550,
	':hover': {
		backgroundColor: '#E6F0FF',
	},
})

export const buttonGroup = style({
	display: 'inline-flex',
	alignItems: 'center',
	gap: '8px',
	marginRight: '8px',
})
