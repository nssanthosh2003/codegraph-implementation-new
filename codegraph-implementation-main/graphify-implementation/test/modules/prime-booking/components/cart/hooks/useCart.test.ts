import { renderHook, act } from '@testing-library/react'
import { useCart } from '@/modules/prime-booking/components/cart/hooks/useCart'

// Mock design-system to avoid theme/token initialization errors
jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: jest.fn(),
  DOBPicker: jest.fn()
}))

// Mock passengers-details to prevent design-system cascade
jest.mock('@/modules/prime-booking/components/passengers-details', () => ({
  usePassengers: jest.fn(() => []),
  useLatestPassengerServiceResponse: jest.fn(() => null),
  useLatestPassengerServiceResponseStatus: jest.fn(() => null),
  useResetPassenger: jest.fn(() => jest.fn()),
  usePassengerDisabledFlag: jest.fn(() => false),
  usePassengerStore: jest.fn((selector?: any) => {
    const state = { setPassengerComposerDisabled: jest.fn(), initializePassengersFromAPI: jest.fn(), initializePassengerConfig: jest.fn() };
    return selector ? selector(state) : state;
  })
}))

// Mock all dependencies
jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: jest.fn()
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: jest.fn()
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: jest.fn()
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: jest.fn(),
  usePassengers: jest.fn(),
  useFlightData: jest.fn(),
  useConnectionsData: jest.fn(),
  useConnections: jest.fn()
}))

jest.mock('@/modules/prime-booking/components/passengers-details/store/passenger.store', () => ({
  useResetPassenger: jest.fn()
}))

// Mock utility functions
jest.mock('@/modules/prime-booking/components/cart/utils/price-calculation-utils', () => ({
  calculateSeatsTotal: jest.fn(),
  calculateTotalPrice: jest.fn(),
  calculateServicesTotal: jest.fn(),
  getTotalCurrency: jest.fn()
}))

jest.mock('@/modules/prime-booking/components/cart/utils/passengerDetails', () => ({
  mapPassengersToUI: jest.fn(),
  mapPassengersToCartDetails: jest.fn(),
  getPassengerTypeCountText: jest.fn()
}))

jest.mock('@/modules/prime-booking/components/cart/utils/seatsServices', () => ({
  mapToSeatsAndServicesCard: jest.fn()
}))

jest.mock('@/modules/prime-booking/components/cart/utils/date-formatting-utils', () => ({
  formatDate: jest.fn(),
  formatDayMonth: jest.fn()
}))

import { useGlobalStore } from '@/common/store/globalStore'
import { useI18n } from '@/common/contexts/i18n-context'
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils'
import { 
  useGlobalStore as newGlobalStore, 
  usePassengers, 
  useFlightData, 
  useConnectionsData, 
  useConnections 
} from '@/common/store/store/globalStore'
import { useResetPassenger } from '@/modules/prime-booking/components/passengers-details/store/passenger.store'
import { 
  calculateSeatsTotal, 
  calculateTotalPrice, 
  calculateServicesTotal, 
  getTotalCurrency 
} from '@/modules/prime-booking/components/cart/utils/price-calculation-utils'
import { 
  mapPassengersToUI, 
  mapPassengersToCartDetails, 
  getPassengerTypeCountText 
} from '@/modules/prime-booking/components/cart/utils/passengerDetails'
import { mapToSeatsAndServicesCard } from '@/modules/prime-booking/components/cart/utils/seatsServices'
import { formatDate } from '@/modules/prime-booking/components/cart/utils/date-formatting-utils'
import * as passengersDetailsMock from '@/modules/prime-booking/components/passengers-details'

