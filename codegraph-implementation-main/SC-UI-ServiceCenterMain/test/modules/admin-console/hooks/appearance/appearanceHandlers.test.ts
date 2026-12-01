/**
 * Unit tests for appearanceHandlers.ts (refactored from useAppearanceData)
 */

import {
  loadThemeConfiguration,
  handleColorSquareClick,
  handleLogoUpload,
  areAllColorsSelected,
  handleResetCustomization,
  handleConfirmDelete,
  type ThemeConfigSetters,
  type ColorPickerContext,
  type ResetCustomizationContext,
  type ConfirmDeleteContext,
} from '@/modules/admin-console/hooks/appearance/appearanceHandlers'

// ─── loadThemeConfiguration ───────────────────────────────────────────────────

describe('loadThemeConfiguration', () => {
  const makeSetters = (): ThemeConfigSetters & Record<string, jest.Mock> => ({
    setCornerRadius: jest.fn(),
    setHeadingFont: jest.fn(),
    setHeadingSize: jest.fn(),
    setBodyFont: jest.fn(),
    setBodySize: jest.fn(),
    setHeadingColor: jest.fn(),
    setBodyColor: jest.fn(),
  })

  it('loads all configuration fields from theme', () => {
    const setters = makeSetters()
    loadThemeConfiguration(
      { configuration: { cornerRadius: 8, headingFont: 'Arial', headingSize: 16, bodyFont: 'Roboto', bodySize: 12, headingColor: '#111', bodyColor: '#222' } },
      setters,
    )
    expect(setters.setCornerRadius).toHaveBeenCalledWith('8')
    expect(setters.setHeadingFont).toHaveBeenCalledWith('Arial')
    expect(setters.setHeadingSize).toHaveBeenCalledWith('16')
    expect(setters.setBodyFont).toHaveBeenCalledWith('Roboto')
    expect(setters.setBodySize).toHaveBeenCalledWith('12')
    expect(setters.setHeadingColor).toHaveBeenCalledWith('#111')
    expect(setters.setBodyColor).toHaveBeenCalledWith('#222')
  })

  it('uses defaults when configuration fields are missing', () => {
    const setters = makeSetters()
    loadThemeConfiguration({ configuration: {} }, setters)
    expect(setters.setCornerRadius).toHaveBeenCalledWith('4')
    expect(setters.setHeadingFont).toHaveBeenCalledWith('Roboto')
    expect(setters.setBodyFont).toHaveBeenCalledWith('Roboto')
    expect(setters.setHeadingColor).toHaveBeenCalledWith('')
    expect(setters.setBodyColor).toHaveBeenCalledWith('')
  })

  it('does nothing when theme is null', () => {
    const setters = makeSetters()
    loadThemeConfiguration(null, setters)
    expect(setters.setCornerRadius).not.toHaveBeenCalled()
  })

  it('does nothing when theme has no configuration', () => {
    const setters = makeSetters()
    loadThemeConfiguration({}, setters)
    expect(setters.setCornerRadius).not.toHaveBeenCalled()
  })
})

// ─── handleColorSquareClick ───────────────────────────────────────────────────

