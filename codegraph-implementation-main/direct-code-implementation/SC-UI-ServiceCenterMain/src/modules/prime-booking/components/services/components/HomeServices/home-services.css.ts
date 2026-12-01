import { style } from '@vanilla-extract/css';
import { designTokens } from '../../../../styles/design-tokens'

export const container = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5rem',
  padding: '1rem',
  backgroundColor: designTokens.colors.background.white,
  borderRadius: designTokens.layout.borderRadius.lg,
  border: `1px solid ${designTokens.colors.border}`,
  width: '100%'
})

export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between'
})

export const title = style({
  fontSize: '12px',
  fontWeight: '600',
  color: designTokens.colors.text.primary,
  margin: 0
})

export const boundsGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
  gap: '2rem',
  width: '100%'
})

export const boundContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  padding: '8px 0 0 0'
})

export const boundHeader = style({
  marginBottom: '0.5rem'
})

export const boundTitle = style({
  fontSize: '10px',
  fontWeight: '500',
  color: designTokens.colors.text.muted,
  margin: 0
})

export const fareInfo = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '5px',
  marginBottom: 0
})

export const cabinClass = style({
  fontSize: '1.125rem',
  fontWeight: '600',
  color: designTokens.colors.text.primary
})

export const fareName = style({
  fontSize: '14px',
  fontWeight: '600',
  color: designTokens.colors.text.primary
})

export const servicesContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem'
})

export const serviceSection = style({
  border: 'none',
  borderRadius: 0,
  backgroundColor: 'transparent'
})

export const serviceHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0.75rem',
  cursor: 'pointer',
  backgroundColor: 'transparent',
  border: 'none',
  width: '100%',
  
  ':hover': {
    backgroundColor: '#f9fafb'
  }
})

export const serviceInfo = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  flex: 1
})

export const serviceIcon = style({
  fontSize: '1rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '24px',
  height: '24px'
})

export const serviceName = style({
  fontSize: '12px',
  fontWeight: '500',
  color: designTokens.colors.text.primary
})

export const serviceDetails = style({
  fontSize: '12px',
  color: designTokens.colors.text.muted,
  marginLeft: '0.5rem'
})

export const toggleIcon = style({
  color: designTokens.colors.text.gray[500],
  transition: 'transform 0.2s ease',
  
  selectors: {
    '&[data-expanded="true"]': {
      transform: 'rotate(180deg)'
    }
  }
})

export const passengerList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  paddingLeft: '2rem',
  paddingRight: '0.75rem',
  paddingBottom: '0.75rem'
})

export const passengerItem = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  padding: '0.25rem 0'
})

export const passengerName = style({
  fontSize: '0.875rem',
  color: designTokens.colors.text.primary,
  fontWeight: '500'
})

export const passengerBaggage = style({
  fontSize: '0.875rem',
  color: designTokens.colors.text.muted
})

export const buttonContainer = style({
  display: 'flex',
  justifyContent: 'flex-start',
  marginTop: '1rem'
})
