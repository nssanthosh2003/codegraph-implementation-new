import { themeVars } from '@nevioservicecenter/design-system/theme';
import { style, keyframes } from '@vanilla-extract/css';

const fadeInLetter = keyframes({
  '0%': { opacity: 0 },
  '50%': { opacity: 1 },
  '100%': { opacity: 0 }
});

export const container = style({
  borderTop: '1px solid #e5e7eb',
  backgroundColor: themeVars.color.primary3,
  display: 'flex',
  flexDirection: 'column',
  width: '100%'
});

export const totalSection = style({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  padding: '0.75rem',
  alignItems: 'flex-start',
});

export const total = style({
  display: 'flex',
  width: '100%',
  justifyContent: 'space-between',
  fontSize: '1rem',
  fontWeight: '600',
  color: '#000000'
});

export const totalPrice = style({
  display: 'flex',
  alignItems: 'center'
});

export const infoIcon = style({
  color: themeVars.color.secondary,
  cursor: 'pointer',
  position: 'relative',
  display: 'inline-flex',
  selectors: {
    '&[data-tooltip]:hover::before': {
      content: 'attr(data-tooltip)',
      position: 'absolute',
      bottom: 'calc(100% + 5px)',
      right: '0',
      backgroundColor: '#1a1a2e',
      color: '#fff',
      padding: '8px 12px',
      borderRadius: '4px',
      whiteSpace: 'normal',
      width: '230px',
      fontSize: '12px',
      zIndex: 1000,
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
      textAlign: 'left',
      lineHeight: '1.4',
    },
    '&[data-tooltip]:hover::after': {
      content: '""',
      position: 'absolute',
      bottom: '100%',
      right: '8px',
      border: '6px solid transparent',
      borderTopColor: '#1a1a2e',
      zIndex: 1000,
    },
  },
})

export const breakdownButton = style({
  display: 'flex',
  width: '100%',
  justifyContent: 'flex-end'
});

export const boundDetailsSection = style({
  padding: '0.75rem',
  borderTop: '1px solid #e5e7eb',
  backgroundColor: 'white'
});

export const buttonSection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  padding: '0 0.75rem 0.75rem 0.75rem',
});

export const proceedButton = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '0.5rem',
  width: '100%',
  height: '24px',
  fontSize: '0.75rem',
  fontWeight: '500',
  transition: 'background-color 0.2s',
  border: 'none',
  cursor: 'pointer',
  backgroundColor: themeVars.color.primary1,
  color: 'white',
  borderRadius: '4px',
  ":disabled": {
    cursor: 'not-allowed'
  }
});

export const disabledButton = style({
  backgroundColor: themeVars.color.mutedBackground,
  color: themeVars.color.mutedText,
  cursor: 'not-allowed'
})

const rotate = keyframes({
  '0%': { transform: 'rotate(0deg)' },
  '100%': { transform: 'rotate(360deg)' }
})

export const loader = style({
  border: `0.1rem solid ${themeVars.color.teritary}`,
  borderTop: `0.1rem solid ${themeVars.color.primary1}`,
  borderRadius: '50%',
  animation: `${rotate} 2s linear infinite`,
  width: '0.75rem',
  height: '0.75rem'
})
