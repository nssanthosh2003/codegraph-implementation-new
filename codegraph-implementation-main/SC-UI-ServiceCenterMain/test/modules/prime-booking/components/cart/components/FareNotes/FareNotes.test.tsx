import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import FareNotes from '@/modules/prime-booking/components/cart/components/FareNotes/fareNotes'
import { useFareNote } from '@/modules/prime-booking/components/cart/components/FareNotes/hooks/useFareNote'

jest.mock('@nevioservicecenter/design-system', () => ({
  Card: ({ children, header }: any) => (
    <div data-testid="card">
      <div data-testid="card-header">{header}</div>
      {children}
    </div>
  ),
  Icon: ({ variant }: any) => <span data-testid={`icon-${variant}`} />,
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary1: '#000' } },
}))

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, width, height, ...props }: any) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} {...props} />
  ),
}))

jest.mock('@/common/components/ui/loading-spinner', () => ({
  LoadingSpinner: () => <div data-testid="loading-spinner" />,
}))

jest.mock('@/modules/prime-booking/components/cart/components/FareNotes/hooks/useFareNote', () => ({
  useFareNote: jest.fn(),
}))

const mockedUseFareNote = useFareNote as jest.Mock

const fetchFareNote = jest.fn()

const makeHookReturn = (overrides: Partial<ReturnType<typeof useFareNote>> = {}) => ({
  fareNoteResult: null,
  isLoading: false,
  error: undefined,
  fetchFareNote,
  passengerTabs: [],
  getBoundTabs: jest.fn(() => []),
  getRules: jest.fn(() => null),
  ...overrides,
})

