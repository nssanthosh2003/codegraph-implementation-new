import { themeVars } from '@nevioservicecenter/design-system/theme'
import { style } from '@vanilla-extract/css'

export const container = style({
	display: 'flex',
	alignItems: 'center',
	gap: '8px',
	flexWrap: 'wrap',
    background:'#F2F2F2',
    width:'100%',
    padding: '8px 6px',
    flexShrink: 0,
})

export const label = style({
	fontFamily: themeVars.font.heading,
	fontSize: '15px',
	fontWeight: 700,
	color: '#1A1A1A',
	whiteSpace: 'nowrap',
	flexShrink: 0,
})

export const badge = style({
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	paddingTop: '2px',
	paddingBottom: '2px',
	paddingLeft: '6px',
	paddingRight: '6px',
	backgroundColor: '#FFFFFF',
	color: '#1A1A1A',
	fontFamily: themeVars.font.body,
	fontSize: '12px',
	fontWeight: 500,
	borderRadius: '6px',
	// border: '1px solid #CCCCCC',
	// whiteSpace: 'nowrap',
})
