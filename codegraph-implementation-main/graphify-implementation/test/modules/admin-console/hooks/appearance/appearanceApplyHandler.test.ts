/**
 * Unit tests for appearanceApplyHandler.ts
 */

import { handleActualApply, type ApplyContext } from '@/modules/admin-console/hooks/appearance/appearanceApplyHandler'

jest.mock('@/modules/admin-console/utils/uploadLogo', () => ({
  uploadAndSetTenantLogo: jest.fn(),
}))
jest.mock('@/modules/admin-console/utils/generateShades', () => ({
  generateShades: jest.fn(() => ['#shade1', '#shade2']),
}))
jest.mock('@/modules/admin-console/utils/appearance/appearanceUtils', () => ({
  buildAppearanceConfiguration: jest.fn(() => ({ built: true })),
  generateThemeName: jest.fn(() => 'Custom Theme 1'),
  DEFAULT_HEADING_FONT: 'Roboto',
  DEFAULT_BODY_FONT: 'Roboto',
  DEFAULT_CORNER_RADIUS: '4',
  DEFAULT_HEADING_SIZE: '14',
  DEFAULT_BODY_SIZE: '12',
}))

import { uploadAndSetTenantLogo } from '@/modules/admin-console/utils/uploadLogo'

const makeCtx = (overrides: Partial<ApplyContext> = {}): ApplyContext => ({
  uploadedLogoFile: null,
  airlinecode: 'AY',
  selectedTheme: '',
  themes: [],
  primaryColor: '',
  secondaryColor: '',
  tertiaryColor: '',
  cornerRadius: '4',
  headingFont: 'Roboto',
  headingSize: '14',
  bodyFont: 'Roboto',
  bodySize: '12',
  headingColor: '',
  bodyColor: '',
  initialPrimaryColor: '',
  initialSecondaryColor: '',
  initialTertiaryColor: '',
  updateAppearance: jest.fn().mockResolvedValue({}),
  setActiveAppearance: jest.fn().mockResolvedValue({}),
  createAppearance: jest.fn().mockResolvedValue({ data: null }),
  setUploadedLogoFile: jest.fn(),
  setThemes: jest.fn(),
  setSelectedTheme: jest.fn(),
  setPrimaryColor: jest.fn(),
  setSecondaryColor: jest.fn(),
  setTertiaryColor: jest.fn(),
  setShowApplyConfirmPopup: jest.fn(),
  ...overrides,
})

// suppress window.location.reload errors
beforeAll(() => {
  Object.defineProperty(window, 'location', {
    value: { reload: jest.fn() },
    writable: true,
  })
})

