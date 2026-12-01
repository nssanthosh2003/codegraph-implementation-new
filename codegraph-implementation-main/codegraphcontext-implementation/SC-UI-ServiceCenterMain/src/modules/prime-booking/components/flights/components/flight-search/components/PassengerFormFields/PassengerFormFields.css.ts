import { style, globalStyle } from '@vanilla-extract/css'

export const counterWrapper = style({})

globalStyle(`${counterWrapper} button + span`, {
  padding: '0 8px',
})

globalStyle(`${counterWrapper} span + button`, {
  position: 'relative',
  bottom: '1px',
})
