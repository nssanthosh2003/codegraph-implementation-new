import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'

// ─── Mocks ───────────────────────────────────────────────────────────────────

jest.mock('@nevioservicecenter/design-system', () => ({
  Card: ({ children, header, variant }: any) => (
    <div data-testid={`card-${variant || 'default'}`}>
      {header && <div data-testid="card-header">{header}</div>}
      <div>{children}</div>
    </div>
  ),
  Button: ({ children, onClick }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
  CloseButton: ({ onClick }: any) => (
    <button aria-label="Close" onClick={onClick} data-testid="close-button" />
  ),
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary1: '#000' } },
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ labels: null }),
}))

jest.mock('@/modules/prime-booking/components/flight-result/utils/service-utils', () => ({
  getTranslatedServicesForSKU: jest.fn(() => []),
  setTranslationCache: jest.fn(),
}))

jest.mock('@/common/lib/utils', () => ({
  cn: (...args: any[]) => args.filter(Boolean).join(' '),
}))

// ─── custom-icons ─────────────────────────────────────────────────────────────

import {
  MailIcon, PackageIcon, KeyboardTabIcon, CopyIcon, FlightStatusIcon,
  HistoryIcon, HotelIcon, CreateOrderIcon, GroupOrderIcon, PersonIcon,
  PackageAltIcon, PhoneCallIcon, ShoppingCartIcon, ChevronDownIcon,
  ChevronUpIcon, CloseSmallIcon, CloseWhiteIcon, RefreshIcon, TravelIcon,
  TravelAltIcon, ThumbUpIcon, SparklesIcon, TrainAltIcon, StarFilledIcon,
  StarIcon, DiamondIcon, ToolsIcon, TrainIcon, SplitSceneIcon, WidgetsIcon,
  SmartPadIcon,
} from '@/common/components/cart-component/custom-icons'

describe('custom-icons', () => {
  const iconCases: [React.FC<any>, string, string][] = [
    [MailIcon, 'Mail', '/icons/mail.svg'],
    [PackageIcon, 'Package', '/icons/package.svg'],
    [KeyboardTabIcon, 'Tab', '/icons/keyboard-tab.svg'],
    [CopyIcon, 'Copy', '/icons/copy.svg'],
    [FlightStatusIcon, 'Flight Status', '/icons/flight-status.svg'],
    [HistoryIcon, 'History', '/icons/history.svg'],
    [HotelIcon, 'Hotel', '/icons/hotel.svg'],
    [CreateOrderIcon, 'Create Order', '/icons/create-order.svg'],
    [GroupOrderIcon, 'Group Order', '/icons/group-order.svg'],
    [PersonIcon, 'Person', '/icons/person.svg'],
    [PackageAltIcon, 'Package', '/icons/package-alt.svg'],
    [PhoneCallIcon, 'Phone', '/icons/phone-call.svg'],
    [ShoppingCartIcon, 'Shopping Cart', '/icons/shopping-cart.svg'],
    [ChevronDownIcon, 'Chevron Down', '/icons/chevron-down.svg'],
    [ChevronUpIcon, 'Chevron Up', '/icons/chevron-up.svg'],
    [CloseSmallIcon, 'Close', '/icons/close-small.svg'],
    [CloseWhiteIcon, 'Close', '/icons/close-white.svg'],
    [RefreshIcon, 'Refresh', '/icons/refresh.svg'],
    [TravelIcon, 'Travel', '/icons/travel.svg'],
    [TravelAltIcon, 'Travel', '/icons/travel-alt.svg'],
    [ThumbUpIcon, 'Thumb Up', '/icons/thumb-up.svg'],
    [SparklesIcon, 'Sparkles', '/icons/sparkles.svg'],
    [TrainAltIcon, 'Train', '/icons/train-alt.svg'],
    [StarFilledIcon, 'Star', '/icons/star-filled.svg'],
    [StarIcon, 'Star', '/icons/star.svg'],
    [DiamondIcon, 'Diamond', '/icons/diamond.svg'],
    [ToolsIcon, 'Tools', '/icons/tools.svg'],
    [TrainIcon, 'Train', '/icons/train.svg'],
    [SplitSceneIcon, 'Split Scene', '/icons/split-scene.svg'],
    [WidgetsIcon, 'Widgets', '/icons/widgets.svg'],
    [SmartPadIcon, 'Smart Pad', '/icons/SmartPad.svg'],
  ]

  it.each(iconCases)('%s renders with correct alt and src', (Icon, alt, src) => {
    render(<Icon />)
    const img = screen.getByAltText(alt)
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('src', src)
  })

  it('applies custom className and size', () => {
    render(<MailIcon className="custom-class" size={32} />)
    const img = screen.getByAltText('Mail')
    expect(img).toHaveAttribute('width', '32')
    expect(img).toHaveAttribute('height', '32')
    expect(img).toHaveClass('custom-class')
  })

  it('uses default size when none provided', () => {
    render(<MailIcon />)
    const img = screen.getByAltText('Mail')
    expect(img).toHaveAttribute('width', '14')
    expect(img).toHaveAttribute('height', '14')
  })

  it('SmartPadIcon applies custom style', () => {
    render(<SmartPadIcon style={{ opacity: 0.5 }} />)
    expect(screen.getByAltText('Smart Pad')).toBeInTheDocument()
  })
})

// ─── ThemeLoader ──────────────────────────────────────────────────────────────

import { ThemeLoader } from '@/common/components/cart-component/ThemeLoader'

describe('ThemeLoader', () => {
  it('renders loading spinner with "Loading theme..." text', () => {
    render(<ThemeLoader />)
    expect(screen.getByText('Loading theme...')).toBeInTheDocument()
  })

  it('renders a spinner element', () => {
    const { container } = render(<ThemeLoader />)
    expect(container.querySelector('.animate-spin')).toBeInTheDocument()
  })
})

