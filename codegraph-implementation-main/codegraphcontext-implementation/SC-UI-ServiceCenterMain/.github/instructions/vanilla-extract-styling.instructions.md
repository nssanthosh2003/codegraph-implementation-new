---
applyTo: "**/*.css.ts"
description: "Vanilla Extract CSS-in-JS styling standards with design tokens"
---

# Vanilla Extract Styling Standards

## Basic Style

```typescript
import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const container = style({
  display: 'flex',
  flexDirection: 'column',
  gap: themeVars.spacing.md,
  backgroundColor: themeVars.color.background.primary,
  padding: themeVars.spacing.lg,
  borderRadius: themeVars.border.radius
})

// ✅ CORRECT: Using design tokens
// ❌ WRONG: padding: '16px', backgroundColor: '#0066CC'
```

## Recipes for Variants

```typescript
import { recipe } from '@vanilla-extract/recipes'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const button = recipe({
  base: {
    padding: themeVars.spacing.sm,
    borderRadius: themeVars.border.radius,
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  variants: {
    variant: {
      primary: {
        backgroundColor: themeVars.color.primary1,
        color: 'white'
      },
      secondary: {
        backgroundColor: themeVars.color.secondary,
        color: themeVars.color.text
      }
    },
    size: {
      small: { fontSize: themeVars.fontSize.small, padding: '0.25rem 0.5rem' },
      medium: { fontSize: themeVars.fontSize.medium, padding: '0.5rem 1rem' },
      large: { fontSize: themeVars.fontSize.large, padding: '0.75rem 1.5rem' }
    }
  },
  defaultVariants: {
    variant: 'primary',
    size: 'medium'
  }
})

// Usage in component:
// <button className={button({ variant: 'primary', size: 'large' })}>
```

## Calculations

```typescript
import { calc } from '@vanilla-extract/css-utils'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const doubleRadius = style({
  borderRadius: calc.multiply(themeVars.border.radius, 2)
})
```

## Composition

```typescript
import { style, composeStyles } from '@vanilla-extract/css'

const baseText = style({
  fontFamily: themeVars.font.family,
  lineHeight: 1.5
})

export const heading = composeStyles(
  baseText,
  style({
    fontSize: themeVars.fontSize.large,
    fontWeight: '600'
  })
)
```

## Common Design Tokens

```typescript
// Available from @nevioservicecenter/design-system/theme
themeVars.color.primary1       // Primary brand color
themeVars.color.primary3       // Light primary
themeVars.color.background     // Background colors
themeVars.color.text           // Text colors

themeVars.spacing.sm           // 0.5rem
themeVars.spacing.md           // 1rem
themeVars.spacing.lg           // 1.5rem

themeVars.fontSize.small       // Small text
themeVars.fontSize.medium      // Body text
themeVars.fontSize.large       // Headings

themeVars.border.radius        // Standard border radius
```

## Prohibited

- ❌ Inline styles: `style={{ display: 'flex' }}`
- ❌ Hardcoded values: `'#0066CC'`, `'16px'`
- ❌ Tailwind/CSS modules: `className="flex gap-4"`
- ❌ Regular CSS files for component styling
