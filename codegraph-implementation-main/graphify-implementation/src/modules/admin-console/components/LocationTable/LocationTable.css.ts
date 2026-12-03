import { style } from '@vanilla-extract/css';
// import { theme } from '@nevioservicecenter/design-system'; // Commented out due to missing export

/**
 * LocationTable Component Styles
 * Using vanilla-extract for consistent styling with design tokens
 * Note: Using direct values temporarily due to theme export issue
 */

export const locationContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px', // theme.spacing.md
  backgroundColor: '#ffffff', // theme.colors.background.primary
  borderRadius: '4px' // theme.borderRadius.md
});

export const uploadStatusSuccess = style({
  color: '#1976d2', // theme.colors.primary.main
  backgroundColor: '#e3f2fd', // theme.colors.background.info
  padding: '16px', // theme.spacing.md
  borderRadius: '4px', // theme.borderRadius.sm
  marginBottom: '16px', // theme.spacing.md
  border: '1px solid #bbdefb' // theme.colors.border.info
});

export const uploadStatusError = style({
  color: '#d32f2f', // theme.colors.status.error
  backgroundColor: '#ffebee', // theme.colors.background.error
  padding: '16px', // theme.spacing.md
  borderRadius: '4px', // theme.borderRadius.sm
  marginBottom: '16px', // theme.spacing.md
  border: '1px solid #f44336' // theme.colors.status.error
});

export const hiddenFileInput = style({
  display: 'none'
});