// ─── Modal ────────────────────────────────────────────────────────────────────

import { Modal } from '@/common/components/cart-component/Modal'

describe('Modal', () => {
  const onClose = jest.fn()

  beforeEach(() => jest.clearAllMocks())

  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <Modal isOpen={false} onClose={onClose}><p>Content</p></Modal>
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('renders children when isOpen is true', () => {
    render(<Modal isOpen onClose={onClose}><p>Modal Content</p></Modal>)
    expect(screen.getByText('Modal Content')).toBeInTheDocument()
  })

  it('renders title when provided', () => {
    render(<Modal isOpen onClose={onClose} title="Test Title"><p>Content</p></Modal>)
    expect(screen.getByText('Test Title')).toBeInTheDocument()
  })

  it('renders close button by default', () => {
    render(<Modal isOpen onClose={onClose}><p>Content</p></Modal>)
    expect(screen.getByLabelText('Close modal')).toBeInTheDocument()
  })

  it('hides close button when showCloseButton is false', () => {
    render(<Modal isOpen onClose={onClose} showCloseButton={false}><p>Content</p></Modal>)
    expect(screen.queryByLabelText('Close modal')).not.toBeInTheDocument()
  })

  it('calls onClose when close button is clicked', () => {
    render(<Modal isOpen onClose={onClose}><p>Content</p></Modal>)
    fireEvent.click(screen.getByLabelText('Close modal'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when backdrop is clicked', () => {
    const { container } = render(<Modal isOpen onClose={onClose}><p>Content</p></Modal>)
    const backdrop = container.firstChild as HTMLElement
    fireEvent.click(backdrop)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose on backdrop click when closeOnBackdropClick is false', () => {
    const { container } = render(
      <Modal isOpen onClose={onClose} closeOnBackdropClick={false}><p>Content</p></Modal>
    )
    const backdrop = container.firstChild as HTMLElement
    fireEvent.click(backdrop)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('calls onClose on Escape key press', () => {
    render(<Modal isOpen onClose={onClose}><p>Content</p></Modal>)
    act(() => { fireEvent.keyDown(document, { key: 'Escape' }) })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose on Escape when closeOnEscKey is false', () => {
    render(<Modal isOpen onClose={onClose} closeOnEscKey={false}><p>Content</p></Modal>)
    act(() => { fireEvent.keyDown(document, { key: 'Escape' }) })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('sets body overflow to hidden when open', () => {
    render(<Modal isOpen onClose={onClose}><p>Content</p></Modal>)
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('restores body overflow when closed', () => {
    const { rerender } = render(<Modal isOpen onClose={onClose}><p>Content</p></Modal>)
    rerender(<Modal isOpen={false} onClose={onClose}><p>Content</p></Modal>)
    expect(document.body.style.overflow).toBe('unset')
  })

  it('does not call onClose when clicking inside modal content', () => {
    render(<Modal isOpen onClose={onClose}><p data-testid="inner">Content</p></Modal>)
    fireEvent.click(screen.getByTestId('inner'))
    expect(onClose).not.toHaveBeenCalled()
  })
})

// ─── CabinDetails ─────────────────────────────────────────────────────────────

import CabinDetails from '@/common/components/cart-component/CabinDetails/CabinDetails'
import { getTranslatedServicesForSKU } from '@/modules/prime-booking/components/flight-result/utils/service-utils'

const mockBound: any = {
  sku: {
    SKUName: 'Economy Flex',
    restrictions: ['restriction-1'],
  },
  dataList: {
    flights: {},
    aircraft: {},
    services: {},
    restrictions: {
      'restriction-1': 'Non-refundable',
    },
  },
}

describe('CabinDetails', () => {
  const onClose = jest.fn()

  beforeEach(() => jest.clearAllMocks())

  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <CabinDetails bound={mockBound} isOpen={false} onClose={onClose} />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('renders SKU name when open', () => {
    render(<CabinDetails bound={mockBound} isOpen onClose={onClose} />)
    expect(screen.getByText('Economy Flex')).toBeInTheDocument()
  })

  it('renders restriction text', () => {
    render(<CabinDetails bound={mockBound} isOpen onClose={onClose} />)
    expect(screen.getByText('Non-refundable')).toBeInTheDocument()
  })

  it('renders "No services available" when services list is empty', () => {
    (getTranslatedServicesForSKU as jest.Mock).mockReturnValue([])
    render(<CabinDetails bound={mockBound} isOpen onClose={onClose} />)
    expect(screen.getByText('No services available')).toBeInTheDocument()
  })

  it('renders translated services when available', () => {
    (getTranslatedServicesForSKU as jest.Mock).mockReturnValue(['Wi-Fi', 'Meal'])
    render(<CabinDetails bound={mockBound} isOpen onClose={onClose} />)
    expect(screen.getByText('Wi-Fi')).toBeInTheDocument()
    expect(screen.getByText('Meal')).toBeInTheDocument()
  })

  it('renders "No terms and conditions available" when restrictions are empty', () => {
    const boundNoRestrictions = { ...mockBound, sku: { ...mockBound.sku, restrictions: [] } }
    render(<CabinDetails bound={boundNoRestrictions} isOpen onClose={onClose} />)
    expect(screen.getByText('No terms and conditions available')).toBeInTheDocument()
  })

  it('calls onClose when close button is clicked', () => {
    render(<CabinDetails bound={mockBound} isOpen onClose={onClose} />)
    fireEvent.click(screen.getByTestId('close-button'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when Continue button is clicked', () => {
    render(<CabinDetails bound={mockBound} isOpen onClose={onClose} />)
    fireEvent.click(screen.getByText('Continue'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
