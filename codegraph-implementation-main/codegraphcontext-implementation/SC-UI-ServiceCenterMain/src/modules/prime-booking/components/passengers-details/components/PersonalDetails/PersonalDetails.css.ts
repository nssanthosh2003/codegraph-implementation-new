import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const personalDetailsContainer = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
})

// export const sectionTitle = style({
//   fontSize: themeVars.fontSize.large,
//   fontWeight: '600',
//   color: themeVars.color.heading,
//   margin: 0
// })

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

// export const gridCol2 = style({
//   gridColumn: 'span 2',
//   '@media': {
//     'screen and (max-width: 768px)': {
//       gridColumn: 'span 1'
//     }
//   }
// })

// export const loyaltyGrid = style({
//   display: 'grid',
//   gridTemplateColumns: '1fr',
//   gap: '1rem',
//   '@media': {
//     'screen and (min-width: 768px)': {
//       gridTemplateColumns: 'repeat(5, 1fr)',
//     },
//   },
// })

// export const loyaltyTitle = style({
//   fontSize: themeVars.fontSize.medium,
//   fontWeight: '600',
//   color: themeVars.color.body,
//   margin: 0,
//   marginBottom: themeVars.spacing.small
// })

export const disabledWrapper = style({
    pointerEvents: 'none',
  opacity: 0.6,
})

export const InfantSelection = style({
  fontSize: '12px'
})
// export const fieldsGrid = style({
//   display: 'grid',
//   gridTemplateColumns: 'repeat(5, 1fr)',
//   gap: themeVars.spacing.medium,
//   width: '100%',
//   '@media': {
//     'screen and (max-width: 1200px)': {
//       gridTemplateColumns: 'repeat(3, 1fr)'
//     },
//     'screen and (max-width: 768px)': {
//       gridTemplateColumns: 'repeat(2, 1fr)'
//     },
//     'screen and (max-width: 480px)': {
//       gridTemplateColumns: '1fr'
//     }
//   }
// })
