import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import Header from '@/common/components/Header/Header'

const mockPush = jest.fn()
const mockPathname = jest.fn(() => '/en')
const mockStartNewSearch = jest.fn()
const mockChangeLanguage = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => mockPathname(),
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: jest.fn(),
    changeLanguage: mockChangeLanguage,
    currentLocale: 'en',
  }),
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: () => ({ startNewSearch: mockStartNewSearch }),
}))

jest.mock('@/common/contexts/DynamicThemeProvider', () => ({
  useDynamicTheme: () => ({ logoUrl: 'http://example.com/logo.png' }),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`} />,
}))

jest.mock('@/common/components/ReleaseNotes', () => ({
  ReleaseNotes: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="release-notes">
      <button onClick={onClose}>Close</button>
    </div>
  ),
}))

jest.mock('next-auth/react', () => ({ signOut: jest.fn() }))
jest.mock('@/common/lib/PermissionGuard', () => ({ __esModule: true, default: ({ children }: any) => children }))

describe('Header', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockPathname.mockReturnValue('/en')
  })

  it('renders logos and ARD Web Home link after mount', () => {
    render(<Header />)
    expect(screen.getByAltText('Amadeus Nevio Logo')).toBeInTheDocument()
    expect(screen.getByAltText('Brand Logo')).toBeInTheDocument()
    expect(screen.getByLabelText('Open ARD Web Home in new tab')).toBeInTheDocument()
  })

  it('calls startNewSearch when logo button is clicked', () => {
    render(<Header />)
    fireEvent.click(screen.getByLabelText('Start new search - Return to homepage'))
    expect(mockStartNewSearch).toHaveBeenCalledTimes(1)
  })

  describe('user dropdown', () => {
    it('opens user dropdown when user button is clicked', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open user menu'))
      expect(screen.getByLabelText('Navigate to admin portal')).toBeInTheDocument()
      expect(screen.getByLabelText('Sign out (currently disabled)')).toBeInTheDocument()
    })

    it('closes user dropdown when clicked again', () => {
      render(<Header />)
      const userBtn = screen.getByLabelText('Open user menu')
      fireEvent.click(userBtn)
      fireEvent.click(userBtn)
      expect(screen.queryByLabelText('Navigate to admin portal')).not.toBeInTheDocument()
    })

    it('navigates to admin-panel when not on admin page', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open user menu'))
      fireEvent.click(screen.getByLabelText('Navigate to admin portal'))
      expect(mockPush).toHaveBeenCalledWith('/en/admin-panel')
    })

    it('navigates to home when on admin page', () => {
      mockPathname.mockReturnValue('/en/admin-panel')
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open user menu'))
      fireEvent.click(screen.getByLabelText('Navigate to home page'))
      expect(mockPush).toHaveBeenCalledWith('/en')
    })

    it('shows "Home" button text when on admin page', () => {
      mockPathname.mockReturnValue('/en/admin-panel')
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open user menu'))
      expect(screen.getByText('Home')).toBeInTheDocument()
    })

    it('shows "Admin Portal" button text when not on admin page', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open user menu'))
      expect(screen.getByText('Admin Portal')).toBeInTheDocument()
    })

    it('sign-out button is disabled', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open user menu'))
      expect(screen.getByLabelText('Sign out (currently disabled)')).toBeDisabled()
    })
  })

  describe('extras dropdown', () => {
    it('opens extras dropdown when extras button is clicked', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open extras menu'))
      expect(screen.getByLabelText('View release notes and version history')).toBeInTheDocument()
      expect(screen.getByLabelText('View third party notices')).toBeInTheDocument()
    })

    it('closes extras dropdown when clicked again', () => {
      render(<Header />)
      const extrasBtn = screen.getByLabelText('Open extras menu')
      fireEvent.click(extrasBtn)
      fireEvent.click(extrasBtn)
      expect(screen.queryByLabelText('View release notes and version history')).not.toBeInTheDocument()
    })

    it('opening user dropdown closes extras dropdown', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open extras menu'))
      fireEvent.click(screen.getByLabelText('Open user menu'))
      expect(screen.queryByLabelText('View release notes and version history')).not.toBeInTheDocument()
    })

    it('opening extras dropdown closes user dropdown', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open user menu'))
      fireEvent.click(screen.getByLabelText('Open extras menu'))
      expect(screen.queryByLabelText('Navigate to admin portal')).not.toBeInTheDocument()
    })
  })

  describe('release notes modal', () => {
    it('shows release notes modal when Release Notes is clicked', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open extras menu'))
      fireEvent.click(screen.getByLabelText('View release notes and version history'))
      expect(screen.getByTestId('release-notes')).toBeInTheDocument()
    })

    it('closes release notes modal via onClose callback', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open extras menu'))
      fireEvent.click(screen.getByLabelText('View release notes and version history'))
      fireEvent.click(screen.getByText('Close'))
      expect(screen.queryByTestId('release-notes')).not.toBeInTheDocument()
    })

    it('closes release notes modal on Escape key', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open extras menu'))
      fireEvent.click(screen.getByLabelText('View release notes and version history'))
      act(() => {
        fireEvent.keyDown(document, { key: 'Escape' })
      })
      expect(screen.queryByTestId('release-notes')).not.toBeInTheDocument()
    })

    it('closes release notes modal when clicking backdrop', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open extras menu'))
      fireEvent.click(screen.getByLabelText('View release notes and version history'))
      const overlay = screen.getByTestId('release-notes').parentElement!.parentElement!
      fireEvent.click(overlay)
      expect(screen.queryByTestId('release-notes')).not.toBeInTheDocument()
    })

    it('sets body overflow hidden when release notes open', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open extras menu'))
      fireEvent.click(screen.getByLabelText('View release notes and version history'))
      expect(document.body.style.overflow).toBe('hidden')
    })

    it('restores body overflow when release notes close', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open extras menu'))
      fireEvent.click(screen.getByLabelText('View release notes and version history'))
      fireEvent.click(screen.getByText('Close'))
      expect(document.body.style.overflow).toBe('unset')
    })
  })

  describe('click outside closes dropdowns', () => {
    it('closes dropdowns on document click', () => {
      render(<Header />)
      fireEvent.click(screen.getByLabelText('Open user menu'))
      act(() => {
        fireEvent.click(document)
      })
      expect(screen.queryByLabelText('Navigate to admin portal')).not.toBeInTheDocument()
    })
  })
})
