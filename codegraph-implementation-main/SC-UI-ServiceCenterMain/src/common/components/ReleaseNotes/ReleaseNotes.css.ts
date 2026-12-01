import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

/**
 * Release Notes Component Styles - Redesigned to match exact mockup
 */

export const container = style({
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: '#ffffff',
  position: 'relative'
})

export const layout = style({
  display: 'flex',
  height: '100%',
  overflow: 'hidden'
})

export const sidebar = style({
  width: '200px',
  backgroundColor: '#F8F9FA',
  borderRight: '1px solid #E5E7EB',
  padding: '20px 16px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px'
})

export const contentArea = style({
  flex: 1,
  padding: '40px',
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
  overflow: 'auto'
})

export const closeButton = style({
  position: 'absolute',
  top: '16px',
  right: '16px',
  background: 'none',
  border: 'none',
  fontSize: '24px',
  cursor: 'pointer',
  padding: '4px',
  color: '#9CA3AF',
  borderRadius: '4px',
  zIndex: 10,
  ':hover': {
    color: '#6B7280',
    backgroundColor: '#F3F4F6'
  }
})

export const versionTab = style({
  padding: '8px 16px',
  backgroundColor: '#4A90E2',
  color: '#ffffff',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '600',
  cursor: 'pointer',
  textAlign: 'left',
  ':hover': {
    backgroundColor: '#357ABD'
  }
})

export const activeTab = style({
  backgroundColor: '#2563EB',
  transform: 'scale(1.02)',
  boxShadow: '0 4px 8px rgba(37, 99, 235, 0.3)',
  
  ':hover': {
    backgroundColor: '#1D4ED8'
  }
})

export const title = style({
  fontSize: '28px',
  fontWeight: '700',
  color: '#1F2937',
  margin: 0
})

export const versionInfo = style({
  marginBottom: '32px'
})

export const versionTitle = style({
  fontSize: '20px',
  fontWeight: '600',
  color: '#1F2937',
  margin: 0,
  marginBottom: '8px'
})

export const versionDate = style({
  fontSize: '16px',
  color: '#6B7280',
  margin: 0
})

export const sectionsContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px'
})

export const section = style({
  marginBottom: '20px'
})

export const sectionTitle = style({
  fontSize: '18px',
  fontWeight: '600',
  color: '#1F2937',
  margin: '0 0 12px 0',
  display: 'flex',
  alignItems: 'center',
  gap: '8px'
})

export const sectionEmoji = style({
  fontSize: '20px',
  lineHeight: '1',
  display: 'inline-block'
})

export const sectionItems = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px'
})

export const featureItem = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '8px',
  marginBottom: '8px',
  lineHeight: '1.5'
})

export const featureDot = style({
  color: '#6B7280',
  fontSize: '16px',
  minWidth: '16px'
})

export const featureName = style({
  fontWeight: '600',
  color: '#1F2937'
})

export const featureDescription = style({
  color: '#4B5563'
})

export const loading = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '200px',
  fontSize: '16px',
  color: '#6B7280'
})

export const error = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '200px',
  fontSize: '16px',
  color: '#DC2626'
})

// Feature Availability Styles
export const featureAvailabilityContainer = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '20px',
  margin: '20px 0'
})

export const featureCategory = style({
  border: '1px solid #E5E7EB',
  borderRadius: '8px',
  padding: '16px',
  backgroundColor: '#F9FAFB'
})

export const categoryHeader = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginBottom: '12px',
  fontSize: '16px',
  fontWeight: '600',
  color: '#1F2937'
})

export const categoryEmoji = style({
  fontSize: '20px',
  lineHeight: '1'
})

export const featureList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px'
})

export const availabilityFeature = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '8px',
  padding: '8px 0'
})

export const featureIcon = style({
  fontSize: '16px',
  lineHeight: '1',
  marginTop: '2px',
  minWidth: '16px'
})

export const featureContent = style({
  flex: 1
})

export const availableFeature = style({
  color: '#059669'
})

export const redirectFeature = style({
  color: '#3B82F6',
  cursor: 'pointer',
  
  ':hover': {
    textDecoration: 'underline'
  }
})