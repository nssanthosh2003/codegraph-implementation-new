import { style } from '@vanilla-extract/css'

export const travelDocumentsContainer = style({
    display: 'flex',
    flexDirection: 'column',
})

export const sectionTitle = style({
     fontSize: '13px',
  fontWeight: 'bold',
  lineHeight:'18px',
    color: '#1A1A1A',
    marginBottom: '1rem',
    marginTop: '1rem',
})

export const labelWithIcon = style({
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '13px',
    fontWeight: '500',
    color: '#1A1A1A',
    marginBottom: '4px'
})

export const requiredAsterisk = style({
    color: '#dc2626',
    marginLeft: '2px'
})

export const labelIcon = style({
    marginLeft: '6px',
    display: 'inline-flex',
    alignItems: 'center',
    verticalAlign: 'middle'
})

export const contactItemContainer = style({
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    marginBottom: '0.25rem',
    marginTop: '0.4rem',
})

export const gridContainer = style({
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '1rem',
    '@media': {
        'screen and (min-width: 768px)': {
            gridTemplateColumns: 'repeat(5, 1fr)',
        },
    },
})

export const gridCol1 = style({
    '@media': {
        'screen and (min-width: 768px)': {
            gridColumn: 'span 1',
        },
    },
})

export const documentNumberWithDeleteContainer = style({
    display: 'flex',
    alignItems: 'flex-end',
    gap: '1rem',
    width: '100%'
})

export const documentNumberFieldContainer = style({
    flex: 1
})

export const removeButtonContainer = style({
    display: 'flex', 
    alignItems: 'flex-end', 
    height: '100%', 
    paddingBottom: '39px'
})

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
})

export const deleteButtonWrapper = style({
    display: 'flex',
    alignItems: 'center',
    height: '40px',
    paddingBottom: '3.5rem'
})

export const addButton = style({
    width: 'fit-content',
    marginLeft: '0.5rem',
    minWidth: 'auto',
    alignSelf: 'flex-start',
})

export const disabledWrapper = style({
    opacity: 0.5,
    pointerEvents: 'none',
})