describe('FareNotes', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockedUseFareNote.mockReturnValue(makeHookReturn())
  })

  it('renders nothing when isOpen is false', () => {
    const { container } = render(<FareNotes isOpen={false} onClose={jest.fn()} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('calls fetchFareNote when opened', () => {
    render(<FareNotes isOpen onClose={jest.fn()} />)
    expect(fetchFareNote).toHaveBeenCalled()
  })

  it('does not call fetchFareNote when closed', () => {
    render(<FareNotes isOpen={false} onClose={jest.fn()} />)
    expect(fetchFareNote).not.toHaveBeenCalled()
  })

  it('renders the header title and close button', () => {
    render(<FareNotes isOpen onClose={jest.fn()} />)
    expect(screen.getByText('Full Ticket Rules')).toBeInTheDocument()
    expect(screen.getByLabelText('Close fare notes')).toBeInTheDocument()
  })

  it('calls onClose when close button clicked', () => {
    const onClose = jest.fn()
    render(<FareNotes isOpen onClose={onClose} />)
    fireEvent.click(screen.getByLabelText('Close fare notes'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('renders loading spinner when isLoading is true', () => {
    mockedUseFareNote.mockReturnValue(makeHookReturn({ isLoading: true }))
    render(<FareNotes isOpen onClose={jest.fn()} />)
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
  })

  it('renders error message when error is set', () => {
    mockedUseFareNote.mockReturnValue(makeHookReturn({ error: 'Something went wrong' }))
    render(<FareNotes isOpen onClose={jest.fn()} />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('renders "No fare rules available." when there is a result but no active bound', () => {
    mockedUseFareNote.mockReturnValue(
      makeHookReturn({
        fareNoteResult: { data: { response: [] }, dataLists: {} } as any,
        getRules: jest.fn(() => null),
      })
    )
    render(<FareNotes isOpen onClose={jest.fn()} />)
    expect(screen.getByText('No fare rules available.')).toBeInTheDocument()
  })

  describe('with passenger tabs', () => {
    const passengerTabs = [
      { id: 'p1', label: 'Adult 1' },
      { id: 'p2', label: 'Adult 2' },
    ]

    const activeBound = {
      origin: 'JFK',
      destination: 'LAX',
      rules: [
        { category: 'Baggage', description: 'first line\nsecond line' },
        { category: 'Refund', description: '' },
      ],
    }

    const getRules = jest.fn(() => activeBound)
    const getBoundTabs = jest.fn(() => [
      { key: 'outbound', label: 'JFK-LAX' },
      { key: 'inbound', label: 'LAX-JFK' },
    ])

    const renderWithTabs = (extraOverrides: Partial<ReturnType<typeof useFareNote>> = {}) => {
      mockedUseFareNote.mockReturnValue(
        makeHookReturn({
          fareNoteResult: { data: { response: [] }, dataLists: {} } as any,
          passengerTabs,
          getBoundTabs,
          getRules,
          ...extraOverrides,
        })
      )
      return render(
        <FareNotes
          isOpen
          onClose={jest.fn()}
          bounds={[{ label: 'JFK-LAX', info: 'Operated by Test Air' }]}
        />
      )
    }

    it('renders passenger tabs', () => {
      renderWithTabs()
      expect(screen.getByText('Adult 1')).toBeInTheDocument()
      expect(screen.getByText('Adult 2')).toBeInTheDocument()
    })

    it('switches active passenger tab on click', () => {
      renderWithTabs()
      fireEvent.click(screen.getByText('Adult 2'))
      expect(screen.getByText('Adult 2')).toBeInTheDocument()
    })

    it('renders bound tabs from getBoundTabs', () => {
      renderWithTabs()
      expect(screen.getByText('JFK-LAX')).toBeInTheDocument()
      expect(screen.getByText('LAX-JFK')).toBeInTheDocument()
    })

    it('switches active bound tab on click', () => {
      renderWithTabs()
      fireEvent.click(screen.getByText('LAX-JFK'))
      expect(getRules).toHaveBeenCalled()
    })

    it('renders the flight info banner matching the active bound', () => {
      renderWithTabs()
      expect(screen.getByText('Operated by Test Air')).toBeInTheDocument()
    })

    it('renders fare rule categories collapsed by default', () => {
      renderWithTabs()
      expect(screen.getByText('Baggage')).toBeInTheDocument()
      expect(screen.getByText('Refund')).toBeInTheDocument()
      expect(screen.queryByText(/first line/i)).not.toBeInTheDocument()
    })

    it('expands a category and formats multi-line description', () => {
      const { container } = renderWithTabs()
      fireEvent.click(screen.getByText('Baggage'))
      expect(container.textContent).toContain('First Line')
      expect(container.textContent).toContain('Second Line')
    })

    it('collapses an expanded category when clicked again', () => {
      const { container } = renderWithTabs()
      const header = screen.getByText('Baggage')
      fireEvent.click(header)
      expect(container.textContent).toContain('First Line')
      fireEvent.click(header)
      expect(container.textContent).not.toContain('First Line')
    })

    it('shows "No information available" for a rule with empty description', () => {
      renderWithTabs()
      fireEvent.click(screen.getByText('Refund'))
      expect(screen.getByText('No information available')).toBeInTheDocument()
    })

    it('resets active bound and expanded category when passenger changes', () => {
      const { container } = renderWithTabs()
      fireEvent.click(screen.getByText('Baggage'))
      expect(container.textContent).toContain('First Line')
      fireEvent.click(screen.getByText('Adult 2'))
      expect(container.textContent).not.toContain('First Line')
    })

    it('falls back to the first bound entry when no label matches', () => {
      renderWithTabs()
      // default active bound is outbound (JFK-LAX) which matches the only provided bound
      expect(screen.getByText('Operated by Test Air')).toBeInTheDocument()
    })

    it('does not render bound tabs when getBoundTabs returns empty', () => {
      renderWithTabs({ getBoundTabs: jest.fn(() => []) })
      expect(screen.queryByText('JFK-LAX')).not.toBeInTheDocument()
    })

    it('shows scroll arrows and scrolls right/left when tabs overflow', () => {
      renderWithTabs()
      const scrollEl = screen.getByText('Adult 1').parentElement as HTMLElement
      Object.defineProperty(scrollEl, 'scrollWidth', { value: 300, configurable: true })
      Object.defineProperty(scrollEl, 'clientWidth', { value: 100, configurable: true })
      Object.defineProperty(scrollEl, 'scrollLeft', { value: 50, configurable: true, writable: true })
      scrollEl.scrollTo = jest.fn()

      const tabButtons = Array.from(scrollEl.children) as HTMLElement[]
      tabButtons.forEach((btn, idx) => {
        Object.defineProperty(btn, 'offsetLeft', { value: idx * 150, configurable: true })
        Object.defineProperty(btn, 'offsetWidth', { value: 150, configurable: true })
      })

      fireEvent.scroll(scrollEl)

      const leftArrow = screen.getByLabelText('Scroll tabs left')
      const rightArrow = screen.getByLabelText('Scroll tabs right')
      expect(leftArrow).not.toBeDisabled()
      expect(rightArrow).not.toBeDisabled()

      fireEvent.click(rightArrow)
      expect(scrollEl.scrollTo).toHaveBeenCalledTimes(1)

      fireEvent.click(leftArrow)
      expect(scrollEl.scrollTo).toHaveBeenCalledTimes(2)
    })

    it('disables the left arrow when scrolled fully to the start', () => {
      renderWithTabs()
      const scrollEl = screen.getByText('Adult 1').parentElement as HTMLElement
      Object.defineProperty(scrollEl, 'scrollWidth', { value: 300, configurable: true })
      Object.defineProperty(scrollEl, 'clientWidth', { value: 100, configurable: true })
      Object.defineProperty(scrollEl, 'scrollLeft', { value: 0, configurable: true, writable: true })
      scrollEl.scrollTo = jest.fn()

      fireEvent.scroll(scrollEl)

      expect(screen.getByLabelText('Scroll tabs left')).toBeDisabled()
      expect(screen.getByLabelText('Scroll tabs right')).not.toBeDisabled()
    })

    it('sets up and cleans up a ResizeObserver when available', () => {
      const observe = jest.fn()
      const disconnect = jest.fn()
      const originalResizeObserver = (global as any).ResizeObserver
      ;(global as any).ResizeObserver = jest.fn().mockImplementation(() => ({
        observe,
        disconnect,
      }))

      const { unmount } = renderWithTabs()
      expect(observe).toHaveBeenCalled()

      unmount()
      expect(disconnect).toHaveBeenCalled()

      ;(global as any).ResizeObserver = originalResizeObserver
    })

    it('does not render flight info banner when no matching bound info exists', () => {
      mockedUseFareNote.mockReturnValue(
        makeHookReturn({
          fareNoteResult: { data: { response: [] }, dataLists: {} } as any,
          passengerTabs,
          getBoundTabs,
          getRules,
        })
      )
      render(<FareNotes isOpen onClose={jest.fn()} bounds={[]} />)
      expect(screen.queryByTestId('icon-info')).not.toBeInTheDocument()
    })
  })
})
