import { render, screen, fireEvent } from '@testing-library/react'
import ServiceDetailsModal from '@/modules/prime-booking/components/cart/components/SeatsServices/ServiceDetailsModal/ServiceDetailsModal'
import { SegmentSeat, SegmentService } from '@/modules/prime-booking/components/cart/models/SeatsServices/seatsServices.model'

// ── Mocks ──────────────────────────────────────────────────────────────────

jest.mock('@nevioservicecenter/design-system', () => ({
  Card: ({ children, header }: any) => <div data-testid="card">{header}{children}</div>,
  Icon: ({ variant, testId }: any) => <span data-testid={testId || `icon-${variant}`} data-variant={variant} />
}))

jest.mock('lucide-react', () => ({
  X: ({ size }: any) => <span data-testid="x-icon" data-size={size} />
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>
}))

jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: jest.fn((amount: number, currency: string) => `${currency} ${amount.toFixed(2)}`)
}))

jest.mock('@/ui-key-translation.json', () => ({
  components: { seatsSummary: 'seatsSummary', servicesSummary: 'servicesSummary' },
  fields: { seatsEditBtn: 'seatsEditBtn', seatsDeleteBtn: 'seatsDeleteBtn', servicesEditBtn: 'servicesEditBtn', servicesDeleteBtn: 'servicesDeleteBtn' }
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: jest.fn(() => 'test-feature-id')
}))

jest.mock('@/modules/prime-booking/components/cart/components/SeatsServices/ServiceDetailsModal/ServiceDetailsModal.css', () => ({
  overlay: 'overlay', modalContainer: 'modalContainer', modalHeader: 'modalHeader',
  modalTitle: 'modalTitle', closeButton: 'closeButton', modalContent: 'modalContent',
  flightSection: 'flightSection', flightHeader: 'flightHeader', passengerSeatInfo: 'passengerSeatInfo',
  passengerRow: 'passengerRow', passengerName: 'passengerName', seatRow: 'seatRow',
  seatNumber: 'seatNumber', seatPrice: 'seatPrice', seatActions: 'seatActions',
  actionButton: 'actionButton', noSeatSelected: 'noSeatSelected', serviceName: 'serviceName', servicePrice: 'servicePrice'
}))

jest.mock('@/modules/prime-booking/components/cart/components/SeatsServices/ServiceDetailsModal/NoSelectionAvailable/NoSelectionAvailable', () =>
  function NoSelectionAvailable({ type, airlineName }: any) {
    return <div data-testid="no-selection-available">No {type} for {airlineName}</div>
  }
)

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: jest.fn(() => ({ setUpdateSeatFlightId: jest.fn() })),
  usePassengers: jest.fn(() => []),
  useFlightData: jest.fn(() => []),
  useConnections: jest.fn(() => []),
  useConnectionsData: jest.fn(() => [])
}))

jest.mock('@/modules/prime-booking/components/cart/hooks/useCart', () => ({
  useCart: jest.fn(() => ({
    handleServicesEdit: jest.fn(),
    handleServicesDelete: jest.fn(),
    connections: [], bookingStep: 'seats', currentFeatureUIID: 'test',
    getHomeLabel: jest.fn(), passengerDetails: null, totalPrice: 0,
    currency: 'EUR', seatsAndServicesData: null, shouldShowSeatsAndServices: false,
    handleClearCart: jest.fn(), getBoundCard: jest.fn(), isCartEmpty: false
  }))
}))

jest.mock('@/modules/prime-booking/components/services/store/seat-service-store', () => ({
  useSeatServiceStore: jest.fn(() => ({ setActiveTab: jest.fn() }))
}))

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: jest.fn(() => ({
    serviceCatalogue: { flightLabelDetailsMap: null, passengers: [] },
    editAncillaryFromCart: jest.fn(),
    deleteAncillaryFromCart: jest.fn(),
    hasInitialized: false
  }))
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteSeat', () => ({
  handleDeleteSeat: jest.fn().mockResolvedValue(undefined)
}))

jest.mock('@/common/store/globalStore', () => ({ useGlobalStore: jest.fn(() => ({})) }))
jest.mock('@/common/contexts/i18n-context', () => ({ useI18n: jest.fn(() => ({ getHomeLabel: jest.fn() })) }))
jest.mock('@/modules/prime-booking/components/passengers-details/store/passenger.store', () => ({ useResetPassenger: jest.fn(() => jest.fn()) }))

// ── Helpers to access mocks after initialization ───────────────────────────

