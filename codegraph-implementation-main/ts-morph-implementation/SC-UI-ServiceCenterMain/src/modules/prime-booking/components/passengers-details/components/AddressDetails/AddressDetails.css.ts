import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const addressDetailsContainer = style({
  marginTop: '1rem',
})

export const sectionTitle = style({
 fontSize: '0.9rem',
  fontWeight: '500',
  color: '#1f2937',
  marginBottom: '0.5rem',
})

export const addressItemContainer = style({
marginBottom: '0.75rem',
})

export const gridContainer = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  gap: '1rem',
  '@media': {
    'screen and (max-width: 1200px)': {
      gridTemplateColumns: 'repeat(3, 1fr)',
    },
    'screen and (max-width: 768px)': {
      gridTemplateColumns: 'repeat(2, 1fr)',
    },
    'screen and (max-width: 480px)': {
      gridTemplateColumns: '1fr',
    },
  },
})

export const gridCol1 = style({
  gridColumn: 'span 1'
})

export const gridCol2 = style({
  gridColumn: 'span 2',
  '@media': {
    'screen and (max-width: 768px)': {
      gridColumn: 'span 1'
    }
  }
})

export const disabledWrapper = style({
  opacity: 0.6,
  pointerEvents: 'none',
  cursor: 'not-allowed'
})

export const removeButtonContainer = style({
display: 'flex', alignItems: 'flex-end', height: '100%', paddingBottom: '40px'
});

export const removeButton = style({
  marginTop:'1.3rem',
  padding: '0.5rem',
  color: '#dc2626',

  borderRadius: '0.375rem',
  transition: 'color 0.2s, background-color 0.2s',
  ':hover': {
    color: '#dc2626',
    backgroundColor: '#fef2f2',
  },
});

export const addButtonContainer = style({
  marginTop: '0.35rem',
  marginLeft: '0',
  display: 'flex',
  justifyContent: 'flex-start',
})

export const fieldsGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  gap: themeVars.spacing.medium,
  width: '100%',
  '@media': {
    'screen and (max-width: 1200px)': {
      gridTemplateColumns: 'repeat(3, 1fr)'
    },
    'screen and (max-width: 768px)': {
      gridTemplateColumns: 'repeat(2, 1fr)'
    },
    'screen and (max-width: 480px)': {
      gridTemplateColumns: '1fr'
    }
  }
})

export const postalCodeWithDeleteContainer = style({
  display: 'flex',
  gap: '0.5rem',
  alignItems: 'flex-end',
})

export const postalCodeFieldContainer = style({
  flex: '1',
  minWidth: '100px',
})

export const deleteButtonWrapper = style({
  paddingBottom: '60px',
})
