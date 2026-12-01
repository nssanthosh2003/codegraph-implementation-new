import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'
import { calc } from '@vanilla-extract/css-utils'

export const container = style({
  display: 'flex',
  alignItems: 'center',
  backgroundColor: '#F2F2F2',
  // borderTop: '1px solid #CCCCCC',
  // borderBottom: '1px solid #CCCCCC',
  padding: '0.6rem 0.8rem',
  overflow: 'hidden',
})

export const stepButton = style({
  display: 'flex',
  alignItems: 'center',
  gap: themeVars.spacing.small,
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: 0,
  selectors: {
    '&:disabled': {
      cursor: 'not-allowed'
    }
  }
})

const circleBase = style({
  width: '14px',
  height: '14px',
  borderRadius: '50%',
//   border: '1.5px solid',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '7px',
  flexShrink: 0,
  lineHeight: 1
})

export const circleActive = style([circleBase, {
  borderColor: themeVars.color.primary1,
  border: '1.5px solid',
  backgroundColor: 'transparent',
  color: themeVars.color.primary1
}])

export const circleCompleted = style([circleBase, {
  borderColor: themeVars.color.primary1,
  border: '1.5px solid',
  backgroundColor: themeVars.color.primary1,
  color: '#ffffff'
}])

export const circleEnabled = style([circleBase, {
  borderColor: themeVars.color.mutedText,
  border: '1.5px solid',
  backgroundColor: 'transparent',
  color: themeVars.color.mutedText
}])

export const circleDisabled = style([circleBase, {
  borderColor: themeVars.color.mutedText,
  backgroundColor: '#7c7878  ',
  color: themeVars.color.mutedText,
  opacity: 0.4
}])

const labelBase = style({
  fontStyle: 'normal',
  fontWeight: 'bold',
  fontSize: '12px',
  lineHeight: '20px',
  fontFamily: themeVars.font.body,
  color: '#1A1A1A',
  opacity: 1
})

export const labelActive = style([labelBase, {
  color: '#1A1A1A'
}])

export const labelEnabled = style([labelBase, {
  color: '#1A1A1A'
}])

export const labelDisabled = style([labelBase, {
  color: '#1A1A1A',
  opacity: 0.2
}])

export const connectorLine = style({
  width: '24px',
  height: '1px',
  backgroundColor: themeVars.border.color,
  flexShrink: 0,
  margin: `0 ${themeVars.spacing.small}`
})
