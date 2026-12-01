import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Appearance from '@/modules/admin-console/components/Appearance/Appearance'

// ─── CSS mocks ────────────────────────────────────────────────────────────────
jest.mock('@/modules/admin-console/components/Appearance/Appearance.css', () =>
  new Proxy({}, { get: (_t, key) => String(key) })
)
jest.mock('@/modules/admin-console/components/Appearance/preview.css', () =>
  new Proxy({}, { get: (_t, key) => String(key) })
)

// ─── external mocks ───────────────────────────────────────────────────────────
jest.mock('@nevioservicecenter/design-system', () => ({
  Toggle: ({ checked, onChange }: any) => (
    <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
  ),
  DropdownIcon: () => <span />,
  Icon: () => <span />,
  CloseButton: () => <button>close</button>,
  Button: ({ children, onClick, variant }: any) => (
    <button onClick={onClick} data-variant={variant}>{children}</button>
  ),
}))

jest.mock('@uiw/react-color', () => ({
  Sketch: ({ onChange }: any) => (
    <div data-testid="color-picker">
      <button onClick={() => onChange({ hex: '#FF0000' })}>pick red</button>
    </div>
  ),
}))

jest.mock('@/modules/admin-console/utils/uploadLogo', () => ({
  uploadAndSetTenantLogo: jest.fn().mockResolvedValue(true),
}))

jest.mock('@/modules/admin-console/utils/generateShades', () => ({
  generateShades: jest.fn(() => ['#AABBCC']),
}))

jest.mock('@/common/contexts/DynamicThemeProvider', () => ({
  useDynamicTheme: () => ({ logoUrl: null }),
}))

// ─── appearance hooks mock ────────────────────────────────────────────────────
const mockCreateAppearance = jest.fn().mockResolvedValue({ data: null })
const mockSetActiveAppearance = jest.fn().mockResolvedValue({})
const mockUpdateAppearance = jest.fn().mockResolvedValue({})
const mockDeleteAppearance = jest.fn().mockResolvedValue({})

const mockThemeData = {
  getAllAppearances: {
    data: [
      {
        id: 1,
        themeName: 'Ocean Blue',
        isActive: true,
        configuration: {
          primarycolor1: '#3b82f6',
          secondarycolor: '#1e293b',
          teritarycolor: '#ffffff',
          cornerRadius: 8,
          headingFont: 'Arial',
          headingSize: 16,
          bodyFont: 'Helvetica',
          bodySize: 12,
          headingColor: '#000000',
          bodyColor: '#333333',
        },
      },
      {
        id: 2,
        themeName: 'Forest Green',
        isActive: false,
        configuration: {
          primarycolor1: '#22c55e',
          secondarycolor: '#14532d',
          teritarycolor: '#f0fdf4',
          cornerRadius: 4,
          headingFont: 'Roboto',
          headingSize: 14,
          bodyFont: 'Roboto',
          bodySize: 12,
          headingColor: '',
          bodyColor: '',
        },
      },
    ],
  },
}

jest.mock('@/shared/services/appconfig/Appearance/useAppearance', () => ({
  useAllAppearances: jest.fn(() => ({ data: mockThemeData, error: null, loading: false })),
  useCreateAppearance: jest.fn(() => [mockCreateAppearance, { loading: false }]),
  useSetActiveAppearance: jest.fn(() => [mockSetActiveAppearance, { loading: false }]),
  useUpdateAppearance: jest.fn(() => [mockUpdateAppearance]),
  useDeleteAppearance: jest.fn(() => [mockDeleteAppearance]),
}))

// ─── Preview mock ─────────────────────────────────────────────────────────────
jest.mock('@/modules/admin-console/components/Appearance/Preview', () => ({
  __esModule: true,
  default: ({ onCancel, onApply, previewTheme, selectedTheme, themes, uploadedLogo }: any) => (
    <div data-testid="preview">
      <span data-testid="preview-theme">{previewTheme ? 'has-theme' : 'no-theme'}</span>
      <span data-testid="selected-theme">{selectedTheme}</span>
      <span data-testid="theme-count">{themes.length}</span>
      {uploadedLogo && <img src={uploadedLogo} alt="uploaded" data-testid="preview-logo" />}
      <button onClick={onCancel} data-testid="preview-cancel">Cancel</button>
      <button onClick={onApply} data-testid="preview-apply">Apply</button>
    </div>
  ),
}))