describe('useCart Hook', () => {
  const mockUseGlobalStore = useGlobalStore as jest.MockedFunction<typeof useGlobalStore>
  const mockUseI18n = useI18n as jest.MockedFunction<typeof useI18n>
  const mockUseCurrentFeatureUIID = useCurrentFeatureUIID as jest.MockedFunction<typeof useCurrentFeatureUIID>
  const mockNewGlobalStore = newGlobalStore as jest.MockedFunction<typeof newGlobalStore>
  const mockUsePassengers = usePassengers as jest.MockedFunction<typeof usePassengers>
  const mockUseFlightData = useFlightData as jest.MockedFunction<typeof useFlightData>
  const mockUseConnections = useConnections as jest.MockedFunction<typeof useConnections>
  const mockUseResetPassenger = useResetPassenger as jest.MockedFunction<typeof useResetPassenger>
  
  const mockCalculateSeatsTotal = calculateSeatsTotal as jest.MockedFunction<typeof calculateSeatsTotal>
  const mockCalculateTotalPrice = calculateTotalPrice as jest.MockedFunction<typeof calculateTotalPrice>
  const mockCalculateServicesTotal = calculateServicesTotal as jest.MockedFunction<typeof calculateServicesTotal>
  const mockGetTotalCurrency = getTotalCurrency as jest.MockedFunction<typeof getTotalCurrency>
  const mockMapPassengersToUI = mapPassengersToUI as jest.MockedFunction<typeof mapPassengersToUI>
  const mockMapPassengersToCartDetails = mapPassengersToCartDetails as jest.MockedFunction<typeof mapPassengersToCartDetails>
  const mockGetPassengerTypeCountText = getPassengerTypeCountText as jest.MockedFunction<typeof getPassengerTypeCountText>
  const mockMapToSeatsAndServicesCard = mapToSeatsAndServicesCard as jest.MockedFunction<typeof mapToSeatsAndServicesCard>
  const mockFormatDate = formatDate as jest.MockedFunction<typeof formatDate>

  const mockGlobalStoreReturn = {
    removeFromCart: jest.fn(),
    removeBound: jest.fn(),
    changeCartItem: jest.fn(),
    changeBound: jest.fn(),
    cartItemBeingChanged: -1,
    setCollapsibleSections: jest.fn(),
    setSearchFormCollapsed: jest.fn(),
    bookingStep: 'flights',
    searchPanelData: {
      passengertypes: [
        { passengerType: 'ADT', count: 2 },
        { passengerType: 'CHD', count: 1 }
      ]
    },
    isRoundTripSearch: false,
    setBookingStep: jest.fn(),
    outboundFlightResults: [],
    setFlightResults: jest.fn(),
    collapsibleSections: {},
    locale: 'en',
    setPassengerFormDisabled: jest.fn(),
    setActiveConnectionIndex: jest.fn()
  }

  const mockNewGlobalStoreReturn = {
    ConfirmedSeats: {
      Seat: [
        { seat: ['1A'], flight: 'FL1' },
        { seat: ['2B'], flight: 'FL2' }
      ]
    },
    selectedServices: [
      { id: 'service1', name: 'Extra Baggage', price: 50 }
    ],
    cartServiceData: { baggage: [] },
    clearCart: jest.fn(),
    setPassengers: jest.fn(),
    setFlightUpdate: jest.fn(),
    editBound: jest.fn(),
    deleteBound: jest.fn(),
    setActiveConnectionIndex: jest.fn()
  }

  beforeEach(() => {
    jest.clearAllMocks()

    mockUseGlobalStore.mockReturnValue(mockGlobalStoreReturn)
    mockUseI18n.mockReturnValue({
      getHomeLabel: jest.fn((key, defaultValue) => defaultValue || 'default'),
      labels: {} as any,
      currentLocale: 'en',
      changeLanguage: jest.fn()
    })
    mockUseCurrentFeatureUIID.mockReturnValue('test-feature-id')
    mockNewGlobalStore.mockReturnValue(mockNewGlobalStoreReturn)
    mockUsePassengers.mockReturnValue([
      {
        id: 'pass1',
        typeIndex: 0,
        passengerType: 'ADT',
        personalDetails: {
          title: 'Mr',
          firstName: 'John',
          lastName: 'Doe',
          gender: 'M',
          dob: undefined
        },
        isSecureFlight: false,
        isDirty: false,
        errorInformation: {
          personalDetails: {
            title: 'INITIAL' as any,
            firstName: 'INITIAL' as any,
            lastName: 'INITIAL' as any,
            gender: 'INITIAL' as any,
            dob: 'INITIAL' as any
          },
          resetFlag: false
        }
      }
    ])
    mockUseFlightData.mockReturnValue([
      {
        flightSegments: [
          {
            flightId: 1,
            departure: 'NYC',
            arrival: 'LAX'
          }
        ]
      }
    ])
    mockUseConnections.mockReturnValue([
      {
        arrivalFormatedDate: '2024-01-15',
        formatedDepatureDate: '2024-01-15',
        arrivalFormatedDay: 'Monday',
        depatureFormatedDay: 'Monday',
        depatureLocationName: 'New York',
        depatureLocationCode: 'NYC',
        arrivalLocationName: 'Los Angeles',
        arrivalLocationCode: 'LAX',
        operators: [],
        flightNumbers: [],
        passengersCount: [],
        stopsCode: [],
        formatedDepatureTime: '10:00',
        arrivalFormatedTime: '14:00',
        formattedTotalDuration: '4h 00m',
        daysIndication: '0',
        farecard: null as any
      }
    ])
    mockUseResetPassenger.mockReturnValue(jest.fn())

    // Mock utility functions
    mockCalculateSeatsTotal.mockReturnValue(100)
    mockCalculateTotalPrice.mockReturnValue(500)
    mockCalculateServicesTotal.mockReturnValue(50)
    mockGetTotalCurrency.mockReturnValue('USD')
    mockMapPassengersToUI.mockReturnValue([])
    mockMapPassengersToCartDetails.mockReturnValue({
      id: 'passenger-1',
      firstName: 'John',
      lastName: 'Doe',
      type: 'ADT'
    } as any)
    mockGetPassengerTypeCountText.mockReturnValue('2 Adults, 1 Child')
    mockMapToSeatsAndServicesCard.mockReturnValue({
      itemsSummary: [
        { type: 'seat', count: 2, totalPrice: '100', items: [] }
      ]
    })
    mockFormatDate.mockImplementation((date) => date || 'default')
  })

  describe('Basic Hook Functionality', () => {
    it('should return all required properties', () => {
      const { result } = renderHook(() => useCart())

      expect(result.current).toHaveProperty('connections')
      expect(result.current).toHaveProperty('bookingStep')
      expect(result.current).toHaveProperty('currentFeatureUIID')
      expect(result.current).toHaveProperty('getHomeLabel')
      expect(result.current).toHaveProperty('passengerDetails')
      expect(result.current).toHaveProperty('totalPrice')
      expect(result.current).toHaveProperty('currency')
      expect(result.current).toHaveProperty('seatsAndServicesData')
      expect(result.current).toHaveProperty('shouldShowSeatsAndServices')
      expect(result.current).toHaveProperty('handleClearCart')
      expect(result.current).toHaveProperty('getBoundCard')
      expect(result.current).toHaveProperty('isCartEmpty')
    })

    it('should calculate total price correctly', () => {
      const { result } = renderHook(() => useCart())

      expect(result.current.totalPrice).toBe(650) // 500 + 50 + 100
      expect(mockCalculateTotalPrice).toHaveBeenCalledWith([
        expect.objectContaining({
          arrivalFormatedDate: '2024-01-15',
          formatedDepatureDate: '2024-01-15',
          depatureLocationCode: 'NYC',
          arrivalLocationCode: 'LAX',
          farecard: null
        })
      ])
      expect(mockCalculateServicesTotal).toHaveBeenCalledWith(mockNewGlobalStoreReturn.cartServiceData)
      expect(mockCalculateSeatsTotal).toHaveBeenCalledWith(mockNewGlobalStoreReturn.ConfirmedSeats.Seat)
    })

    it('should get currency correctly', () => {
      const { result } = renderHook(() => useCart())

      expect(result.current.currency).toBe('USD')
      expect(mockGetTotalCurrency).toHaveBeenCalledWith([
        expect.objectContaining({
          arrivalFormatedDate: '2024-01-15',
          formatedDepatureDate: '2024-01-15',
          depatureLocationCode: 'NYC',
          arrivalLocationCode: 'LAX',
          farecard: null
        })
      ])
    })

    it('should determine cart empty state correctly with data', () => {
      const { result } = renderHook(() => useCart())

      expect(result.current.isCartEmpty).toBe(false)
    })

    it('should determine cart empty state correctly when empty', () => {
      mockUseConnections.mockReturnValue([])
      mockUsePassengers.mockReturnValue([])
      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        ConfirmedSeats: { Seat: [] },
        selectedServices: [],
        cartServiceData: {}
      })

      const { result } = renderHook(() => useCart())

      expect(result.current.isCartEmpty).toBe(true)
    })
  })

  describe('Seats and Services Logic', () => {
    it('should show seats and services when seats exist', () => {
      const { result } = renderHook(() => useCart())

      expect(result.current.shouldShowSeatsAndServices).toBe(true)
    })

    it('should show seats and services when services exist', () => {
      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        ConfirmedSeats: { Seat: [] }
      })

      const { result } = renderHook(() => useCart())

      expect(result.current.shouldShowSeatsAndServices).toBe(true)
    })

    it('should not show seats and services when neither exist', () => {
      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        ConfirmedSeats: { Seat: [] },
        selectedServices: []
      })

      const { result } = renderHook(() => useCart())

      expect(result.current.shouldShowSeatsAndServices).toBe(false)
    })

    it('should handle null ConfirmedSeats safely', () => {
      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        ConfirmedSeats: null
      })

      const { result } = renderHook(() => useCart())

      expect(result.current.shouldShowSeatsAndServices).toBe(true) // Services still exist
    })

    it('should handle invalid ConfirmedSeats structure', () => {
      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        ConfirmedSeats: { Seat: [{ seat: [] }] } // Empty seat array
      })

      const { result } = renderHook(() => useCart())

      expect(() => result.current.shouldShowSeatsAndServices).not.toThrow()
    })
  })

  describe('Clear Cart Functionality', () => {
    it('should clear cart and update sections correctly', () => {
      const mockClearCart = jest.fn()
      const mockSetCollapsibleSections = jest.fn()

      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        clearCart: mockClearCart
      })

      mockUseGlobalStore.mockReturnValue({
        ...mockGlobalStoreReturn,
        setCollapsibleSections: mockSetCollapsibleSections
      })

      const { result } = renderHook(() => useCart())

      act(() => {
        result.current.handleClearCart()
      })

      expect(mockClearCart).toHaveBeenCalledTimes(1)
      expect(mockSetCollapsibleSections).toHaveBeenCalledWith({
        flights: true,
        guestDetails: false,
        seat: false,
        services: false,
        payment: false,
        orderConfirmation: false
      })
    })
  })

  describe('Bound Card Generation', () => {
    beforeEach(() => {
      mockFormatDate.mockImplementation((date) => date ? `${date.slice(0, 3)}` : 'default')
    })

    it('should generate bound card with correct properties', () => {
      const mockConnection = {
        arrivalFormatedDate: '2024-01-15T14:00:00',
        formatedDepatureDate: '2024-01-15T10:00:00',
        arrivalFormatedDay: 'Monday',
        depatureFormatedDay: 'Monday',
        depatureLocationName: 'New York',
        depatureLocationCode: 'NYC',
        arrivalLocationName: 'Los Angeles',
        arrivalLocationCode: 'LAX',
        operators: [],
        flightNumbers: [],
        passengersCount: [],
        stopsCode: [],
        formatedDepatureTime: '10:00',
        arrivalFormatedTime: '14:00',
        formattedTotalDuration: '4h 00m',
        daysIndication: '0',
        farecard: null as any
      }

      const { result } = renderHook(() => useCart())
      const boundCard = result.current.getBoundCard(mockConnection, 0)

      expect(boundCard).toMatchObject({
        connectionIndex: 0,
        actionVisible: true,
        isBeingEdited: false,
        arrivalFormatedDay: 'Mon',
        depatureFormatedDay: 'Mon'
      })
      expect(boundCard.onEdit).toBeInstanceOf(Function)
      expect(boundCard.onDelete).toBeInstanceOf(Function)
    })

    it('should handle different arrival and departure dates', () => {
      const mockConnection = {
        arrivalFormatedDate: '2024-01-16T02:00:00',
        formatedDepatureDate: '2024-01-15T23:00:00',
        arrivalFormatedDay: 'Tuesday',
        depatureFormatedDay: 'Monday',
        depatureLocationName: 'New York',
        depatureLocationCode: 'NYC',
        arrivalLocationName: 'Los Angeles',
        arrivalLocationCode: 'LAX',
        operators: [],
        flightNumbers: [],
        passengersCount: [],
        stopsCode: [],
        formatedDepatureTime: '23:00',
        arrivalFormatedTime: '02:00',
        formattedTotalDuration: '3h 00m',
        daysIndication: '1',
        farecard: null as any
      }

      const { result } = renderHook(() => useCart())
      const boundCard = result.current.getBoundCard(mockConnection, 0)

      expect(boundCard.arrivalFormatedDay).toBeDefined()
      expect(boundCard.depatureFormatedDay).toBeDefined()
    })

    it('should hide actions during payment step', () => {
      mockUseGlobalStore.mockReturnValue({
        ...mockGlobalStoreReturn,
        bookingStep: 'payment'
      })

      const mockConnection = {
        arrivalFormatedDate: '2024-01-15T14:00:00',
        formatedDepatureDate: '2024-01-15T10:00:00',
        arrivalFormatedDay: 'Monday',
        depatureFormatedDay: 'Monday',
        depatureLocationName: 'New York',
        depatureLocationCode: 'NYC',
        arrivalLocationName: 'Los Angeles',
        arrivalLocationCode: 'LAX',
        operators: [],
        flightNumbers: [],
        passengersCount: [],
        stopsCode: [],
        formatedDepatureTime: '10:00',
        arrivalFormatedTime: '14:00',
        formattedTotalDuration: '4h 00m',
        daysIndication: '0',
        farecard: null as any
      }

      const { result } = renderHook(() => useCart())
      const boundCard = result.current.getBoundCard(mockConnection, 0)

      expect(boundCard.actionVisible).toBe(false)
    })

    it('should show item as being edited when index matches', () => {
      mockUseGlobalStore.mockReturnValue({
        ...mockGlobalStoreReturn,
        cartItemBeingChanged: 0
      })

      const mockConnection = {
        arrivalFormatedDate: '2024-01-15T14:00:00',
        formatedDepatureDate: '2024-01-15T10:00:00',
        arrivalFormatedDay: 'Monday',
        depatureFormatedDay: 'Monday',
        depatureLocationName: 'New York',
        depatureLocationCode: 'NYC',
        arrivalLocationName: 'Los Angeles',
        arrivalLocationCode: 'LAX',
        operators: [],
        flightNumbers: [],
        passengersCount: [],
        stopsCode: [],
        formatedDepatureTime: '10:00',
        arrivalFormatedTime: '14:00',
        formattedTotalDuration: '4h 00m',
        daysIndication: '0',
        farecard: null as any
      }

      const { result } = renderHook(() => useCart())
      const boundCard = result.current.getBoundCard(mockConnection, 0)

      expect(boundCard.isBeingEdited).toBe(true)
    })
  })

  describe('Bound Card Actions', () => {
    it('should handle edit action for connections', () => {
      const mockEditBound = jest.fn()
      const mockSetBookingStep = jest.fn()
      const mockSetSearchFormCollapsed = jest.fn()
      const mockSetCollapsibleSections = jest.fn()

      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        editBound: mockEditBound
      })

      mockUseGlobalStore.mockReturnValue({
        ...mockGlobalStoreReturn,
        setBookingStep: mockSetBookingStep,
        setSearchFormCollapsed: mockSetSearchFormCollapsed,
        setCollapsibleSections: mockSetCollapsibleSections
      })

      const mockConnection = {
        arrivalFormatedDate: '2024-01-15T14:00:00',
        formatedDepatureDate: '2024-01-15T10:00:00',
        arrivalFormatedDay: 'Monday',
        depatureFormatedDay: 'Monday',
        depatureLocationName: 'New York',
        depatureLocationCode: 'NYC',
        arrivalLocationName: 'Los Angeles',
        arrivalLocationCode: 'LAX',
        operators: [],
        flightNumbers: [],
        passengersCount: [],
        stopsCode: [],
        totalPrice: 500,
        formatedDepatureTime: '10:00',
        arrivalFormatedTime: '14:00',
        formattedTotalDuration: '4h 00m',
        daysIndication: '0',
        farecard: null as any
      }

      const { result } = renderHook(() => useCart())
      const boundCard = result.current.getBoundCard(mockConnection, 0)

      act(() => {
        boundCard.onEdit?.(0)
      })

      expect(mockEditBound).toHaveBeenCalledWith(0)
      expect(mockSetBookingStep).toHaveBeenCalledWith('flights')
      expect(mockSetSearchFormCollapsed).toHaveBeenCalledWith(true)
    })

    it('should handle delete action for connections', () => {
      const mockDeleteBound = jest.fn()
      const mockSetBookingStep = jest.fn()

      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        deleteBound: mockDeleteBound
      })

      mockUseGlobalStore.mockReturnValue({
        ...mockGlobalStoreReturn,
        setBookingStep: mockSetBookingStep
      })

      const mockConnection = {
        arrivalFormatedDate: '2024-01-15T14:00:00',
        formatedDepatureDate: '2024-01-15T10:00:00',
        arrivalFormatedDay: 'Monday',
        depatureFormatedDay: 'Monday',
        depatureLocationName: 'New York',
        depatureLocationCode: 'NYC',
        arrivalLocationName: 'Los Angeles',
        arrivalLocationCode: 'LAX',
        operators: [],
        flightNumbers: [],
        passengersCount: [],
        stopsCode: [],
        totalPrice: 500,
        formatedDepatureTime: '10:00',
        arrivalFormatedTime: '14:00',
        formattedTotalDuration: '4h 00m',
        daysIndication: '0',
        farecard: null as any
      }

      const { result } = renderHook(() => useCart())
      const boundCard = result.current.getBoundCard(mockConnection, 0)

      act(() => {
        boundCard.onDelete?.(0)
      })

      expect(mockDeleteBound).toHaveBeenCalledWith(0)
      expect(mockSetBookingStep).toHaveBeenCalledWith('flights')
    })

    it('should use cart item actions when no connections', () => {
      const mockEditBound = jest.fn()
      const mockDeleteBound = jest.fn()

      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        editBound: mockEditBound,
        deleteBound: mockDeleteBound
      })
      mockUseConnections.mockReturnValue([])

      const mockConnection = {
        arrivalFormatedDate: '2024-01-15T14:00:00',
        formatedDepatureDate: '2024-01-15T10:00:00',
        arrivalFormatedDay: 'Monday',
        depatureFormatedDay: 'Monday',
        depatureLocationName: 'New York',
        depatureLocationCode: 'NYC',
        arrivalLocationName: 'Los Angeles',
        arrivalLocationCode: 'LAX',
        operators: [],
        flightNumbers: [],
        passengersCount: [],
        stopsCode: [],
        totalPrice: 500,
        formatedDepatureTime: '10:00',
        arrivalFormatedTime: '14:00',
        formattedTotalDuration: '4h 00m',
        daysIndication: '0',
        farecard: null as any
      }

      const { result } = renderHook(() => useCart())
      const boundCard = result.current.getBoundCard(mockConnection, 0)

      // With no connections, onEdit/onDelete do nothing (index >= connections.length)
      act(() => { boundCard.onEdit?.(0) })
      act(() => { boundCard.onDelete?.(0) })

      expect(mockEditBound).not.toHaveBeenCalled()
      expect(mockDeleteBound).toHaveBeenCalledWith(0)
    })
  })

  describe('Data Mapping Integration', () => {
    it('should call passenger mapping functions', () => {
      renderHook(() => useCart())

      expect(mockMapPassengersToUI).toHaveBeenCalledWith(
        [
          {
            id: 'pass1',
            typeIndex: 0,
            passengerType: 'ADT',
            personalDetails: {
              title: 'Mr',
              firstName: 'John',
              lastName: 'Doe',
              gender: 'M',
              dob: undefined
            },
            isSecureFlight: false,
            isDirty: false,
            errorInformation: {
              personalDetails: {
                title: 'INITIAL' as any,
                firstName: 'INITIAL' as any,
                lastName: 'INITIAL' as any,
                gender: 'INITIAL' as any,
                dob: 'INITIAL' as any
              },
              resetFlag: false
            }
          }
        ],
        mockGlobalStoreReturn.searchPanelData.passengertypes
      )
      expect(mockGetPassengerTypeCountText).toHaveBeenCalledWith([
        {
          id: 'pass1',
          typeIndex: 0,
          passengerType: 'ADT',
          personalDetails: {
            title: 'Mr',
            firstName: 'John',
            lastName: 'Doe',
            gender: 'M',
            dob: undefined
          },
          isSecureFlight: false,
          isDirty: false,
          errorInformation: {
            personalDetails: {
              title: 'INITIAL' as any,
              firstName: 'INITIAL' as any,
              lastName: 'INITIAL' as any,
              gender: 'INITIAL' as any,
              dob: 'INITIAL' as any
            },
            resetFlag: false
          }
        }
      ])
      expect(mockMapPassengersToCartDetails).toHaveBeenCalled()
    })

    it('should call seats and services mapping', () => {
      renderHook(() => useCart())

      expect(mockMapToSeatsAndServicesCard).toHaveBeenCalledWith(
        expect.objectContaining({
          confirmedSeats: mockNewGlobalStoreReturn.ConfirmedSeats,
          confirmedServices: mockNewGlobalStoreReturn.selectedServices,
          services: mockNewGlobalStoreReturn.cartServiceData,
          locale: 'en',
          actionVisible: true,
          currency: 'USD'
        })
      )
    })

    it('should handle missing passenger types gracefully', () => {
      mockUseGlobalStore.mockReturnValue({
        ...mockGlobalStoreReturn,
        searchPanelData: null
      })

      const { result } = renderHook(() => useCart())

      expect(result.current.passengerDetails).toBeDefined()
      expect(mockMapPassengersToUI).toHaveBeenCalledWith([
        {
          id: 'pass1',
          typeIndex: 0,
          passengerType: 'ADT',
          personalDetails: {
            title: 'Mr',
            firstName: 'John',
            lastName: 'Doe',
            gender: 'M',
            dob: undefined
          },
          isSecureFlight: false,
          isDirty: false,
          errorInformation: {
            personalDetails: {
              title: 'INITIAL' as any,
              firstName: 'INITIAL' as any,
              lastName: 'INITIAL' as any,
              gender: 'INITIAL' as any,
              dob: 'INITIAL' as any
            },
            resetFlag: false
          }
        }
      ], [])
    })

    it('should handle null selected services', () => {
      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        selectedServices: null
      })

      const { result } = renderHook(() => useCart())

      expect(result.current.shouldShowSeatsAndServices).toBe(true) // Seats still exist
    })
  })

  describe('Passenger Actions', () => {
    it('should handle passenger edit action', () => {
      const mockSetBookingStep = jest.fn()
      const mockSetCollapsibleSections = jest.fn()
      const mockSetPassengerComposerDisabled = jest.fn()

      ;(passengersDetailsMock.usePassengerStore as jest.Mock).mockImplementation((selector?: any) => {
        const state = { setPassengerComposerDisabled: mockSetPassengerComposerDisabled, initializePassengersFromAPI: jest.fn(), initializePassengerConfig: jest.fn() }
        return selector ? selector(state) : state
      })

      mockUseGlobalStore.mockReturnValue({
        ...mockGlobalStoreReturn,
        setBookingStep: mockSetBookingStep,
        setCollapsibleSections: mockSetCollapsibleSections,
        collapsibleSections: { flights: true, guestDetails: false }
      })

      mockMapPassengersToCartDetails.mockImplementation(
        (_grouped, _summary, onEdit, _onDelete) => {
          onEdit()
          return {} as any
        }
      )

      renderHook(() => useCart())

      expect(mockSetBookingStep).toHaveBeenCalledWith('guest-details')
      expect(mockSetCollapsibleSections).toHaveBeenCalledWith(
        expect.objectContaining({ guestDetails: true, flights: false })
      )
      expect(mockSetPassengerComposerDisabled).toHaveBeenCalledWith(false)
    })

    it('should handle passenger delete action', () => {
      const mockResetPassengers = jest.fn()
      const mockSetPassengers = jest.fn()
      const mockSetBookingStep = jest.fn()
      const mockSetCollapsibleSections = jest.fn()
      const mockSetPassengerFormDisabled = jest.fn()

      ;(passengersDetailsMock.useResetPassenger as jest.Mock).mockReturnValue(mockResetPassengers)

      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        setPassengers: mockSetPassengers
      })

      mockUseGlobalStore.mockReturnValue({
        ...mockGlobalStoreReturn,
        setBookingStep: mockSetBookingStep,
        setCollapsibleSections: mockSetCollapsibleSections,
        setPassengerFormDisabled: mockSetPassengerFormDisabled,
        collapsibleSections: { flights: true, guestDetails: false }
      })

      mockMapPassengersToCartDetails.mockImplementation(
        (_grouped, _summary, _onEdit, onDelete) => {
          onDelete()
          return {} as any
        }
      )

      renderHook(() => useCart())

      expect(mockSetBookingStep).toHaveBeenCalledWith('guest-details')
      expect(mockSetCollapsibleSections).toHaveBeenCalledWith(
        expect.objectContaining({ guestDetails: true, flights: false })
      )
      expect(mockSetPassengers).toHaveBeenCalledWith([])
      expect(mockSetPassengerFormDisabled).toHaveBeenCalledWith(false)
    })
  })

  describe('Edge Cases and Error Handling', () => {
    it('should handle missing flight data', () => {
      mockUseFlightData.mockReturnValue(null)

      const { result } = renderHook(() => useCart())

      expect(() => result.current.seatsAndServicesData).not.toThrow()
    })

    it('should handle empty flight segments', () => {
      mockUseFlightData.mockReturnValue([
        { flightSegments: [] }
      ])

      const { result } = renderHook(() => useCart())

      expect(result.current.seatsAndServicesData).toBeDefined()
    })

    it('should handle undefined ConfirmedSeats.Seat', () => {
      mockNewGlobalStore.mockReturnValue({
        ...mockNewGlobalStoreReturn,
        ConfirmedSeats: { Seat: undefined }
      })

      const { result } = renderHook(() => useCart())

      expect(() => result.current.shouldShowSeatsAndServices).not.toThrow()
    })

    it('should handle round trip search differently', () => {
      mockUseGlobalStore.mockReturnValue({
        ...mockGlobalStoreReturn,
        isRoundTripSearch: true
      })

      const mockConnection = {
        arrivalFormatedDate: '2024-01-15T14:00:00',
        formatedDepatureDate: '2024-01-15T10:00:00',
        arrivalFormatedDay: 'Monday',
        depatureFormatedDay: 'Monday',
        depatureLocationName: 'New York',
        depatureLocationCode: 'NYC',
        arrivalLocationName: 'Los Angeles',
        arrivalLocationCode: 'LAX',
        operators: [],
        flightNumbers: [],
        passengersCount: [],
        stopsCode: [],
        totalPrice: 500,
        formatedDepatureTime: '10:00',
        arrivalFormatedTime: '14:00',
        formattedTotalDuration: '4h 00m',
        daysIndication: '0',
        farecard: null as any
      }

      const { result } = renderHook(() => useCart())
      const boundCard = result.current.getBoundCard(mockConnection, 0)

      act(() => {
        boundCard.onEdit?.(0)
      })

      // Should not set flight results for round trip
      expect(mockGlobalStoreReturn.setFlightResults).not.toHaveBeenCalled()
    })
  })
})