import { style, globalStyle } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'

// ============================================
// BASE WRAPPER - Always transparent to layout
// ============================================
export const visibilityWrapper = recipe({
  base: {
    display: 'contents'
  },
  variants: {
    disabled: {
      true: {},
      false: {}
    }
  },
  defaultVariants: {
    disabled: false
  }
})

// ============================================
// COMPONENT DISABLED STYLES
// Greyed out with opacity + not-allowed cursor
// ============================================
export const disabledComponent = style({
  display: 'contents',
  cursor: 'not-allowed'
})

// Grey out direct children
globalStyle(`${disabledComponent} > *`, {
  opacity: '0.5',
  filter: 'grayscale(0.4)',
  userSelect: 'none',
  cursor: 'not-allowed',
  position: 'relative'
})

// Keep pointer-events auto on all descendants so the not-allowed cursor is visible
// Actual click blocking is handled by onClickCapture in the wrapper
globalStyle(`${disabledComponent} *`, {
  cursor: 'not-allowed !important',
  pointerEvents: 'auto'
})

// Block clicks on inputs/selects/textareas (no JS handler needed for these)
globalStyle(`${disabledComponent} input, ${disabledComponent} select, ${disabledComponent} textarea`, {
  pointerEvents: 'none',
  backgroundColor: '#f5f5f5',
  color: '#999999',
  borderColor: '#d0d0d0',
  cursor: 'not-allowed'
})

// Buttons: keep pointer events for cursor, clicks blocked via JS capture handler
globalStyle(`${disabledComponent} button`, {
  position: 'relative',
  pointerEvents: 'auto',
  color: '#999999',
  cursor: 'not-allowed'
})

// Suppress hover/focus/active effects on buttons inside disabled components
globalStyle(`${disabledComponent} button:hover, ${disabledComponent} button:focus, ${disabledComponent} button:active`, {
  transform: 'none !important',
  boxShadow: 'none !important',
  background: 'transparent !important',
  backgroundColor: 'transparent !important',
  color: '#999999 !important',
  borderColor: 'transparent !important',
  opacity: '1 !important'
})

// Disable hover effects on all elements inside buttons
globalStyle(`${disabledComponent} button:hover *, ${disabledComponent} button:focus *, ${disabledComponent} button:active *`, {
  color: '#999999 !important',
  background: 'transparent !important',
  backgroundColor: 'transparent !important',
  opacity: '1 !important'
})

// ============================================
// FIELD DISABLED STYLES
// Greyed out with opacity, not-allowed cursor
// ============================================
export const disabledField = style({
  display: 'contents'
})

// Apply disabled visual styles to field children
globalStyle(`${disabledField} > *`, {
  opacity: '0.5',
  filter: 'grayscale(0.4)',
  userSelect: 'none',
  cursor: 'not-allowed',
  position: 'relative'
})

// Ensure all nested elements have not-allowed cursor and block clicks
globalStyle(`${disabledField} *`, {
  cursor: 'not-allowed !important',
  pointerEvents: 'auto'
})

// Block click events on form input elements
globalStyle(`${disabledField} input, ${disabledField} select, ${disabledField} textarea`, {
  pointerEvents: 'none'
})

// For buttons: keep pointer events for cursor display, clicks blocked via JS
globalStyle(`${disabledField} button`, {
  position: 'relative',
  pointerEvents: 'auto',
  color: '#999999',
  cursor: 'not-allowed'
})

// Ensure inputs show disabled styling
globalStyle(`${disabledField} input, ${disabledField} select, ${disabledField} textarea`, {
  backgroundColor: '#f5f5f5',
  color: '#999999',
  borderColor: '#d0d0d0',
  cursor: 'not-allowed'
})

// Disable all hover/focus effects on buttons
globalStyle(`${disabledField} button:hover, ${disabledField} button:focus, ${disabledField} button:active`, {
  transform: 'none !important',
  boxShadow: 'none !important',
  background: 'transparent !important',
  backgroundColor: 'transparent !important',
  color: '#999999 !important',
  borderColor: 'transparent !important',
  opacity: '1 !important'
})

// Disable hover effects on all elements inside buttons
globalStyle(`${disabledField} button:hover *, ${disabledField} button:focus *, ${disabledField} button:active *`, {
  color: '#999999 !important',
  background: 'transparent !important',
  backgroundColor: 'transparent !important',
  opacity: '1 !important'
})

// Handle buttons with explicit backgrounds (non-transparent buttons)
globalStyle(`${disabledField} button:not([class*="tertiary"]):not([class*="ghost"]):not([class*="transparent"]):not([class*="link"])`, {
  borderColor: '#d0d0d0'
})

// ============================================
// CSS TOOLTIP for disabled fields only
// Using ::before pseudo-element for field-level tooltips
// ============================================

// Show tooltip on hover for direct children
globalStyle(`${disabledField} > *::before`, {
  content: '"This feature is currently disabled"',
  position: 'absolute',
  bottom: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  backgroundColor: 'rgba(0, 0, 0, 0.8)',
  color: 'white',
  padding: '6px 10px',
  borderRadius: '4px',
  fontSize: '12px',
  whiteSpace: 'nowrap',
  opacity: 0,
  visibility: 'hidden',
  transition: 'opacity 0.2s, visibility 0.2s',
  zIndex: 1000,
  pointerEvents: 'none'
})

// Show tooltip on hover
globalStyle(`${disabledField} > *:hover::before`, {
  opacity: 1,
  visibility: 'visible'
})