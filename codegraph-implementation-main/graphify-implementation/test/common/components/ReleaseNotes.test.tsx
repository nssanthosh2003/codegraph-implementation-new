import React from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { ReleaseNotes } from '@/common/components/ReleaseNotes/ReleaseNotes'
import * as releaseNotesParser from '@/common/utils/releaseNotesParser'
import type { ReleaseNotesData } from '@/common/utils/releaseNotesParser'

// ─── Mocks ───────────────────────────────────────────────────────────────────

jest.mock('@/common/utils/releaseNotesParser', () => ({
  fetchAllAvailableReleaseNotes: jest.fn(),
}))

// ─── Fixtures ────────────────────────────────────────────────────────────────

const mockRelease1: ReleaseNotesData = {
  version: '1.1.0',
  releaseDate: '2024-01-15',
  releaseType: 'Minor',
  sections: [
    {
      type: 'newFeatures',
      emoji: '✨',
      title: 'New Features',
      items: [
        { name: 'Flight Search', description: 'Improved flight search experience' },
        { name: 'Cart', description: 'New cart management flow' },
      ],
      categories: undefined,
    },
    {
      type: 'bugFixes',
      emoji: '🐛',
      title: 'Bug Fixes',
      items: [{ name: 'Login', description: 'Fixed login redirect issue' }],
      categories: undefined,
    },
  ],
}

const mockRelease2: ReleaseNotesData = {
  version: '1.0.0',
  releaseDate: '2024-01-01',
  releaseType: 'Major',
  sections: [
    {
      type: 'newFeatures',
      emoji: '🚀',
      title: 'Initial Release',
      items: [{ name: 'Core', description: 'Initial platform launch' }],
      categories: undefined,
    },
  ],
}

const mockReleaseWithCategories: ReleaseNotesData = {
  version: '2.0.0',
  releaseDate: '2024-03-01',
  releaseType: 'Major',
  sections: [
    {
      type: 'featureAvailability',
      emoji: '📋',
      title: 'Feature Availability',
      items: [],
      categories: [
        {
          name: 'Service Center UI',
          emoji: '🏢',
          features: [
            { name: 'Booking', description: 'Full booking flow', icon: '✅', availability: 'available' },
          ],
        },
        {
          name: 'ARD Web',
          emoji: '🌐',
          features: [
            { name: 'Reports', description: 'Available via redirect', icon: '🔗', availability: 'redirect' },
          ],
        },
      ],
    },
  ],
}