describe('handleColorSquareClick', () => {
  const makeCtx = (overrides: Partial<ColorPickerContext> = {}): ColorPickerContext => ({
    showPrimaryPicker: false,
    showSecondaryPicker: false,
    showTertiaryPicker: false,
    showHeadingColorPicker: false,
    showBodyColorPicker: false,
    setShowPrimaryPicker: jest.fn(),
    setShowSecondaryPicker: jest.fn(),
    setShowTertiaryPicker: jest.fn(),
    setShowHeadingColorPicker: jest.fn(),
    setShowBodyColorPicker: jest.fn(),
    ...overrides,
  })

  it('toggles primary picker on and closes others', () => {
    const ctx = makeCtx()
    handleColorSquareClick('primary', ctx)
    expect(ctx.setShowPrimaryPicker).toHaveBeenCalledWith(true)
    expect(ctx.setShowSecondaryPicker).toHaveBeenCalledWith(false)
    expect(ctx.setShowTertiaryPicker).toHaveBeenCalledWith(false)
    expect(ctx.setShowHeadingColorPicker).toHaveBeenCalledWith(false)
    expect(ctx.setShowBodyColorPicker).toHaveBeenCalledWith(false)
  })

  it('toggles secondary picker on and closes others', () => {
    const ctx = makeCtx()
    handleColorSquareClick('secondary', ctx)
    expect(ctx.setShowSecondaryPicker).toHaveBeenCalledWith(true)
    expect(ctx.setShowPrimaryPicker).toHaveBeenCalledWith(false)
  })

  it('toggles tertiary picker on and closes others', () => {
    const ctx = makeCtx()
    handleColorSquareClick('tertiary', ctx)
    expect(ctx.setShowTertiaryPicker).toHaveBeenCalledWith(true)
    expect(ctx.setShowPrimaryPicker).toHaveBeenCalledWith(false)
  })

  it('toggles heading color picker on and closes others', () => {
    const ctx = makeCtx()
    handleColorSquareClick('heading', ctx)
    expect(ctx.setShowHeadingColorPicker).toHaveBeenCalledWith(true)
    expect(ctx.setShowPrimaryPicker).toHaveBeenCalledWith(false)
  })

  it('toggles body color picker on and closes others', () => {
    const ctx = makeCtx()
    handleColorSquareClick('body', ctx)
    expect(ctx.setShowBodyColorPicker).toHaveBeenCalledWith(true)
    expect(ctx.setShowPrimaryPicker).toHaveBeenCalledWith(false)
  })

  it('toggles primary picker OFF when already open', () => {
    const ctx = makeCtx({ showPrimaryPicker: true })
    handleColorSquareClick('primary', ctx)
    expect(ctx.setShowPrimaryPicker).toHaveBeenCalledWith(false)
  })

  it('does nothing for unknown color type', () => {
    const ctx = makeCtx()
    handleColorSquareClick('unknown', ctx)
    expect(ctx.setShowPrimaryPicker).not.toHaveBeenCalled()
  })
})

// ─── handleLogoUpload ─────────────────────────────────────────────────────────

describe('handleLogoUpload', () => {
  it('calls setUploadedLogoFile with the file', () => {
    const setUploadedLogoFile = jest.fn()
    const setUploadedLogo = jest.fn()
    const file = new File(['content'], 'logo.png', { type: 'image/png' })
    const event = { target: { files: [file] } } as any
    handleLogoUpload(event, setUploadedLogoFile, setUploadedLogo)
    expect(setUploadedLogoFile).toHaveBeenCalledWith(file)
  })

  it('does nothing when no file selected', () => {
    const setUploadedLogoFile = jest.fn()
    const setUploadedLogo = jest.fn()
    const event = { target: { files: [] } } as any
    handleLogoUpload(event, setUploadedLogoFile, setUploadedLogo)
    expect(setUploadedLogoFile).not.toHaveBeenCalled()
  })

  it('does nothing when files is null', () => {
    const setUploadedLogoFile = jest.fn()
    const setUploadedLogo = jest.fn()
    const event = { target: { files: null } } as any
    handleLogoUpload(event, setUploadedLogoFile, setUploadedLogo)
    expect(setUploadedLogoFile).not.toHaveBeenCalled()
  })
})

// ─── areAllColorsSelected ─────────────────────────────────────────────────────

describe('areAllColorsSelected', () => {
  it('returns true when primary color differs from initial', () => {
    expect(areAllColorsSelected('#fff', '', '', '', '', '')).toBe(true)
  })

  it('returns true when secondary color differs from initial', () => {
    expect(areAllColorsSelected('', '#111', '', '', '', '')).toBe(true)
  })

  it('returns true when tertiary color differs from initial', () => {
    expect(areAllColorsSelected('', '', '#222', '', '', '')).toBe(true)
  })

  it('returns false when all colors match initial', () => {
    expect(areAllColorsSelected('#aaa', '#bbb', '#ccc', '#aaa', '#bbb', '#ccc')).toBe(false)
  })

  it('returns false when all are empty strings matching initial empty', () => {
    expect(areAllColorsSelected('', '', '', '', '', '')).toBe(false)
  })
})

// ─── handleResetCustomization ─────────────────────────────────────────────────