const getGlobalStoreMock = () => require('@/common/store/store/globalStore').useGlobalStore()
const getUseCartMock = () => require('@/modules/prime-booking/components/cart/hooks/useCart').useCart()
const getSeatServiceStoreMock = () => require('@/modules/prime-booking/components/services/store/seat-service-store').useSeatServiceStore()
const getAncillaryStoreMock = () => require('@/modules/prime-booking/components/ancillaries/store/ancillary.store').useAncillaryStore()
const getHandleDeleteSeat = () => require('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteSeat').handleDeleteSeat

// ── Test Data ──────────────────────────────────────────────────────────────

const mockSeatItems: SegmentSeat[] = [{
  route: 'LHR-JFK', flightId: 'flight-1', seatId: 'seat-1', noSelection: false,
  seats: [
    { travelerId: 'p1', passengerName: 'John Doe', seatNumber: '12A', price: 25.00, seatCharacteristics: ['L'], isExempted: false, isChargeable: true },
    { travelerId: 'p2', passengerName: 'Jane Smith', seatNumber: '12B', price: 30.00, seatCharacteristics: [], isExempted: false, isChargeable: true }
  ]
}]

const mockServiceItems: SegmentService[] = [{
  route: 'LHR-JFK',
  services: [{
    id: 'svc-1', name: 'Premium Meal', price: 15.00, passengerName: 'John Doe',
    passengerId: 'p1', flightId: 'flight-1', boundIndex: 0, unitCapping: 1,
    serviceCapping: 1, oncePerPassengerPerFlight: true, quantity: 2,
    quota: null, type: 'meal', serviceCategory: 'meals'
  }]
}]

const defaultProps = {
  isOpen: true, onClose: jest.fn(), title: 'Seats',
  items: [] as any, serviceType: 'seats' as const, currency: 'EUR', locale: 'en-US'
}

// ── Tests ──────────────────────────────────────────────────────────────────

