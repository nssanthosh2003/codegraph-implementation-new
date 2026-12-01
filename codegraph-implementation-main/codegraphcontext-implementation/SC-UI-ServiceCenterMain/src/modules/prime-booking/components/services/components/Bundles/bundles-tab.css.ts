import { style } from '@vanilla-extract/css';

export const container = style({
  padding: '20px',
});

export const flightInfo = style({
  display: 'flex',
  gap: '20px',
  marginBottom: '20px',
  paddingBottom: '15px',
  borderBottom: '1px solid #e5e7eb',
});

export const flightLeg = style({
  fontSize: '14px',
  fontWeight: '500',
  color: '#374151',
});

export const bundleGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: '20px',
});

export const bundleCard = style({
  border: '1px solid #e5e7eb',
  borderRadius: '12px',
  padding: '20px',
  display: 'flex',
  flexDirection: 'column',
  background: '#ffffff',
});

export const bundleHeader = style({
  marginBottom: '20px',
});

export const bundleName = style({
  fontSize: '18px',
  fontWeight: '700',
  color: '#111827',
  margin: '0',
});

export const featureList = style({
  flex: '1',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  marginBottom: '24px',
});

export const feature = style({
  display: 'flex',
  gap: '12px',
});

export const featureIcon = style({
  width: '20px',
  height: '20px',
  borderRadius: '50%',
  background: '#10b981',
  color: '#ffffff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '12px',
  flexShrink: '0',
});

export const featureContent = style({
  flex: '1',
});

export const featureTitle = style({
  fontSize: '14px',
  fontWeight: '600',
  color: '#111827',
  marginBottom: '2px',
});

export const featureDescription = style({
  fontSize: '12px',
  color: '#6b7280',
  lineHeight: '1.5',
});

export const bundleFooter = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingTop: '20px',
  borderTop: '1px solid #e5e7eb',
});

export const bundlePrice = style({
  fontSize: '20px',
  fontWeight: '700',
  color: '#111827',
});

export const selectButton = style({
  padding: '8px 24px',
  background: '#ffffff',
  color: '#3b82f6',
  border: '1px solid #3b82f6',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.2s',
  ':hover': {
    background: '#eff6ff',
  },
});

export const selectButtonActive = style({
  padding: '8px 24px',
  background: '#3b82f6',
  color: '#ffffff',
  border: '1px solid #3b82f6',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '600',
  cursor: 'pointer',
});