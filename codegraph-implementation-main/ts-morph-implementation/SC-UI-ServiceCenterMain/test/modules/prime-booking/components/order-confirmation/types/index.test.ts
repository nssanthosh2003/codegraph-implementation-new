/**
 * Comprehensive Unit Tests for Order Confirmation Types
 * Tests TypeScript type definitions, interface structures, and type compatibility
 */

import {
  OrderTab,
  ContactInfo,
  Warning,
  OrderConfirmationProps,
  OrderHeaderData,
  IdentityDetails,
  PassengerData,
  OrderResponse,
  OrderData,
  MainContentSectionProps,
  SidebarSectionProps,
  OrderHeaderSectionProps,
  PassengerDetailsProps,
  ServicesProps,
  InnerServiceTabProps,
  InnerFlightDetailsProps,
  OverviewTabProps,
  FlightSegment,
  FlightConnection,
  LocationData,
  AirlineData,
  DataLists,
  OrderRefreshParams,
  OrderConfirmationState,
  OrderConfirmationActions,
  UseOrderConfirmationProps,
  UseOrderConfirmationReturn,
  UseOrderNavigationReturn,
  OrderConfirmationError,
  RouteInformation,
  PriceInformation,
  LocationParts,
  SegmentDisplayData,
  ConnectionData
} from '../../../../../src/modules/prime-booking/components/order-confirmation/types/index'

