import { style } from '@vanilla-extract/css'

export const container = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '16px 0px',  // Remove horizontal padding to allow full width
  minHeight: '100px',
  width: '100%',  // Ensure full width
})

export const message = style({
  backgroundColor: '#DF31271F',  // Background color from the image
  borderRadius: '4px',
  padding: '16px 8px',
  textAlign: 'center',
  width: '638px',
  height: '72px',
  margin: '0 0px',  // Add some margin for mobile spacing
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
})

export const mainText = style({
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#1F2937',
  marginBottom: '4px',
  lineHeight: '1.4',
})

export const subText = style({
  fontSize: '12px',
  fontWeight: 'normal',
  color: '#6B7280',
  lineHeight: '1.4',
})