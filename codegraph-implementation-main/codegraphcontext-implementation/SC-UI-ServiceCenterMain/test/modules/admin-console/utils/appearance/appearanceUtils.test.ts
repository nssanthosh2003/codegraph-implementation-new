/**
 * Unit tests for appearanceUtils.ts
 */

jest.mock('@/modules/admin-console/utils/generateShades', () => ({
  generateShades: jest.fn((color: string, ratios: number[]) =>
    ratios.map((r) => `${color}_shade_${r}`)
  ),
}))

import {
  DEFAULT_HEADING_FONT,
  DEFAULT_BODY_FONT,
  DEFAULT_CORNER_RADIUS,
  DEFAULT_HEADING_SIZE,
  DEFAULT_BODY_SIZE,
  mapApiThemesToState,
  buildAppearanceConfiguration,
  generateThemeName,
} from '@/modules/admin-console/utils/appearance/appearanceUtils'

describe('appearanceUtils — constants', () => {
  it('DEFAULT_HEADING_FONT is Roboto', () => expect(DEFAULT_HEADING_FONT).toBe('Roboto'))
  it('DEFAULT_BODY_FONT is Roboto', () => expect(DEFAULT_BODY_FONT).toBe('Roboto'))
  it('DEFAULT_CORNER_RADIUS is 4', () => expect(DEFAULT_CORNER_RADIUS).toBe('4'))
  it('DEFAULT_HEADING_SIZE is 14', () => expect(DEFAULT_HEADING_SIZE).toBe('14'))
  it('DEFAULT_BODY_SIZE is 12', () => expect(DEFAULT_BODY_SIZE).toBe('12'))
})

describe('mapApiThemesToState', () => {
  it('maps id to string', () => {
    const result = mapApiThemesToState([{ id: 1, themeName: 'T1', configuration: {}, isActive: false }])
    expect(result[0].id).toBe('1')
  })

  it('uses fallback theme name when missing', () => {
    const result = mapApiThemesToState([{ id: 1, configuration: {}, isActive: false }])
    expect(result[0].name).toBe('Theme 1')
  })

  it('uses provided theme name', () => {
    const result = mapApiThemesToState([{ id: 1, themeName: 'Ocean Blue', configuration: {}, isActive: false }])
    expect(result[0].name).toBe('Ocean Blue')
  })

  it('sets isFromApi to true', () => {
    const result = mapApiThemesToState([{ id: 1, configuration: {}, isActive: true }])
    expect(result[0].isFromApi).toBe(true)
  })

  it('maps isActive correctly', () => {
    const result = mapApiThemesToState([
      { id: 1, configuration: {}, isActive: true },
      { id: 2, configuration: {}, isActive: false },
    ])
    expect(result[0].isActive).toBe(true)
    expect(result[1].isActive).toBe(false)
  })

  it('maps primary color from primarycolor1', () => {
    const result = mapApiThemesToState([{ id: 1, configuration: { primarycolor1: '#abc' }, isActive: false }])
    expect(result[0].colors['primary colour 1']).toBe('#abc')
  })

  it('maps secondary color from secondarycolor', () => {
    const result = mapApiThemesToState([{ id: 1, configuration: { secondarycolor: '#def' }, isActive: false }])
    expect(result[0].colors.secondary).toBe('#def')
  })

  it('handles empty array', () => {
    expect(mapApiThemesToState([])).toEqual([])
  })

  it('processes multiple themes', () => {
    const result = mapApiThemesToState([
      { id: 1, configuration: {}, isActive: true },
      { id: 2, configuration: {}, isActive: false },
    ])
    expect(result).toHaveLength(2)
  })
})

describe('buildAppearanceConfiguration', () => {
  it('builds configuration with all provided fields', () => {
    const config = buildAppearanceConfiguration('#111', '#222', '#333', '8', 'Arial', '16', 'Roboto', '12', '#000', '#fff')
    expect(config.primarycolor1).toBe('#111')
    expect(config.secondarycolor).toBe('#222')
    expect(config.teritarycolor).toBe('#333')
    expect(config.cornerRadius).toBe('8')
    expect(config.headingFont).toBe('Arial')
    expect(config.headingSize).toBe('16')
    expect(config.bodyFont).toBe('Roboto')
    expect(config.bodySize).toBe('12')
    expect(config.headingColor).toBe('#000')
    expect(config.bodyColor).toBe('#fff')
  })

  it('generates primarycolor2 and primarycolor3 from shades when primaryColor provided', () => {
    const config = buildAppearanceConfiguration('#abc', '', '', '4', 'Roboto', '14', 'Roboto', '12', '', '')
    expect(config.primarycolor2).toBeDefined()
    expect(config.primarycolor3).toBeDefined()
  })

  it('sets primarycolor2 and primarycolor3 to undefined when primaryColor empty', () => {
    const config = buildAppearanceConfiguration('', '', '', '4', 'Roboto', '14', 'Roboto', '12', '', '')
    expect(config.primarycolor2).toBeUndefined()
    expect(config.primarycolor3).toBeUndefined()
  })
})

describe('generateThemeName', () => {
  it('generates "Custom Theme" when no existing names', () => {
    expect(generateThemeName(new Set())).toBe('Custom Theme')
  })

  it('generates "Custom Theme 2" when "Custom Theme" already exists', () => {
    expect(generateThemeName(new Set(['Custom Theme']))).toBe('Custom Theme 2')
  })

  it('generates incrementing name skipping existing ones', () => {
    expect(generateThemeName(new Set(['Custom Theme', 'Custom Theme 2']))).toBe('Custom Theme 3')
  })

  it('generates unique name for large set', () => {
    const existing = new Set(['Custom Theme', ...Array.from({ length: 9 }, (_, i) => `Custom Theme ${i + 2}`)])
    expect(generateThemeName(existing)).toBe('Custom Theme 11')
  })
})