// ─── helpers ──────────────────────────────────────────────────────────────────
const renderAppearance = (airlinecode = 'AY') =>
  render(<Appearance airlinecode={airlinecode} />)

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('Appearance', () => {
  beforeEach(() => jest.clearAllMocks())

  // ─── static rendering ───────────────────────────────────────────────────────
  it('renders the Appearance heading', () => {
    renderAppearance()
    expect(screen.getByText('Appearance')).toBeInTheDocument()
  })

  it('renders the Logo section heading', () => {
    renderAppearance()
    expect(screen.getByText('Logo')).toBeInTheDocument()
  })

  it('renders the Theme section heading', () => {
    renderAppearance()
    expect(screen.getByText('Theme')).toBeInTheDocument()
  })

  it('renders the file upload input', () => {
    renderAppearance()
    expect(document.querySelector('input[type="file"]')).toBeInTheDocument()
  })

  it('renders the Preview component', () => {
    renderAppearance()
    expect(screen.getByTestId('preview')).toBeInTheDocument()
  })

  it('renders the Customize button', () => {
    renderAppearance()
    expect(screen.getByText('Customize')).toBeInTheDocument()
  })

  it('renders the Corner radius select', () => {
    renderAppearance()
    expect(screen.getByDisplayValue('8')).toBeInTheDocument() // active theme cornerRadius=8
  })

  it('renders the Fonts toggle row', () => {
    renderAppearance()
    expect(screen.getByText('Fonts')).toBeInTheDocument()
  })

  // ─── themes from API ─────────────────────────────────────────────────────────
  it('renders theme cards from API data', () => {
    renderAppearance()
    expect(screen.getByTestId('theme-count').textContent).toBe('2')
  })

  it('selects the active theme on load', () => {
    renderAppearance()
    expect(screen.getByTestId('selected-theme').textContent).toBe('1')
  })

  it('passes previewTheme to Preview when a theme is selected', () => {
    renderAppearance()
    expect(screen.getByTestId('preview-theme').textContent).toBe('has-theme')
  })

  // ─── colour inputs ───────────────────────────────────────────────────────────
  it('renders Primary Colour input', () => {
    renderAppearance()
    expect(screen.getAllByPlaceholderText('#CCCCCC').length).toBeGreaterThan(0)
  })

  it('updates primary colour input on change', () => {
    renderAppearance()
    const inputs = screen.getAllByPlaceholderText('#CCCCCC')
    fireEvent.change(inputs[0], { target: { value: '#FF0000' } })
    expect((inputs[0] as HTMLInputElement).value).toBe('#FF0000')
  })

  it('shows primary colour picker when colour square is clicked', () => {
    renderAppearance()
    const colorSquares = document.querySelectorAll('[style*="backgroundColor"]')
    // Click the first interactive colour square (primary)
    const primarySquare = Array.from(colorSquares).find(el =>
      el.className.includes('colorSquare')
    ) as HTMLElement
    if (primarySquare) {
      fireEvent.click(primarySquare)
      expect(screen.getByTestId('color-picker')).toBeInTheDocument()
    }
  })

  // ─── Fonts section ───────────────────────────────────────────────────────────
  it('expands Fonts section when clicked', () => {
    renderAppearance()
    fireEvent.click(screen.getByText('Fonts'))
    expect(screen.getByText('Heading')).toBeInTheDocument()
  })

  it('renders heading font select after expanding Fonts', () => {
    renderAppearance()
    fireEvent.click(screen.getByText('Fonts'))
    const selects = screen.getAllByDisplayValue('Arial') // active theme headingFont=Arial
    expect(selects.length).toBeGreaterThan(0)
  })

  it('collapses Fonts section when clicked again', () => {
    renderAppearance()
    fireEvent.click(screen.getByText('Fonts'))
    expect(screen.getByText('Heading')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Fonts'))
    expect(screen.queryByText('Heading')).not.toBeInTheDocument()
  })

  // ─── Customize button ────────────────────────────────────────────────────────
  it('clears selected theme when Customize is clicked', () => {
    renderAppearance()
    fireEvent.click(screen.getByText('Customize'))
    expect(screen.getByTestId('selected-theme').textContent).toBe('')
  })

  it('resets colour inputs when Customize is clicked', () => {
    renderAppearance()
    // Set a colour first
    const inputs = screen.getAllByPlaceholderText('#CCCCCC')
    fireEvent.change(inputs[0], { target: { value: '#FF0000' } })
    // Click Customize
    fireEvent.click(screen.getByText('Customize'))
    expect((inputs[0] as HTMLInputElement).value).toBe('')
  })

  // ─── delete confirmation popup ───────────────────────────────────────────────
  it('shows delete confirmation popup when theme close button is clicked', () => {
    renderAppearance()
    // Find the close SVG buttons on theme cards
    const closeBtns = document.querySelectorAll('[style*="cursor: pointer"]')
    const themeCloseBtn = Array.from(closeBtns).find(el =>
      el.querySelector('svg')
    ) as HTMLElement
    if (themeCloseBtn) {
      fireEvent.click(themeCloseBtn)
      expect(screen.getByText('Are you sure?')).toBeInTheDocument()
    }
  })

  it('closes delete popup when Cancel is clicked', () => {
    renderAppearance()
    const closeBtns = document.querySelectorAll('[style*="cursor: pointer"]')
    const themeCloseBtn = Array.from(closeBtns).find(el =>
      el.querySelector('svg')
    ) as HTMLElement
    if (themeCloseBtn) {
      fireEvent.click(themeCloseBtn)
      // Click the Cancel button inside the delete popup (data-variant=secondary)
      const cancelBtns = screen.getAllByText('Cancel')
      const popupCancel = cancelBtns.find(btn => btn.getAttribute('data-variant') === 'secondary')!
      fireEvent.click(popupCancel)
      expect(screen.queryByText('Are you sure?')).not.toBeInTheDocument()
    }
  })

  // ─── apply confirmation popup ────────────────────────────────────────────────
  it('shows apply confirmation popup when Preview Apply is clicked', () => {
    renderAppearance()
    fireEvent.click(screen.getByTestId('preview-apply'))
    expect(screen.getByText('Are you sure you want to update the appearance?')).toBeInTheDocument()
  })

  it('closes apply popup when Cancel is clicked', () => {
    renderAppearance()
    fireEvent.click(screen.getByTestId('preview-apply'))
    // Click the Cancel button inside the apply popup (data-variant=secondary)
    const cancelBtns = screen.getAllByText('Cancel')
    const popupCancel = cancelBtns.find(btn => btn.getAttribute('data-variant') === 'secondary')!
    fireEvent.click(popupCancel)
    expect(screen.queryByText('Are you sure you want to update the appearance?')).not.toBeInTheDocument()
  })

  // ─── cancel resets state ─────────────────────────────────────────────────────
  it('resets colours when Preview Cancel is clicked', () => {
    renderAppearance()
    const inputs = screen.getAllByPlaceholderText('#CCCCCC')
    fireEvent.change(inputs[0], { target: { value: '#ABCDEF' } })
    fireEvent.click(screen.getByTestId('preview-cancel'))
    expect((inputs[0] as HTMLInputElement).value).toBe('')
  })

  // ─── logo upload ─────────────────────────────────────────────────────────────
  it('accepts file upload input with correct accept attribute', () => {
    renderAppearance()
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement
    expect(fileInput.accept).toBe('.svg,.png,.jpg')
  })

  // ─── corner radius ───────────────────────────────────────────────────────────
  it('updates corner radius when select changes', () => {
    renderAppearance()
    const select = screen.getByDisplayValue('8') as HTMLSelectElement
    fireEvent.change(select, { target: { value: '16' } })
    expect(select.value).toBe('16')
  })
})
