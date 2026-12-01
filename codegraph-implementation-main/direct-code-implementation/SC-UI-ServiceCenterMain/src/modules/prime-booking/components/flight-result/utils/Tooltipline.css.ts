import { style } from '@vanilla-extract/css'
import { designTokens } from '../../../../../styles/design-tokens'

export const tooltipLineContainer = style({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  height: '60px',
  width: '100%',
  justifyContent: 'space-between'
})

export const topDot = style({
  width: '0.5rem',
  height: '0.5rem',
  backgroundColor: designTokens.colors.text?.primary || '#000000',
  borderRadius: '50%',
  position: 'relative',
  zIndex: 2,
  marginBottom: '0'
})

export const connectingLine = style({
  width: '2px',
  backgroundColor: designTokens.colors.text?.primary || '#000000',
  height: '100%',
  position: 'absolute',
  top: '0',
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 1
})

export const bottomDot = style({
  width: '0.5rem',
  height: '0.5rem',
  backgroundColor: designTokens.colors.text?.primary || '#000000',
  borderRadius: '50%',
  position: 'relative',
  zIndex: 2,
  marginTop: '0'
})

export const lastBottomDot = style({
  width: '0.5rem',
  height: '0.5rem',
  backgroundColor: designTokens.colors.text?.primary || '#000000',
  borderRadius: '50%',
  position: 'absolute',
  bottom: '0',
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 2
})