describe('handleResetCustomization', () => {
  const makeSetters = (): ThemeConfigSetters & Record<string, jest.Mock> => ({
    setCornerRadius: jest.fn(),
    setHeadingFont: jest.fn(),
    setHeadingSize: jest.fn(),
    setBodyFont: jest.fn(),
    setBodySize: jest.fn(),
    setHeadingColor: jest.fn(),
    setBodyColor: jest.fn(),
  })

  const makeCtx = (themes: any[], overrides: Partial<ResetCustomizationContext> = {}): ResetCustomizationContext => ({
    themes,
    setters: makeSetters(),
    setPrimaryColor: jest.fn(),
    setSecondaryColor: jest.fn(),
    setTertiaryColor: jest.fn(),
    setUploadedLogo: jest.fn(),
    setUploadedLogoFile: jest.fn(),
    setSelectedTheme: jest.fn(),
    ...overrides,
  })

  it('resets all color and font state', () => {
    const ctx = makeCtx([])
    handleResetCustomization(ctx)
    expect(ctx.setPrimaryColor).toHaveBeenCalledWith('')
    expect(ctx.setSecondaryColor).toHaveBeenCalledWith('')
    expect(ctx.setTertiaryColor).toHaveBeenCalledWith('')
    expect(ctx.setUploadedLogo).toHaveBeenCalledWith(null)
    expect(ctx.setUploadedLogoFile).toHaveBeenCalledWith(null)
  })

  it('selects the active theme after reset', () => {
    const themes = [{ id: '1', isActive: false }, { id: '2', isActive: true }]
    const ctx = makeCtx(themes)
    handleResetCustomization(ctx)
    expect(ctx.setSelectedTheme).toHaveBeenCalledWith('2')
  })

  it('falls back to first theme if no active theme', () => {
    const themes = [{ id: '10', isActive: false }, { id: '20', isActive: false }]
    const ctx = makeCtx(themes)
    handleResetCustomization(ctx)
    expect(ctx.setSelectedTheme).toHaveBeenCalledWith('10')
  })

  it('sets empty string when no themes exist', () => {
    const ctx = makeCtx([])
    handleResetCustomization(ctx)
    expect(ctx.setSelectedTheme).toHaveBeenCalledWith('')
  })
})

// ─── handleConfirmDelete ──────────────────────────────────────────────────────

describe('handleConfirmDelete', () => {
  const makeCtx = (overrides: Partial<ConfirmDeleteContext> = {}): ConfirmDeleteContext => ({
    themeToDelete: { id: '2' },
    deleteAppearance: jest.fn().mockResolvedValue({}),
    themes: [{ id: '1' }, { id: '2' }],
    selectedTheme: '1',
    setThemes: jest.fn(),
    setSelectedTheme: jest.fn(),
    setShowDeletePopup: jest.fn(),
    setThemeToDelete: jest.fn(),
    ...overrides,
  })

  it('calls deleteAppearance with correct id', async () => {
    const ctx = makeCtx()
    await handleConfirmDelete(ctx)
    expect(ctx.deleteAppearance).toHaveBeenCalledWith({ variables: { deleteAppearanceId: 2 } })
  })

  it('removes deleted theme from themes list', async () => {
    const ctx = makeCtx()
    await handleConfirmDelete(ctx)
    expect(ctx.setThemes).toHaveBeenCalledWith([{ id: '1' }])
  })

  it('clears selectedTheme when deleted theme was selected', async () => {
    const ctx = makeCtx({ selectedTheme: '2' })
    await handleConfirmDelete(ctx)
    expect(ctx.setSelectedTheme).toHaveBeenCalledWith('')
  })

  it('does not clear selectedTheme when other theme was selected', async () => {
    const ctx = makeCtx({ selectedTheme: '1' })
    await handleConfirmDelete(ctx)
    expect(ctx.setSelectedTheme).not.toHaveBeenCalled()
  })

  it('closes popup and clears themeToDelete on success', async () => {
    const ctx = makeCtx()
    await handleConfirmDelete(ctx)
    expect(ctx.setShowDeletePopup).toHaveBeenCalledWith(false)
    expect(ctx.setThemeToDelete).toHaveBeenCalledWith(null)
  })

  it('closes popup even on error', async () => {
    const ctx = makeCtx({ deleteAppearance: jest.fn().mockRejectedValue(new Error('fail')) })
    await handleConfirmDelete(ctx)
    expect(ctx.setShowDeletePopup).toHaveBeenCalledWith(false)
    expect(ctx.setThemeToDelete).toHaveBeenCalledWith(null)
  })
})