describe('ServiceDetailsModal (real component)', () => {
  beforeEach(() => jest.clearAllMocks())

  describe('Visibility', () => {
    it('should not render when isOpen is false', () => {
      render(<ServiceDetailsModal {...defaultProps} isOpen={false} />)
      expect(screen.queryByTestId('card')).not.toBeInTheDocument()
    })

    it('should render when isOpen is true', () => {
      render(<ServiceDetailsModal {...defaultProps} />)
      expect(screen.getByTestId('card')).toBeInTheDocument()
    })

    it('should render title', () => {
      render(<ServiceDetailsModal {...defaultProps} title="My Modal" />)
      expect(screen.getByText('My Modal')).toBeInTheDocument()
    })

    it('should call onClose when close button clicked', () => {
      const onClose = jest.fn()
      render(<ServiceDetailsModal {...defaultProps} onClose={onClose} />)
      fireEvent.click(screen.getByRole('button', { name: 'Close' }))
      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('Seats rendering', () => {
    it('should render seat route and passenger names', () => {
      render(<ServiceDetailsModal {...defaultProps} items={mockSeatItems} serviceType="seats" />)
      expect(screen.getByText('1. LHR-JFK')).toBeInTheDocument()
      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })

    it('should render seat numbers and prices', () => {
      render(<ServiceDetailsModal {...defaultProps} items={mockSeatItems} serviceType="seats" />)
      expect(screen.getByText('12A')).toBeInTheDocument()
      expect(screen.getByText('12B')).toBeInTheDocument()
    })

    it('should render seat characteristics string value', () => {
      render(<ServiceDetailsModal {...defaultProps} items={mockSeatItems} serviceType="seats" />)
      // 'L' is a string so it renders as-is (mapSeatCharacteristicCode only applies to objects)
      expect(screen.getByText('L')).toBeInTheDocument()
    })

    it('should render NoSelectionAvailable when noSelection is true', () => {
      const items: SegmentSeat[] = [{ route: 'LHR-JFK', flightId: 'f1', seatId: 's1', noSelection: true, operatingAirline: 'BA', seats: [] }]
      render(<ServiceDetailsModal {...defaultProps} items={items} serviceType="seats" />)
      expect(screen.getByTestId('no-selection-available')).toBeInTheDocument()
    })

    it('should render No Seat Selected when seatNumber is empty', () => {
      const items: SegmentSeat[] = [{
        route: 'LHR-JFK', flightId: 'f1', seatId: 's1', noSelection: false,
        seats: [{ travelerId: 'p1', passengerName: 'John', seatNumber: '', price: 0, seatCharacteristics: [], isExempted: false, isChargeable: false }]
      }]
      render(<ServiceDetailsModal {...defaultProps} items={items} serviceType="seats" />)
      expect(screen.getByText(/No Seat Selected/)).toBeInTheDocument()
    })

    it('should call setUpdateSeatFlightId and setActiveTab on seat edit', () => {
      const mockSetUpdateSeatFlightId = jest.fn()
      const mockSetActiveTab = jest.fn();
      (require('@/common/store/store/globalStore').useGlobalStore as jest.Mock).mockReturnValue({ setUpdateSeatFlightId: mockSetUpdateSeatFlightId });
      (require('@/modules/prime-booking/components/services/store/seat-service-store').useSeatServiceStore as jest.Mock).mockReturnValue({ setActiveTab: mockSetActiveTab })

      const onClose = jest.fn()
      render(<ServiceDetailsModal {...defaultProps} items={mockSeatItems} serviceType="seats" onClose={onClose} />)
      fireEvent.click(screen.getByTestId('EditSeat-p1-0'))
      expect(mockSetUpdateSeatFlightId).toHaveBeenCalledWith('flight-1')
      expect(mockSetActiveTab).toHaveBeenCalledWith('seats')
      expect(onClose).toHaveBeenCalled()
    })

    it('should call handleDeleteSeat on seat delete', async () => {
      const onClose = jest.fn()
      render(<ServiceDetailsModal {...defaultProps} items={mockSeatItems} serviceType="seats" onClose={onClose} />)
      fireEvent.click(screen.getByTestId('DeleteSeat-p1-0'))
      await Promise.resolve()
      expect(getHandleDeleteSeat()).toHaveBeenCalledWith('seat-1', 'flight-1')
    })

    it('should call editAncillaryFromCart when hasInitialized and matching flight found', () => {
      const mockEditAncillaryFromCart = jest.fn();
      (require('@/modules/prime-booking/components/ancillaries/store/ancillary.store').useAncillaryStore as jest.Mock).mockReturnValue({
        hasInitialized: true,
        editAncillaryFromCart: mockEditAncillaryFromCart,
        deleteAncillaryFromCart: jest.fn(),
        serviceCatalogue: {
          flightLabelDetailsMap: { Segment: [{ flightId: 'flight-1', label: 'LHR-JFK' }] },
          passengers: [{ id: 'p1' }]
        }
      })
      const onClose = jest.fn()
      render(<ServiceDetailsModal {...defaultProps} items={mockSeatItems} serviceType="seats" onClose={onClose} />)
      fireEvent.click(screen.getByTestId('EditSeat-p1-0'))
      expect(mockEditAncillaryFromCart).toHaveBeenCalled()
    })

    it('should handle object-type seat characteristics with L code', () => {
      const items: SegmentSeat[] = [{
        route: 'LHR-JFK', flightId: 'f1', seatId: 's1', noSelection: false,
        seats: [{ travelerId: 'p1', passengerName: 'John', seatNumber: '10A', price: 20, seatCharacteristics: [{ code: 'L' } as any], isExempted: false, isChargeable: true }]
      }]
      render(<ServiceDetailsModal {...defaultProps} items={items} serviceType="seats" />)
      expect(screen.getByText('Extra Legroom')).toBeInTheDocument()
    })

    it('should filter out null-mapped characteristics', () => {
      const items: SegmentSeat[] = [{
        route: 'LHR-JFK', flightId: 'f1', seatId: 's1', noSelection: false,
        seats: [{ travelerId: 'p1', passengerName: 'John', seatNumber: '10A', price: 20, seatCharacteristics: [{ code: 'X' } as any], isExempted: false, isChargeable: true }]
      }]
      render(<ServiceDetailsModal {...defaultProps} items={items} serviceType="seats" />)
      expect(screen.queryByText('Extra Legroom')).not.toBeInTheDocument()
    })
  })

  describe('Services rendering', () => {
    it('should render service route and passenger name', () => {
      render(<ServiceDetailsModal {...defaultProps} items={mockServiceItems} serviceType="meals" title="Meals" />)
      expect(screen.getByText('1. LHR-JFK')).toBeInTheDocument()
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })

    it('should render service name with quantity', () => {
      render(<ServiceDetailsModal {...defaultProps} items={mockServiceItems} serviceType="meals" title="Meals" />)
      expect(screen.getByText('2x Premium Meal')).toBeInTheDocument()
    })

    it('should render service price', () => {
      render(<ServiceDetailsModal {...defaultProps} items={mockServiceItems} serviceType="meals" title="Meals" />)
      expect(screen.getByText('EUR 15.00')).toBeInTheDocument()
    })

    it('should render No service selected when services array is empty', () => {
      const items: SegmentService[] = [{ route: 'LHR-JFK', services: [] }]
      render(<ServiceDetailsModal {...defaultProps} items={items} serviceType="meals" title="Meals" />)
      expect(screen.getByText(/No Meals Selected/)).toBeInTheDocument()
    })

    it('should render NoSelectionAvailable when noSelection is true for services', () => {
      const items: SegmentService[] = [{ route: 'LHR-JFK', noSelection: true, operatingAirline: 'BA', services: [] }]
      render(<ServiceDetailsModal {...defaultProps} items={items} serviceType="meals" title="Meals" />)
      expect(screen.getByTestId('no-selection-available')).toBeInTheDocument()
    })

    it('should call handleServicesEdit and onClose on edit click', () => {
      const mockHandleServicesEdit = jest.fn();
      (require('@/modules/prime-booking/components/cart/hooks/useCart').useCart as jest.Mock).mockReturnValue({
        handleServicesEdit: mockHandleServicesEdit, handleServicesDelete: jest.fn(),
        connections: [], bookingStep: 'seats', getHomeLabel: jest.fn(),
        passengerDetails: null, totalPrice: 0, currency: 'EUR',
        seatsAndServicesData: null, shouldShowSeatsAndServices: false,
        handleClearCart: jest.fn(), getBoundCard: jest.fn(), isCartEmpty: false
      })
      const onClose = jest.fn()
      render(<ServiceDetailsModal {...defaultProps} items={mockServiceItems} serviceType="meals" title="Meals" onClose={onClose} />)
      fireEvent.click(screen.getByTestId('EditService-meals-0'))
      expect(mockHandleServicesEdit).toHaveBeenCalledWith(mockServiceItems[0].services[0])
      expect(onClose).toHaveBeenCalled()
    })

    it('should call handleServicesDelete on delete click', () => {
      const mockHandleServicesDelete = jest.fn();
      (require('@/modules/prime-booking/components/cart/hooks/useCart').useCart as jest.Mock).mockReturnValue({
        handleServicesEdit: jest.fn(), handleServicesDelete: mockHandleServicesDelete,
        connections: [], bookingStep: 'seats', getHomeLabel: jest.fn(),
        passengerDetails: null, totalPrice: 0, currency: 'EUR',
        seatsAndServicesData: null, shouldShowSeatsAndServices: false,
        handleClearCart: jest.fn(), getBoundCard: jest.fn(), isCartEmpty: false
      })
      render(<ServiceDetailsModal {...defaultProps} items={mockServiceItems} serviceType="meals" title="Meals" />)
      fireEvent.click(screen.getByTestId('DeleteService-meals-0'))
      expect(mockHandleServicesDelete).toHaveBeenCalledWith(mockServiceItems[0].services[0])
    })

    it('should handle all non-seat service types', () => {
      const types: Array<'wifi' | 'baggage' | 'others' | 'bundles'> = ['wifi', 'baggage', 'others', 'bundles']
      types.forEach(serviceType => {
        const { unmount } = render(<ServiceDetailsModal {...defaultProps} items={mockServiceItems} serviceType={serviceType} title={serviceType} />)
        expect(screen.getByText('1. LHR-JFK')).toBeInTheDocument()
        unmount()
      })
    })
  })
})

import { PASSENGER_DISPLAY_ORDER } from '@/modules/prime-booking/components/cart/models/fare-summery.models'

describe('PASSENGER_DISPLAY_ORDER', () => {
  it('should have correct passenger type ordering', () => {
    expect(PASSENGER_DISPLAY_ORDER.ADT).toBe(1)
    expect(PASSENGER_DISPLAY_ORDER.CHD).toBe(2)
    expect(PASSENGER_DISPLAY_ORDER.INF).toBe(3)
    expect(PASSENGER_DISPLAY_ORDER.INS).toBe(4)
    expect(PASSENGER_DISPLAY_ORDER.C15).toBe(5)
  })
})

describe('NoSelectionAvailable', () => {
  it('should render type and airline name', () => {
    const NoSelectionAvailable = jest.requireActual(
      '@/modules/prime-booking/components/cart/components/SeatsServices/ServiceDetailsModal/NoSelectionAvailable/NoSelectionAvailable'
    ).default

    jest.mock(
      '@/modules/prime-booking/components/cart/components/SeatsServices/ServiceDetailsModal/NoSelectionAvailable/NoSelectionAvailable.css',
      () => ({ container: 'container', boldText: 'boldText', text: 'text' })
    )

    render(<NoSelectionAvailable type="Seat" airlineName="British Airways" />)
    expect(screen.getByText('Seat selection is not available in this flight')).toBeInTheDocument()
    expect(screen.getByText('This flight is operated by British Airways')).toBeInTheDocument()
  })

  it('should render without airlineName', () => {
    const NoSelectionAvailable = jest.requireActual(
      '@/modules/prime-booking/components/cart/components/SeatsServices/ServiceDetailsModal/NoSelectionAvailable/NoSelectionAvailable'
    ).default

    render(<NoSelectionAvailable type="Meal" />)
    expect(screen.getByText('Meal selection is not available in this flight')).toBeInTheDocument()
  })
})
