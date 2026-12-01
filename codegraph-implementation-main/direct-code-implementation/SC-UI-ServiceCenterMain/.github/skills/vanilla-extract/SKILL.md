---
name: vanilla-extract
description: 'Vanilla Extract CSS-in-JS styling methodology for Next.js components. Use when: creating component styles, using design tokens, implementing responsive designs, creating style variants with recipes, conditional styling, or any UI styling work.'
argument-hint: 'Component or styling feature to implement'
---

# Vanilla Extract Styling Methodology

## Purpose

Provides comprehensive patterns for styling Next.js components using Vanilla Extract CSS-in-JS with design tokens from `@nevioservicecenter/design-system`.

## Reference Documentation

- **Project Instructions**: See `.github/instructions/vanilla-extract-styling.instructions.md`
- **Design System**: `@nevioservicecenter/design-system`
- [Vanilla Extract Docs](https://vanilla-extract.style/)

---

## Core Principles

### 1. NO Inline Styles - EVER
```typescript
// ❌ FORBIDDEN
<div style={{ display: 'flex', gap: '16px' }}>

// ✅ REQUIRED
<div className={styles.container}>
```

### 2. NO Hardcoded Values - EVER
```typescript
// ❌ FORBIDDEN
export const button = style({
  padding: '8px 16px',
  backgroundColor: '#0066CC'
})

// ✅ REQUIRED
export const button = style({
  padding: `${theme.spacing.sm} ${theme.spacing.md}`,
  backgroundColor: theme.colors.primary.main
})
```

### 3. Design Tokens Always
```typescript
import { theme } from '@nevioservicecenter/design-system'

// Use theme values for EVERYTHING:
// - Colors: theme.colors.*
// - Spacing: theme.spacing.*
// - Typography: theme.typography.*
// - Borders: theme.borderRadius.*
// - Shadows: theme.shadows.*
```

---

## File Structure

```
ComponentName/
├── ComponentName.tsx        # Component
├── ComponentName.css.ts     # Styles ← Always .css.ts extension
└── index.ts                 # Exports
```

---

## Style File Template

```typescript
// ComponentName.css.ts
import { style, globalStyle } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { theme } from '@nevioservicecenter/design-system'

// === BASE STYLES ===
export const container = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing.md,
  padding: theme.spacing.lg,
  backgroundColor: theme.colors.background.primary,
  borderRadius: theme.borderRadius.md
})

export const title = style({
  fontSize: theme.typography.heading.fontSize,
  fontWeight: theme.typography.heading.fontWeight,
  color: theme.colors.text.primary,
  margin: 0
})

// === INTERACTIVE STYLES ===
export const button = style({
  padding: `${theme.spacing.sm} ${theme.spacing.md}`,
  backgroundColor: theme.colors.primary.main,
  color: theme.colors.primary.contrast,
  border: 'none',
  borderRadius: theme.borderRadius.sm,
  cursor: 'pointer',
  transition: 'background-color 0.2s ease',
  ':hover': {
    backgroundColor: theme.colors.primary.dark
  },
  ':focus': {
    outline: `2px solid ${theme.colors.primary.light}`,
    outlineOffset: '2px'
  },
  ':disabled': {
    opacity: 0.5,
    cursor: 'not-allowed'
  }
})
```

---

## Using Recipes for Variants

When a component has multiple visual variants:

```typescript
// ComponentName.css.ts
import { recipe } from '@vanilla-extract/recipes'
import { theme } from '@nevioservicecenter/design-system'

export const button = recipe({
  // Base styles apply to ALL variants
  base: {
    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
    borderRadius: theme.borderRadius.sm,
    border: 'none',
    cursor: 'pointer',
    fontWeight: theme.typography.body.fontWeight,
    transition: 'all 0.2s ease'
  },
  
  // Variant definitions
  variants: {
    // Color variants
    variant: {
      primary: {
        backgroundColor: theme.colors.primary.main,
        color: theme.colors.primary.contrast,
        ':hover': {
          backgroundColor: theme.colors.primary.dark
        }
      },
      secondary: {
        backgroundColor: theme.colors.secondary.main,
        color: theme.colors.secondary.contrast,
        ':hover': {
          backgroundColor: theme.colors.secondary.dark
        }
      },
      outline: {
        backgroundColor: 'transparent',
        border: `1px solid ${theme.colors.primary.main}`,
        color: theme.colors.primary.main,
        ':hover': {
          backgroundColor: theme.colors.primary.light
        }
      }
    },
    
    // Size variants
    size: {
      small: {
        padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
        fontSize: theme.typography.small.fontSize
      },
      medium: {
        padding: `${theme.spacing.sm} ${theme.spacing.md}`,
        fontSize: theme.typography.body.fontSize
      },
      large: {
        padding: `${theme.spacing.md} ${theme.spacing.lg}`,
        fontSize: theme.typography.large.fontSize
      }
    },
    
    // State variants
    fullWidth: {
      true: { width: '100%' },
      false: { width: 'auto' }
    }
  },
  
  // Compound variants (combinations)
  compoundVariants: [
    {
      variants: { variant: 'primary', size: 'large' },
      style: {
        fontWeight: theme.typography.heading.fontWeight
      }
    }
  ],
  
  // Default variants
  defaultVariants: {
    variant: 'primary',
    size: 'medium',
    fullWidth: false
  }
})
```

### Using Recipes in Components

```typescript
// ComponentName.tsx
import * as styles from './ComponentName.css'

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'small' | 'medium' | 'large'
  fullWidth?: boolean
  children: React.ReactNode
}

export function Button({ 
  variant = 'primary', 
  size = 'medium', 
  fullWidth = false,
  children 
}: ButtonProps) {
  return (
    <button className={styles.button({ variant, size, fullWidth })}>
      {children}
    </button>
  )
}
```

---

## Responsive Design

Use media queries within styles:

```typescript
import { style } from '@vanilla-extract/css'
import { theme } from '@nevioservicecenter/design-system'

export const grid = style({
  display: 'grid',
  gap: theme.spacing.md,
  gridTemplateColumns: '1fr',           // Mobile: single column
  
  '@media': {
    '(min-width: 768px)': {
      gridTemplateColumns: 'repeat(2, 1fr)'  // Tablet: 2 columns
    },
    '(min-width: 1024px)': {
      gridTemplateColumns: 'repeat(3, 1fr)'  // Desktop: 3 columns
    }
  }
})
```

---

## Conditional Styling

### Using clsx for Class Combinations

```typescript
import clsx from 'clsx'
import * as styles from './ComponentName.css'

interface Props {
  isActive?: boolean
  hasError?: boolean
}

export function Component({ isActive, hasError }: Props) {
  return (
    <div className={clsx(
      styles.container,
      isActive && styles.active,
      hasError && styles.error
    )}>
      Content
    </div>
  )
}
```

---

## Theme Token Reference

```typescript
import { theme } from '@nevioservicecenter/design-system'

// COLORS
theme.colors.primary.main        // Primary brand color
theme.colors.primary.light       // Lighter variant
theme.colors.primary.dark        // Darker variant
theme.colors.primary.contrast    // Text on primary
theme.colors.secondary.*         // Secondary colors
theme.colors.background.primary  // Main background
theme.colors.background.secondary
theme.colors.text.primary        // Main text
theme.colors.text.secondary      // Muted text
theme.colors.error.*             // Error states
theme.colors.success.*           // Success states
theme.colors.warning.*           // Warning states

// SPACING
theme.spacing.xs    // 4px
theme.spacing.sm    // 8px
theme.spacing.md    // 16px
theme.spacing.lg    // 24px
theme.spacing.xl    // 32px
theme.spacing.xxl   // 48px

// TYPOGRAPHY
theme.typography.heading.fontSize
theme.typography.heading.fontWeight
theme.typography.body.fontSize
theme.typography.body.fontWeight
theme.typography.small.fontSize
theme.typography.large.fontSize

// BORDERS
theme.borderRadius.sm   // 4px
theme.borderRadius.md   // 8px
theme.borderRadius.lg   // 16px
theme.borderRadius.full // 9999px (pill)

// SHADOWS
theme.shadows.sm
theme.shadows.md
theme.shadows.lg
```

---

## Common Patterns

### Card Component
```typescript
export const card = style({
  backgroundColor: theme.colors.background.primary,
  border: `1px solid ${theme.colors.border.light}`,
  borderRadius: theme.borderRadius.md,
  padding: theme.spacing.lg,
  boxShadow: theme.shadows.sm
})
```

### Form Input
```typescript
export const input = style({
  width: '100%',
  padding: theme.spacing.sm,
  border: `1px solid ${theme.colors.border.main}`,
  borderRadius: theme.borderRadius.sm,
  fontSize: theme.typography.body.fontSize,
  ':focus': {
    outline: 'none',
    borderColor: theme.colors.primary.main,
    boxShadow: `0 0 0 2px ${theme.colors.primary.light}`
  }
})
```

### Flex Container
```typescript
export const flexRow = style({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing.md
})

export const flexColumn = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing.sm
})
```

---

## Checklist

Before completing styling:

- [ ] Used `.css.ts` file extension
- [ ] Imported theme from design system
- [ ] NO hardcoded colors, spacing, or sizes
- [ ] NO inline styles in components
- [ ] Hover/focus states included for interactive elements
- [ ] Disabled states styled
- [ ] Responsive breakpoints if needed
- [ ] Used recipes for variants
- [ ] camelCase class names