const mockFetch = releaseNotesParser.fetchAllAvailableReleaseNotes as jest.Mock

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('ReleaseNotes', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  // ── Loading state ──────────────────────────────────────────────────────────

  it('shows loading state initially', async () => {
    mockFetch.mockReturnValue(new Promise(() => {})) // never resolves
    render(<ReleaseNotes />)
    expect(screen.getByText('Loading release notes...')).toBeInTheDocument()
  })

  // ── Empty / error state ────────────────────────────────────────────────────

  it('shows "No release notes available" when fetch returns empty array', async () => {
    mockFetch.mockResolvedValue([])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getByText('No release notes available')).toBeInTheDocument()
    })
  })

  it('shows "No release notes available" when fetch throws', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'))
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getByText('No release notes available')).toBeInTheDocument()
    })
  })

  // ── Successful render ──────────────────────────────────────────────────────

  it('renders "Release Notes" title after loading', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getByText('Release Notes')).toBeInTheDocument()
    })
  })

  it('renders the latest version info', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getAllByText('Version 1.1.0').length).toBeGreaterThan(0)
      expect(screen.getByText(/Released on 2024-01-15/)).toBeInTheDocument()
      expect(screen.getByText(/Minor release/)).toBeInTheDocument()
    })
  })

  it('renders version tabs for all releases', async () => {
    mockFetch.mockResolvedValue([mockRelease1, mockRelease2])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getAllByText('Version 1.1.0').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Version 1.0.0').length).toBeGreaterThan(0)
    })
  })

  it('renders section titles with emojis', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getByText('New Features')).toBeInTheDocument()
      expect(screen.getByText('Bug Fixes')).toBeInTheDocument()
      expect(screen.getByText('✨')).toBeInTheDocument()
      expect(screen.getByText('🐛')).toBeInTheDocument()
    })
  })

  it('renders section items with name and description', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getByText('Flight Search:')).toBeInTheDocument()
      expect(screen.getByText('Improved flight search experience')).toBeInTheDocument()
      expect(screen.getByText('Cart:')).toBeInTheDocument()
      expect(screen.getByText('New cart management flow')).toBeInTheDocument()
    })
  })

  it('renders bullet dots for regular section items', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    render(<ReleaseNotes />)
    await waitFor(() => {
      const dots = screen.getAllByText('•')
      expect(dots.length).toBeGreaterThan(0)
    })
  })

  // ── Version tab switching ──────────────────────────────────────────────────

  it('switches content when a version tab is clicked', async () => {
    mockFetch.mockResolvedValue([mockRelease1, mockRelease2])
    render(<ReleaseNotes />)
    await waitFor(() => screen.getAllByText('Version 1.1.0'))

    // Click the second version tab in the sidebar
    const tabs = screen.getAllByText('Version 1.0.0')
    fireEvent.click(tabs[0])

    await waitFor(() => {
      expect(screen.getByText('Initial Release')).toBeInTheDocument()
      expect(screen.getByText('Core:')).toBeInTheDocument()
    })
  })

  it('first release is selected by default', async () => {
    mockFetch.mockResolvedValue([mockRelease1, mockRelease2])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getAllByText('Version 1.1.0').length).toBeGreaterThan(0)
      expect(screen.getByText('New Features')).toBeInTheDocument()
    })
  })

  // ── Close button ───────────────────────────────────────────────────────────

  it('does not render close button by default', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    render(<ReleaseNotes />)
    await waitFor(() => screen.getByText('Release Notes'))
    expect(screen.queryByLabelText('Close release notes')).not.toBeInTheDocument()
  })

  it('renders close button when showCloseButton=true and onClose provided', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    const onClose = jest.fn()
    render(<ReleaseNotes showCloseButton onClose={onClose} />)
    await waitFor(() => {
      expect(screen.getByLabelText('Close release notes')).toBeInTheDocument()
    })
  })

  it('does not render close button when showCloseButton=true but onClose is missing', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    render(<ReleaseNotes showCloseButton />)
    await waitFor(() => screen.getByText('Release Notes'))
    expect(screen.queryByLabelText('Close release notes')).not.toBeInTheDocument()
  })

  it('calls onClose when close button is clicked', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    const onClose = jest.fn()
    render(<ReleaseNotes showCloseButton onClose={onClose} />)
    await waitFor(() => screen.getByLabelText('Close release notes'))
    fireEvent.click(screen.getByLabelText('Close release notes'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  // ── Feature availability (categories) ─────────────────────────────────────

  it('renders feature availability categories when present', async () => {
    mockFetch.mockResolvedValue([mockReleaseWithCategories])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getByText('Service Center UI')).toBeInTheDocument()
      expect(screen.getByText('ARD Web')).toBeInTheDocument()
    })
  })

  it('renders category emojis', async () => {
    mockFetch.mockResolvedValue([mockReleaseWithCategories])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getByText('🏢')).toBeInTheDocument()
      expect(screen.getByText('🌐')).toBeInTheDocument()
    })
  })

  it('renders feature items inside categories', async () => {
    mockFetch.mockResolvedValue([mockReleaseWithCategories])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getByText('Booking:')).toBeInTheDocument()
      expect(screen.getByText('Full booking flow')).toBeInTheDocument()
      expect(screen.getByText('Reports:')).toBeInTheDocument()
      expect(screen.getByText('Available via redirect')).toBeInTheDocument()
    })
  })

  it('renders feature icons for availability items', async () => {
    mockFetch.mockResolvedValue([mockReleaseWithCategories])
    render(<ReleaseNotes />)
    await waitFor(() => {
      expect(screen.getByText('✅')).toBeInTheDocument()
      expect(screen.getByText('🔗')).toBeInTheDocument()
    })
  })

  // ── fetchAllAvailableReleaseNotes called correctly ─────────────────────────

  it('calls fetchAllAvailableReleaseNotes with default baseUrl', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    render(<ReleaseNotes />)
    await waitFor(() => screen.getByText('Release Notes'))
    expect(mockFetch).toHaveBeenCalledWith('/releases')
  })

  it('calls fetchAllAvailableReleaseNotes with custom baseUrl', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    render(<ReleaseNotes baseUrl="/custom/releases" />)
    await waitFor(() => screen.getByText('Release Notes'))
    expect(mockFetch).toHaveBeenCalledWith('/custom/releases')
  })

  it('calls fetchAllAvailableReleaseNotes exactly once on mount', async () => {
    mockFetch.mockResolvedValue([mockRelease1])
    render(<ReleaseNotes />)
    await waitFor(() => screen.getByText('Release Notes'))
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })
})
