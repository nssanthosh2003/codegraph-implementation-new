// Design tokens for consistent styling across the application
export const designTokens = {
  colors: {
    success: '#3A662E',
    primary: '#0C66E1',
    border: '#CCCCCC',
    background: {
      white: '#FFFFFF',
      transparent: 'transparent'
    },
    text: {
      primary: '#1A1A1A',
      muted: '#1A1A1A99',
      black: '#000000',
      gray: {
        400: '#9CA3AF',
        500: '#6B7280',
        700: '#374151'
      }
    },
    dot: '#DADADA'
  },
  spacing: {
    container: '0.75rem',
    tabWidth: '110px',
    statusIndicator: {
      top: '0.5rem',
      right: '0.5rem'
    }
  },
  layout: {
    maxHeight: 'calc(100vh-200px)',
    borderRadius: {
      lg: '0.5rem',
      full: '9999px'
    },
    zIndex: {
      statusIndicator: 10,
      tabBorder: 40,
      tabOverlay: 50
    }
  },
  animation: {
    transform: {
      tabOverlay: 'translateY(4px)'
    }
  }
} as const

export type DesignTokens = typeof designTokens