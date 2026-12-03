import { style } from '@vanilla-extract/css'
import { themeVars } from "@nevioservicecenter/design-system/theme"
import { designTokens } from '../../../../../../styles/design-tokens'

// Container styles
export const tooltipContainer = style({
  padding: '0',
  margin: '0',
  maxWidth: '24rem',
  fontSize: '14px',
  textAlign: 'left',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch'
})

// Header styles
export const headerContainer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: '0.75rem'
})

export const headerText = style({
  fontSize: '14px',
  fontWeight: '600', // heading fontWeight
  color: designTokens.colors.text?.primary || '#000000'
})

// Segment styles
export const segmentContainer = style({
  display: 'flex',
  flexDirection: 'column',
  marginBottom: '0rem'
})

export const segmentRow = style({
  display: 'grid',
  gridTemplateColumns: '1.8rem 1.5rem 1fr',
  gap: '0.1rem',
  alignItems: 'stretch',
  height: '60px',
  marginTop: '9px',
  marginBottom: '8px'
})

// Grid column styles
export const timeColumn = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  minWidth: '0.8rem',
  height: '60px',
  padding: '2px 0'
})

export const lineColumn = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'stretch',
  width: '2rem',
  height: '60px',
  position: 'relative'
})

export const detailsColumn = style({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  height: '60px',
  padding: '2px 0',
  flex: 1,
  gap: '9px'
})

// Airport and flight info sections
export const topAirportSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px'
})

export const centerFlightSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  alignItems: 'flex-start',
  justifyContent: 'center'
})

export const bottomAirportSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px'
})

export const timeText = style({
  fontSize: '10px',
  fontWeight: '600',
  color: designTokens.colors.text?.primary || '#000000',
  textAlign: 'center',
  lineHeight: '1'
})

export const durationText = style({
  fontSize: '8px',
  color: designTokens.colors.text?.muted || '#666666',
  textAlign: 'center',
  fontWeight: '400',
  lineHeight: '1'
})

export const airportInfo = style({
  fontSize: '12px',
  color: designTokens.colors.text?.primary || '#000000',
  lineHeight: '1.2'
})

export const flightDetails = style({
  fontSize: '10px',
  color: designTokens.colors.text?.muted || '#666666',
  lineHeight: '1.2',
  display: 'flex',
  alignItems: 'center'
})

export const airportCode = style({
  fontWeight: '600'
})

// Layover row styles
export const layoverRow = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  width: '100%',
  marginTop: '9px',
  marginBottom: '8px'
})

export const layoverBox = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '24px',
  padding: '0 0.75rem',
  backgroundColor: themeVars.color.primary3,
  borderRadius: '4px',
  // border: `1px solid ${themeVars.color.secondary}`,
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#1A1A1A',
  maxWidth: 'fit-content'
})