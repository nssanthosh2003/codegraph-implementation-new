import { themeVars } from '@nevioservicecenter/design-system/theme'

/**
 * Interface representing the database appearance configuration structure
 */
export interface DbAppearanceConfiguration {
  primarycolor1?: string
  primarycolor2?: string
  primarycolor3?: string
  secondarycolor?: string
  teritarycolor?: string
  headingColor?: string
  bodyColor?: string
  headingFont?: string
  bodyFont?: string
  headingSize?: number
  bodySize?: number
  cornerRadius?: number
}

/**
 * Type representing the theme variables structure from @nevioservicecenter/design-system/theme
 */
export type ThemeVarsType = typeof themeVars

/**
 * Transforms database appearance configuration directly to assignInlineVars format
 * Maps DB fields directly to theme variable assignments
 * 
 * @param dbConfig - Database appearance configuration
 * @returns Object with theme variable assignments for assignInlineVars
 */
export function transformDbConfigToThemeAssignments(
  dbConfig: DbAppearanceConfiguration
): Record<string, string> {
  const assignments: Record<string, string> = {}

  // Direct mapping to theme variable paths
  if (dbConfig.primarycolor1) {
    assignments[themeVars.color.primary1] = dbConfig.primarycolor1
  }

  if (dbConfig.primarycolor2) {
    assignments[themeVars.color.primary2] = dbConfig.primarycolor2
  }

  if (dbConfig.primarycolor3) {
    assignments[themeVars.color.primary3] = dbConfig.primarycolor3
  }

  if (dbConfig.secondarycolor) {
    assignments[themeVars.color.secondary] = dbConfig.secondarycolor
  }

  if (dbConfig.teritarycolor) {
    assignments[themeVars.color.teritary] = dbConfig.teritarycolor
  }

  if (dbConfig.headingColor) {
    assignments[themeVars.color.heading] = dbConfig.headingColor
  }

  if (dbConfig.bodyColor) {
    assignments[themeVars.color.body] = dbConfig.bodyColor
  }

  if (dbConfig.headingFont) {
    assignments[themeVars.font.heading] = mapFontNameToCSS(dbConfig.headingFont)
  }

  if (dbConfig.bodyFont) {
    assignments[themeVars.font.body] = mapFontNameToCSS(dbConfig.bodyFont)
  }

  if (dbConfig.cornerRadius) {
    assignments[themeVars.border.radius] = `${dbConfig.cornerRadius}px`
  }

  return assignments
}

// Font mapping from database names to CSS values
const FONT_NAME_MAPPING: Record<string, string> = {
  'Roboto': 'var(--font-roboto)',
  'Inter': 'var(--font-inter)',
  'Arial': 'Arial, sans-serif',
  'Helvetica': 'Helvetica Neue, Helvetica, sans-serif',
  'Times New Roman': 'Times New Roman, serif',
  'Georgia': 'Georgia, serif',
  // Add more fonts as needed
}

function mapFontNameToCSS(fontName: string): string {
  return FONT_NAME_MAPPING[fontName] || `${fontName}, system-ui, sans-serif`
}