describe('handleActualApply', () => {
  beforeEach(() => jest.clearAllMocks())

  it('always closes the apply confirm popup', async () => {
    const ctx = makeCtx()
    await handleActualApply(ctx)
    expect(ctx.setShowApplyConfirmPopup).toHaveBeenCalledWith(false)
  })

  // ─── logo upload ─────────────────────────────────────────────────────────
  it('uploads logo when uploadedLogoFile is set', async () => {
    const mockUpload = uploadAndSetTenantLogo as jest.Mock
    mockUpload.mockResolvedValue(true)
    const file = new File(['img'], 'logo.png')
    const ctx = makeCtx({ uploadedLogoFile: file })
    await handleActualApply(ctx)
    expect(mockUpload).toHaveBeenCalledWith(file, 'AY')
  })

  it('clears uploadedLogoFile after successful upload', async () => {
    const mockUpload = uploadAndSetTenantLogo as jest.Mock
    mockUpload.mockResolvedValue(true)
    const file = new File(['img'], 'logo.png')
    const ctx = makeCtx({ uploadedLogoFile: file })
    await handleActualApply(ctx)
    expect(ctx.setUploadedLogoFile).toHaveBeenCalledWith(null)
  })

  it('does not clear uploadedLogoFile when upload fails', async () => {
    const mockUpload = uploadAndSetTenantLogo as jest.Mock
    mockUpload.mockResolvedValue(false)
    const file = new File(['img'], 'logo.png')
    const ctx = makeCtx({ uploadedLogoFile: file })
    await handleActualApply(ctx)
    expect(ctx.setUploadedLogoFile).not.toHaveBeenCalled()
  })

  it('handles logo upload error gracefully', async () => {
    const mockUpload = uploadAndSetTenantLogo as jest.Mock
    mockUpload.mockRejectedValue(new Error('network'))
    const file = new File(['img'], 'logo.png')
    const ctx = makeCtx({ uploadedLogoFile: file })
    await expect(handleActualApply(ctx)).resolves.not.toThrow()
  })

  // ─── apply existing theme ─────────────────────────────────────────────────
  it('calls setActiveAppearance when selectedTheme exists (no changes)', async () => {
    const ctx = makeCtx({
      selectedTheme: '1',
      themes: [{ id: '1', colors: { 'primary colour 1': '', secondary: '', tertiary: '' }, configuration: {} }],
    })
    await handleActualApply(ctx)
    expect(ctx.setActiveAppearance).toHaveBeenCalled()
  })

  it('calls updateAppearance when selectedTheme has color changes', async () => {
    const ctx = makeCtx({
      selectedTheme: '1',
      primaryColor: '#newcolor',
      themes: [{ id: '1', colors: { 'primary colour 1': '#oldcolor', secondary: '', tertiary: '' }, configuration: {} }],
    })
    await handleActualApply(ctx)
    expect(ctx.updateAppearance).toHaveBeenCalled()
    expect(ctx.setActiveAppearance).toHaveBeenCalled()
  })

  it('updates themes isActive state after applying existing theme', async () => {
    const ctx = makeCtx({
      selectedTheme: '1',
      themes: [
        { id: '1', colors: { 'primary colour 1': '', secondary: '', tertiary: '' }, configuration: {} },
        { id: '2', colors: { 'primary colour 1': '', secondary: '', tertiary: '' }, configuration: {} },
      ],
    })
    await handleActualApply(ctx)
    expect(ctx.setThemes).toHaveBeenCalled()
  })

  // ─── create new theme ─────────────────────────────────────────────────────
  it('calls createAppearance when no theme selected but colors differ from initial', async () => {
    const ctx = makeCtx({
      selectedTheme: '',
      primaryColor: '#newcolor',
      initialPrimaryColor: '',
      createAppearance: jest.fn().mockResolvedValue({
        data: { createAppearance: { data: { id: '99' } } },
      }),
    })
    await handleActualApply(ctx)
    expect(ctx.createAppearance).toHaveBeenCalled()
  })

  it('sets new theme as selected after creating', async () => {
    const ctx = makeCtx({
      selectedTheme: '',
      primaryColor: '#newcolor',
      initialPrimaryColor: '',
      createAppearance: jest.fn().mockResolvedValue({
        data: { createAppearance: { data: { id: '99' } } },
      }),
    })
    await handleActualApply(ctx)
    expect(ctx.setSelectedTheme).toHaveBeenCalledWith('99')
  })

  it('clears color inputs after creating new theme', async () => {
    const ctx = makeCtx({
      selectedTheme: '',
      primaryColor: '#newcolor',
      initialPrimaryColor: '',
      createAppearance: jest.fn().mockResolvedValue({
        data: { createAppearance: { data: { id: '99' } } },
      }),
    })
    await handleActualApply(ctx)
    expect(ctx.setPrimaryColor).toHaveBeenCalledWith('')
    expect(ctx.setSecondaryColor).toHaveBeenCalledWith('')
    expect(ctx.setTertiaryColor).toHaveBeenCalledWith('')
  })

  it('does nothing when no theme selected and colors match initial', async () => {
    const ctx = makeCtx({
      selectedTheme: '',
      primaryColor: '#same',
      initialPrimaryColor: '#same',
      secondaryColor: '#same2',
      initialSecondaryColor: '#same2',
      tertiaryColor: '#same3',
      initialTertiaryColor: '#same3',
    })
    await handleActualApply(ctx)
    expect(ctx.createAppearance).not.toHaveBeenCalled()
  })
})
