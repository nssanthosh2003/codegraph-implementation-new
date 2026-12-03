import { style } from '@vanilla-extract/css'

export const backdrop = style({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 9999,
  padding: '1rem'
})

export const modalContentWrapper = style({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  '@media': {
    '(max-width: 768px)': {
      margin: '0.5rem',
      maxWidth: '95vw !important',
      maxHeight: '95vh !important'
    }
  }
})

export const header = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%'
})

export const title = style({
  fontSize: '1rem',
  fontWeight: '600',
  color: '#1a1a1a',
  margin: 0,
  lineHeight: '1.5'
})

export const closeButton = style({
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color: '#6b7280',
  padding: '0.25rem',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'color 0.2s ease, background-color 0.2s ease',
  
  ':hover': {
    color: '#374151',
    backgroundColor: '#f3f4f6'
  },
  
  ':focus': {
    outline: '2px solid #3b82f6',
    outlineOffset: '2px'
  }
})

export const body = style({
  flex: 1,
  overflow: 'auto',
  
  // Firefox scrollbar
  scrollbarWidth: 'thin',
  scrollbarColor: '#cbd5e1 #f1f5f9'
})