describe('Order Confirmation Types', () => {
  describe('OrderTab Type', () => {
    it('accepts valid tab values', () => {
      const validTabs: OrderTab[] = ['Overview', 'Services', 'Passengers', 'Payment', 'Contact']
      
      validTabs.forEach(tab => {
        expect(['Overview', 'Services', 'Passengers', 'Payment', 'Contact']).toContain(tab)
      })
    })

    it('maintains type safety for tab operations', () => {
      const testTab: OrderTab = 'Overview'
      const isValidTab = (tab: string): tab is OrderTab => {
        return ['Overview', 'Services', 'Passengers', 'Payment', 'Contact'].includes(tab as OrderTab)
      }
      
      expect(isValidTab('Overview')).toBe(true)
      expect(isValidTab('Invalid')).toBe(false)
      expect(testTab).toBe('Overview')
    })

    it('supports tab comparison and equality', () => {
      const tab1: OrderTab = 'Services'
      const tab2: OrderTab = 'Services'
      const tab3: OrderTab = 'Payment'
      
      expect(tab1 === tab2).toBe(true)
      expect(tab1 === tab3).toBe(false)
    })
  })

  describe('ContactInfo Interface', () => {
    it('accepts valid contact info with required name', () => {
      const contactInfo: ContactInfo = {
        name: 'John Doe'
      }
      
      expect(contactInfo.name).toBe('John Doe')
      expect(contactInfo.address).toBeUndefined()
      expect(contactInfo.email).toBeUndefined()
      expect(contactInfo.phone).toBeUndefined()
    })

    it('accepts complete contact info', () => {
      const contactInfo: ContactInfo = {
        name: 'Jane Smith',
        address: '123 Main St, City',
        email: 'jane@example.com',
        phone: '+1234567890'
      }
      
      expect(contactInfo.name).toBe('Jane Smith')
      expect(contactInfo.address).toBe('123 Main St, City')
      expect(contactInfo.email).toBe('jane@example.com')
      expect(contactInfo.phone).toBe('+1234567890')
    })

    it('supports optional field combinations', () => {
      const contactInfoWithEmail: ContactInfo = {
        name: 'User 1',
        email: 'user1@example.com'
      }
      
      const contactInfoWithPhone: ContactInfo = {
        name: 'User 2',
        phone: '+1111111111'
      }
      
      const contactInfoWithAddress: ContactInfo = {
        name: 'User 3',
        address: '456 Oak Ave'
      }
      
      expect(contactInfoWithEmail.name).toBe('User 1')
      expect(contactInfoWithPhone.name).toBe('User 2')
      expect(contactInfoWithAddress.name).toBe('User 3')
    })

    it('validates string types for all fields', () => {
      const contactInfo: ContactInfo = {
        name: 'Test',
        address: 'Test Address',
        email: 'test@example.com',
        phone: '123-456-7890'
      }
      
      expect(typeof contactInfo.name).toBe('string')
      expect(typeof contactInfo.address).toBe('string')
      expect(typeof contactInfo.email).toBe('string')
      expect(typeof contactInfo.phone).toBe('string')
    })
  })

  describe('Warning Interface', () => {
    it('accepts empty warning object', () => {
      const warning: Warning = {}
      
      expect(warning).toEqual({})
    })

    it('accepts complete warning object', () => {
      const warning: Warning = {
        code: 'WARN_001',
        message: 'This is a warning message',
        title: 'Warning Title'
      }
      
      expect(warning.code).toBe('WARN_001')
      expect(warning.message).toBe('This is a warning message')
      expect(warning.title).toBe('Warning Title')
    })

    it('supports partial warning objects', () => {
      const warningWithCode: Warning = { code: 'ERR_001' }
      const warningWithMessage: Warning = { message: 'Error occurred' }
      const warningWithTitle: Warning = { title: 'Error' }
      
      expect(warningWithCode.code).toBe('ERR_001')
      expect(warningWithMessage.message).toBe('Error occurred')
      expect(warningWithTitle.title).toBe('Error')
    })
  })

  describe('OrderConfirmationProps Interface', () => {
    it('accepts empty props object', () => {
      const props: OrderConfirmationProps = {}
      
      expect(props).toEqual({})
    })

    it('accepts complete props object', () => {
      const mockOrderConfirmation = { id: 'test-order' }
      const mockFunction = jest.fn()
      
      const props: OrderConfirmationProps = {
        orderDetails: { orderId: '123' },
        checkoutData: { total: 500 },
        orderConfirmation: mockOrderConfirmation as any,
        startNewSearch: mockFunction
      }
      
      expect(props.orderDetails?.orderId).toBe('123')
      expect(props.checkoutData?.total).toBe(500)
      expect(props.orderConfirmation).toBe(mockOrderConfirmation)
      expect(typeof props.startNewSearch).toBe('function')
    })

    it('supports flexible data types', () => {
      const props: OrderConfirmationProps = {
        orderDetails: 'string-data',
        checkoutData: ['array', 'data'],
        orderConfirmation: null
      }
      
      expect(typeof props.orderDetails).toBe('string')
      expect(Array.isArray(props.checkoutData)).toBe(true)
      expect(props.orderConfirmation).toBeNull()
    })
  })

  describe('OrderHeaderData Interface', () => {
    it('accepts required fields only', () => {
      const headerData: OrderHeaderData = {
        nevioOrderId: 'NV123456',
        orderId: 'ORD789',
        orderStatus: 'CONFIRMED'
      }
      
      expect(headerData.nevioOrderId).toBe('NV123456')
      expect(headerData.orderId).toBe('ORD789')
      expect(headerData.orderStatus).toBe('CONFIRMED')
      expect(headerData.agentId).toBeUndefined()
    })

    it('accepts complete header data', () => {
      const headerData: OrderHeaderData = {
        nevioOrderId: 'NV123456',
        orderId: 'ORD789',
        orderStatus: 'CONFIRMED',
        agentId: 'AGT001',
        creationDateTime: '2024-01-15T10:00:00Z',
        creationChannel: 'WEB'
      }
      
      expect(headerData.agentId).toBe('AGT001')
      expect(headerData.creationDateTime).toBe('2024-01-15T10:00:00Z')
      expect(headerData.creationChannel).toBe('WEB')
    })

    it('validates string types for all fields', () => {
      const headerData: OrderHeaderData = {
        nevioOrderId: 'NV123',
        orderId: 'ORD456',
        orderStatus: 'PENDING',
        agentId: 'AGT002',
        creationDateTime: '2024-01-15',
        creationChannel: 'MOBILE'
      }
      
      Object.values(headerData).forEach(value => {
        expect(typeof value).toBe('string')
      })
    })
  })

  describe('IdentityDetails Interface', () => {
    it('accepts empty identity details', () => {
      const identity: IdentityDetails = {}
      
      expect(identity).toEqual({})
    })

    it('accepts complete identity details', () => {
      const identity: IdentityDetails = {
        title: 'Mr',
        firstName: 'John',
        lastName: 'Doe'
      }
      
      expect(identity.title).toBe('Mr')
      expect(identity.firstName).toBe('John')
      expect(identity.lastName).toBe('Doe')
    })

    it('supports partial identity details', () => {
      const identityWithName: IdentityDetails = {
        firstName: 'Jane',
        lastName: 'Smith'
      }
      
      const identityWithTitle: IdentityDetails = {
        title: 'Dr'
      }
      
      expect(identityWithName.firstName).toBe('Jane')
      expect(identityWithName.lastName).toBe('Smith')
      expect(identityWithTitle.title).toBe('Dr')
    })
  })

  describe('PassengerData Interface', () => {
    it('accepts empty passenger data', () => {
      const passenger: PassengerData = {}
      
      expect(passenger).toEqual({})
    })

    it('accepts passenger with identity details', () => {
      const passenger: PassengerData = {
        identityDetails: {
          title: 'Ms',
          firstName: 'Alice',
          lastName: 'Johnson'
        }
      }
      
      expect(passenger.identityDetails?.title).toBe('Ms')
      expect(passenger.identityDetails?.firstName).toBe('Alice')
      expect(passenger.identityDetails?.lastName).toBe('Johnson')
    })
  })

  describe('OrderResponse Interface', () => {
    it('accepts required fields', () => {
      const response: OrderResponse = {
        id: 'order-123',
        pnrId: 'PNR456',
        creationDateTime: '2024-01-15T10:00:00Z',
        passengers: []
      }
      
      expect(response.id).toBe('order-123')
      expect(response.pnrId).toBe('PNR456')
      expect(response.creationDateTime).toBe('2024-01-15T10:00:00Z')
      expect(response.passengers).toEqual([])
    })

    it('accepts complete order response', () => {
      const response: OrderResponse = {
        id: 'order-123',
        pnrId: 'PNR456',
        creationDateTime: '2024-01-15T10:00:00Z',
        passengers: [
          { identityDetails: { firstName: 'John', lastName: 'Doe' } }
        ],
        connections: [{ flightId: 'FL001' }]
      }
      
      expect(response.passengers).toHaveLength(1)
      expect(response.connections).toHaveLength(1)
    })
  })

  describe('FlightSegment Interface', () => {
    it('accepts minimal flight segment', () => {
      const segment: FlightSegment = {
        id: 'FL001'
      }
      
      expect(segment.id).toBe('FL001')
      expect(segment.fareFamilyCode).toBeUndefined()
    })

    it('accepts complete flight segment', () => {
      const segment: FlightSegment = {
        id: 'FL001',
        fareFamilyCode: 'ECONOMY'
      }
      
      expect(segment.id).toBe('FL001')
      expect(segment.fareFamilyCode).toBe('ECONOMY')
    })
  })

  describe('FlightConnection Interface', () => {
    it('validates flight connection structure', () => {
      const connection: FlightConnection = {
        flights: [
          { id: 'FL001', fareFamilyCode: 'ECONOMY' },
          { id: 'FL002' }
        ],
        duration: 480,
        originLocationCode: 'JFK',
        destinationLocationCode: 'LAX'
      }
      
      expect(connection.flights).toHaveLength(2)
      expect(connection.duration).toBe(480)
      expect(connection.originLocationCode).toBe('JFK')
      expect(connection.destinationLocationCode).toBe('LAX')
    })
  })

  describe('LocationData Interface', () => {
    it('accepts empty location data', () => {
      const location: LocationData = {}
      
      expect(location).toEqual({})
    })

    it('accepts complete location data', () => {
      const location: LocationData = {
        cityName: 'New York',
        cityCode: 'NYC'
      }
      
      expect(location.cityName).toBe('New York')
      expect(location.cityCode).toBe('NYC')
    })
  })

  describe('State and Action Types', () => {
    it('validates OrderConfirmationState structure', () => {
      const state: OrderConfirmationState = {
        activeTab: 'Overview',
        isRefreshing: false,
        contactInfo: null,
        error: null,
        lastRefreshed: null
      }
      
      expect(state.activeTab).toBe('Overview')
      expect(state.isRefreshing).toBe(false)
      expect(state.contactInfo).toBeNull()
      expect(state.error).toBeNull()
      expect(state.lastRefreshed).toBeNull()
    })

    it('validates OrderConfirmationActions structure', () => {
      const mockActions: OrderConfirmationActions = {
        setActiveTab: jest.fn(),
        setIsRefreshing: jest.fn(),
        setContactInfo: jest.fn(),
        setError: jest.fn(),
        setLastRefreshed: jest.fn(),
        resetStore: jest.fn()
      }
      
      Object.values(mockActions).forEach(action => {
        expect(typeof action).toBe('function')
      })
    })
  })

  describe('Hook Return Types', () => {
    it('validates UseOrderConfirmationReturn structure', () => {
      const mockReturn: UseOrderConfirmationReturn = {
        orderDetails: { id: '123' },
        checkoutData: { total: 500 },
        retrieveOrderDetails: { pnr: 'ABC123' },
        startNewSearch: jest.fn(),
        getAdultPassenger: jest.fn().mockReturnValue({ name: 'John' }),
        hasOrderData: true,
        contactInfo: { name: 'Test User' }
      }
      
      expect(mockReturn.orderDetails.id).toBe('123')
      expect(mockReturn.hasOrderData).toBe(true)
      expect(typeof mockReturn.startNewSearch).toBe('function')
      expect(typeof mockReturn.getAdultPassenger).toBe('function')
    })

    it('validates UseOrderNavigationReturn structure', () => {
      const mockReturn: UseOrderNavigationReturn = {
        activeTab: 'Services',
        handleTabChange: jest.fn(),
        setActiveTab: jest.fn()
      }
      
      expect(mockReturn.activeTab).toBe('Services')
      expect(typeof mockReturn.handleTabChange).toBe('function')
      expect(typeof mockReturn.setActiveTab).toBe('function')
    })
  })

  describe('Error Types', () => {
    it('validates OrderConfirmationError structure', () => {
      const error: OrderConfirmationError = {
        message: 'Something went wrong',
        code: 'ERR_001'
      }
      
      expect(error.message).toBe('Something went wrong')
      expect(error.code).toBe('ERR_001')
      expect(error.timestamp).toBeUndefined()
    })

    it('accepts complete error object', () => {
      const error: OrderConfirmationError = {
        message: 'Network error',
        code: 'NET_001',
        timestamp: '2024-01-15T10:00:00Z',
        context: 'order-confirmation',
        stack: 'Error stack trace'
      }
      
      expect(error.timestamp).toBe('2024-01-15T10:00:00Z')
      expect(error.context).toBe('order-confirmation')
      expect(error.stack).toBe('Error stack trace')
    })
  })

  describe('Component Props Types', () => {
    it('validates MainContentSectionProps structure', () => {
      const mockOrderConfirmation = { id: 'test-order' } as any
      const mockTabChange = jest.fn()
      
      const props: MainContentSectionProps = {
        orderConfirmation: mockOrderConfirmation,
        navbarTab: 'Overview',
        onTabChange: mockTabChange
      }
      
      expect(props.orderConfirmation).toBe(mockOrderConfirmation)
      expect(props.navbarTab).toBe('Overview')
      expect(typeof props.onTabChange).toBe('function')
    })

    it('validates SidebarSectionProps structure', () => {
      const mockRefresh = jest.fn()
      
      const props: SidebarSectionProps = {
        retrieveOrderDetails: { orderId: '123' },
        contactInfo: { name: 'Test User' },
        onRefresh: mockRefresh
      }
      
      expect(props.retrieveOrderDetails.orderId).toBe('123')
      expect(props.contactInfo.name).toBe('Test User')
      expect(typeof props.onRefresh).toBe('function')
    })
  })

  describe('Type Compatibility', () => {
    it('maintains compatibility between related types', () => {
      // Test that OrderTab can be used in OrderConfirmationState
      const tab: OrderTab = 'Services'
      const state: Partial<OrderConfirmationState> = {
        activeTab: tab
      }
      
      expect(state.activeTab).toBe('Services')
    })

    it('supports type unions and intersections', () => {
      type ExtendedContactInfo = ContactInfo & { id: string }
      
      const extendedContact: ExtendedContactInfo = {
        id: 'contact-1',
        name: 'John Doe',
        email: 'john@example.com'
      }
      
      expect(extendedContact.id).toBe('contact-1')
      expect(extendedContact.name).toBe('John Doe')
    })

    it('supports optional property access patterns', () => {
      const data: PassengerData = {}
      const name = data.identityDetails?.firstName ?? 'Unknown'
      
      expect(name).toBe('Unknown')
      
      const dataWithDetails: PassengerData = {
        identityDetails: { firstName: 'Jane' }
      }
      const nameWithDetails = dataWithDetails.identityDetails?.firstName ?? 'Unknown'
      
      expect(nameWithDetails).toBe('Jane')
    })
  })

  describe('Route and Price Information Types', () => {
    it('validates RouteInformation structure', () => {
      const route: RouteInformation = {
        routeDepCityName: 'New York',
        routeArrCityName: 'Los Angeles'
      }
      
      expect(route.routeDepCityName).toBe('New York')
      expect(route.routeArrCityName).toBe('Los Angeles')
    })

    it('validates PriceInformation structure', () => {
      const price: PriceInformation = {
        value: 299.99,
        currencyCode: 'USD'
      }
      
      expect(price.value).toBe(299.99)
      expect(price.currencyCode).toBe('USD')
      expect(typeof price.value).toBe('number')
      expect(typeof price.currencyCode).toBe('string')
    })

    it('validates SegmentDisplayData structure', () => {
      const segmentData: SegmentDisplayData = {
        depAirportName: 'John F. Kennedy International',
        depCityName: 'New York',
        arrAirportName: 'Los Angeles International',
        arrCityName: 'Los Angeles',
        aircraftName: 'Boeing 737',
        layoverDisplay: '2h 30m'
      }
      
      expect(segmentData.depAirportName).toContain('Kennedy')
      expect(segmentData.arrCityName).toBe('Los Angeles')
      expect(segmentData.aircraftName).toContain('Boeing')
      expect(segmentData.layoverDisplay).toMatch(/\d+h \d+m/)
    })
  })

  describe('API and Refresh Types', () => {
    it('validates OrderRefreshParams structure', () => {
      const params: OrderRefreshParams = {
        orderId: 'ORD123',
        pnrId: 'PNR456'
      }
      
      expect(params.orderId).toBe('ORD123')
      expect(params.pnrId).toBe('PNR456')
      expect(typeof params.orderId).toBe('string')
      expect(typeof params.pnrId).toBe('string')
    })

    it('validates DataLists flexible structure', () => {
      const dataLists: DataLists = {
        airline: {
          'UA': 'United Airlines',
          'AA': 'American Airlines'
        },
        airports: {
          'JFK': 'John F. Kennedy International',
          'LAX': 'Los Angeles International'
        }
      }
      
      expect(dataLists.airline?.['UA']).toBe('United Airlines')
      expect(dataLists.airports).toBeDefined()
    })
  })
})