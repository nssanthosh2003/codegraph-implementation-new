import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { CombinedPassengerData } from '@/modules/prime-booking/components/passengers-details/models';
import { Connection, Offers, FlightsData, FlightSegments } from '@/common/models/flights.models';
import { OneShotCartResponse } from '@/modules/prime-booking/components/flights/utils/one-shot-cart-utils';
import { confrimedSeats, AddedSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types';
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore';
import { Service,AncillaryFilters, ServicesMap, CartBundleData } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model';
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store';
import { sortConfirmedSeatsByRoute } from '@/common/utils/seatOrderingUtils';
import { usePassengerStore, useUpdateLatestPassengerServiceResponseStatus } from "@/modules/prime-booking/components/passengers-details/store/passenger.store";
import { FareFamiliesResponse } from '@/modules/prime-booking/components/flights/models/FlightResultLists/fareFamilies.models';
import { usePaymentStore } from '@/modules/prime-booking/components';

/**
 * BookingStep Enum - represents the active step in the booking journey
 */
export enum BookingStep {
  Flights = 'flights',
  Passengers = 'passengers',
  Seats = 'seats',
  Payment = 'payment',
  OrderConfirmation = 'orderConfirmation',
  ManageOrder = 'manageOrder',
  None = 'none'
}
/**
 * Salesforce Customer Data - populated from Salesforce ingest flow
 */
export interface SalesforceCustomerData {
  user: {
    id: string;
    userName: string;
    firstName: string;
    lastName: string;
    email: string;
    fullName: string;
  };
  organization: {
    id: string;
    name: string;
  };
  parameters: {
    token?: string;
    recordLocator?: string;
    bookingReference?: string;
    caseId?: string;
    caseNumber?: string;
    subject?: string;
    source?: string;
    environment?: string;
    phone?: string;
    frequentFlyerNumber?: string;
    [key: string]: unknown;
  };
  issuedAt: number;
}

/**
 * Air Connections Flights Data Interface
 */
export interface AirConnectionsFlights {
  connections: Connection[];
  flightOffers: Offers | null;
  connectionsCount: number;
  hasFlightData: boolean;
}

export interface OrderConfirmationSeatSelectionContext {
  selectedPassengerId: string | null;
  flightId: string | null;
  boundIndex: number | null;
  serviceMode?: 'meals' | 'baggage' | 'extras' | 'seats';
}
 
/**
 * Global Store Interface - Flight Booking State
 */
export interface GlobalStoreState {
  // One-shot cart response data
  checkoutId: string | null;
  isSecureFlight: boolean;
  checkoutResponse: boolean;
  // Search state management
  isNewSearch: boolean;
  sidebarCollapseTrigger: number;
  manageOrderSearchTrigger: number;
  
  // Passengers data
  passengers: CombinedPassengerData[];
  passengerWarning: string | null;

  // Flight connections data
  connections: Connection[];
  flightOffers: Offers | null;
  
  // Flight segments data from oneShotCart
  flightData: FlightsData[] | null;
  
  // Active booking step
  activeStep: BookingStep;

  // Flight update trigger - when connections are updated from farecard selection
  flightUpdate: number;

  //Bounds total from one-shot-cart
  airOffersTotal?: number;

  // Confirmed seats
  ConfirmedSeats: confrimedSeats;

  //updateSeat
  UpdateSeatFlightId: string;

   // Loyalty data keyed by passengerTypeCode — saved at search time
  loyaltyByPassengerType: Record<string, { loyaltyProgram: string; memberId: string }>;

  //services
  selectedServices: Service[];
  cartServiceData:ServicesMap;
  cartBundleData: CartBundleData
  editServices:(filters:AncillaryFilters)=>void;
  deleteServices:(services:Service[])=>void;

  // Salesforce customer data
  salesforceData: SalesforceCustomerData | null;

  fareFamiliesData: FareFamiliesResponse | null;
  isFareFamiliesLoaded: boolean;
  retrieveOrderDetails: any | null;
  orderConfirmationSeatSelection: OrderConfirmationSeatSelectionContext | null;

  // Search form collapsed state
  isSearchFormCollapsed: boolean;

  // Sidebar collapsed state
  isSidebarCollapsed: boolean;

  // UI lock — prevents editing cart/sidebar while an API action is in progress
  uiLocked: boolean;

  // Payment tab navigation flag - tracks if user came from "Proceed to Pay" button in cart
  isPaymentFromCart: boolean;

  // Pending additions for manage order - stored locally until "Proceed to Pay" is clicked
  pendingAdditionServices: Service[];
  pendingAdditionSeats: AddedSeat[];
  // Outbound departure date (date portion only, e.g. '2026-05-14')
  departureDate: string | null;

}

/**
 * Global Store Actions
 */
export interface GlobalStoreActions {
  // One-shot cart data setters
  setCheckoutData: (checkoutId: string, isSecureFlight: boolean) => void;
  setCheckoutId: (checkoutId: string) => void;
  setOneShotCartResponse: (response: OneShotCartResponse) => void;
  
  // Search state management
  setIsNewSearch: (isNewSearch: boolean) => void;
  handleNewSearchClick: () => void;
  handleModifySearchClick: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  
  // Air connections data access
  getAirConnectionsFlights: () => AirConnectionsFlights;
  
  // Passengers data actions
  setPassengers: (passengers: CombinedPassengerData[]) => void;
  updatePassenger: (passengerId: string, passengerData: Partial<CombinedPassengerData>) => void;
  clearPassengers: () => void;
  setPassengerWarning: (message: string | null) => void;
  
  // Flight connections data actions
  setConnections: (connections: Connection[]) => void;
  addConnection: (connection: Connection) => void;
  updateConnection: (index: number, connection: Connection) => void;
  updateConnectionPrice: (previousTotal: number, priceDifference: number) => void;
  removeConnection: (index: number) => void;
  clearConnections: () => void;
  editBound: (index: number) => void;
  deleteBound: (index: number) => void;
  setFlightOffers: (offers: Offers) => void;
  getConnection: (index: number) => Connection | undefined;
  getConnections: () => Connection[];
  
  // Active booking step
  setActiveStep: (step: BookingStep) => void;
  getActiveStep: () => BookingStep;
  showManageOrderSearch: () => void;

  // Flight update trigger
  setFlightUpdate: (update: number) => void;
  getFlightUpdate: () => number;

  //Update bound total from one-shot-cart
  setAirOffersTotal: (price: number) => void;

  // Flight segments data actions
  setFlightData: (flightData: FlightsData[]) => void;
  getFlightData: () => FlightsData[] | null;
  clearFlightData: () => void;
  
  // Confirmed seats actions
  setConfirmedSeats: (seats: AddedSeat[]) => void;
  updateConfirmedSeat: (updatedSeat: AddedSeat) => void;
  removeConfirmedSeats: (passengerId: string, flightId: string) => void;
  getConfrimedSeatsByPassenger: (passengerId: string) => void;
  clearConfirmedSeat:() => void;

  appendConfirmedSeat: (seat: AddedSeat) => void;
  removeConfirmedSeatBySeatId: (seatId: string, flightId?: string) => void;
  getConfirmedSeatBySeatId: (seatId: string) => AddedSeat | undefined;
  getConfirmedSeatsByFlightId: (flightId: string) => AddedSeat[];
  
  removeConfirmedSeatByBundleId: (bundleId: string, flightId: string) => AddedSeat;
  // Sort confirmed seats by flight route order
  sortConfirmedSeats: () => void;

  
  // Loyalty data action
  setLoyaltyByPassengerType: (loyalty: Record<string, { loyaltyProgram: string; memberId: string }>) => void;
  clearLoyaltyByPassengerType: () => void;

  //UpdateSeat action
  setUpdateSeatFlightId : (flightId:string)=> void;

  setSelectedServices: (services: Service[]) => void;
  clearServices: () => void;
  clearCart: () => void;

  setCartServiceData:(serviceMap:ServicesMap)=>void;
  appendServicesToCartData: (newServices: Service[], serviceCatalogue: any) => void;
  removePendingServicesFromCartData: (services: Service[]) => void;

  // Salesforce data actions
  setSalesforceData: (data: SalesforceCustomerData) => void;
  clearSalesforceData: () => void;

  setFareFamiliesData: (data: FareFamiliesResponse | null) => void;
  getFareFamiliesData: () => FareFamiliesResponse | null;
  loadFareFamilies: () => Promise<void>;
  setRetrieveOrderDetails: (details: any) => void;
  clearRetrieveOrderDetails: () => void;
  appendServicesToRetrieveOrder: (services: any[]) => void;
  setOrderConfirmationSeatSelection: (context: OrderConfirmationSeatSelectionContext) => void;
  clearOrderConfirmationSeatSelection: () => void;
  // Search form collapsed state action
  setIsSearchFormCollapsed: (value: boolean) => void;
  setIsSidebarCollapsed: (value: boolean) => void;

  setUiLocked: (locked: boolean) => void;
  setIsPaymentFromCart: (value: boolean) => void;

  // Pending additions actions
  addPendingService: (service: Service) => void;
  setPendingServices: (services: Service[]) => void;
  removePendingService: (serviceId: string) => void;
  clearPendingServices: () => void;
  addPendingSeats: (seats: AddedSeat[]) => void;
  removePendingSeats: (seatIds: string[]) => void;
  clearPendingSeats: () => void;
  clearPendingAdditions: () => void;
  getPendingServices: () => Service[];
  getPendingSeats: () => AddedSeat[];
  // Departure date action
  setDepartureDate: (date: string | null) => void;
  clearDepartureDate:() => void;


}
 
/**
 * Complete Global Store Type
 */
export type GlobalStore = GlobalStoreState & GlobalStoreActions;
 
/**
 * Initial Store State
 */
const initialState: GlobalStoreState = {
  checkoutId: null,
  isSecureFlight: false,
  checkoutResponse: false,
  isNewSearch: false,
  activeStep: BookingStep.None,
  sidebarCollapseTrigger: 0,
  manageOrderSearchTrigger: 0,
  // sidebarCollapseTrigger: 0,
  isSidebarCollapsed: false,
  passengers: [],
  connections: [],
  flightOffers: null,
  flightData: null,
  flightUpdate: -1,
  ConfirmedSeats: { Seat: [] } as confrimedSeats,
  UpdateSeatFlightId: null,
  selectedServices: [],
  cartServiceData: {},
  cartBundleData: {},
  editServices: () => {},
  deleteServices: () => {},
  salesforceData: null,
  departureDate: null,
  fareFamiliesData: null,
  isFareFamiliesLoaded: false,
  retrieveOrderDetails: null,
  orderConfirmationSeatSelection: null,
  isSearchFormCollapsed: false,
  isSidebarCollapsed: false,
  loyaltyByPassengerType: {},
  uiLocked: false,
  isPaymentFromCart: false,
  pendingAdditionServices: [],
  pendingAdditionSeats: [],

};

function toPlainServices(services: Service[]): Service[] {
  return services.map((service) => ({ ...service }));
}


let uiLockCount = 0;
 
/**
 * Global Store Implementation
 * Using Zustand with subscriber middleware for reactive updates
 */
export const useGlobalStore = create<GlobalStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    ...initialState,
 
    // Actions
    setCheckoutData: (checkoutId: string, isSecureFlight: boolean) => {
      set({
        checkoutId,
        isSecureFlight
      });
    },
    
    //Ancillaries/Service modules actions
    setSelectedServices: (services: Service[]) => {
      set({
        selectedServices: toPlainServices(services)
      });
    },
    editServices:(filters:AncillaryFilters)=>{
      const {editAncillaryFromCart}=useAncillaryStore.getState();
      editAncillaryFromCart(filters);
    },
    deleteServices:(services:Service[])=>{
      const {deleteAncillaryFromCart}=useAncillaryStore.getState();
      deleteAncillaryFromCart(services);
    },
       setCartServiceData:(service:ServicesMap)=>{
      set({
        cartServiceData:service
      });
    },
    /**
     * Append newly added services directly to cartServiceData.
     * This follows the exact same pattern as appendConfirmedSeat for seats.
     * Used in manage order flow to immediately update cart without relying on createCartData.
     */
    appendServicesToCartData: (newServices: Service[], serviceCatalogue: any) => {
      const { cartServiceData, retrieveOrderDetails } = get();
      
      if (!newServices || newServices.length === 0) {
      return;
      }

      // Get flight information from retrieveOrderDetails
      const response = retrieveOrderDetails?.response || retrieveOrderDetails;
      const dataListFlights = response?.dataList?.flights || {};
      const connections = response?.connections || [];

      const updatedCartData = { ...cartServiceData };

      // Process each new service
      newServices.forEach((service) => {
        const serviceType = service.type || service.serviceCategory;
        const level = serviceCatalogue.serviceTypeLevelMap?.[serviceType];

        if (!updatedCartData[serviceType]) {
          updatedCartData[serviceType] = [];
        }

        // Find or create the bound entry
        let boundEntry = updatedCartData[serviceType][service.boundIndex];
        if (!boundEntry) {
          // Create new bound entry
          const connection = connections[service.boundIndex];
          const flights = connection?.flights || [];
          const firstFlight = flights[0] ? dataListFlights[flights[0].id] : null;
          const lastFlight = flights[flights.length - 1] ? dataListFlights[flights[flights.length - 1].id] : null;
          const boundLabel = firstFlight && lastFlight
            ? `${firstFlight.departure?.locationCode || ''}-${lastFlight.arrival?.locationCode || ''}`
            : `Bound ${service.boundIndex + 1}`;

          boundEntry = {
            routeLabel: boundLabel,
            serviceAvailable: true,
            level: level || 'Segment',
            services: [],
            segments: [],
          };
          updatedCartData[serviceType][service.boundIndex] = boundEntry;
        }

        if (level === 'Bound' || service.flightId === '*') {
          // Bound-level service
          const exists = boundEntry.services.some(s => 
            s.id === service.id && s.passengerId === service.passengerId
          );
          if (!exists) {
            boundEntry.services.push(service);
          }
        } else {
          // Segment-level service
          let segmentEntry = boundEntry.segments.find(seg => seg.id === service.flightId);
          if (!segmentEntry) {
            // Create new segment entry
            const flightInfo = dataListFlights[service.flightId] || {};
            const segmentLabel = `${flightInfo.departure?.locationCode || ''}-${flightInfo.arrival?.locationCode || ''}`;
            
            segmentEntry = {
              id: service.flightId,
              airlineName: flightInfo.marketingAirlineCode || '',
              routeLabel: segmentLabel,
              isServiceAvailable: true,
              services: [],
            };
            boundEntry.segments.push(segmentEntry);
          }

          // Add service to segment
          const exists = segmentEntry.services.some(s => 
            s.id === service.id && s.passengerId === service.passengerId
          );
          if (!exists) {
            segmentEntry.services.push(service);
          }
        }
      });

      set({ cartServiceData: updatedCartData });
    },
    removePendingServicesFromCartData: (servicesToRemove: Service[]) => {
      if (!servicesToRemove || servicesToRemove.length === 0) return;

      const { cartServiceData } = get();
      const updatedCartData: ServicesMap = { ...cartServiceData };

      const removeKeySet = new Set(
        servicesToRemove.map(
          (s) => `${s.id}__${s.passengerId}__${s.flightId}__${s.boundIndex}__${s.type}`,
        ),
      );

      Object.keys(updatedCartData).forEach((serviceType) => {
        const boundEntries = updatedCartData[serviceType] || [];

        const updatedBounds = boundEntries
          .map((boundEntry) => {
            const filteredBoundServices = (boundEntry.services || []).filter((svc) => {
              const key = `${svc.id}__${svc.passengerId}__${svc.flightId}__${svc.boundIndex}__${svc.type}`;
              return !removeKeySet.has(key);
            });

            const filteredSegments = (boundEntry.segments || [])
              .map((segment) => {
                const filteredSegmentServices = (segment.services || []).filter((svc) => {
                  const key = `${svc.id}__${svc.passengerId}__${svc.flightId}__${svc.boundIndex}__${svc.type}`;
                  return !removeKeySet.has(key);
                });
                return { ...segment, services: filteredSegmentServices };
              })
              .filter((segment) => (segment.services?.length ?? 0) > 0);

            return {
              ...boundEntry,
              services: filteredBoundServices,
              segments: filteredSegments,
            };
          })
          .filter(
            (boundEntry) =>
              (boundEntry.services?.length ?? 0) > 0 ||
              (boundEntry.segments?.length ?? 0) > 0,
          );

        if (updatedBounds.length > 0) {
          updatedCartData[serviceType] = updatedBounds;
        } else {
          delete updatedCartData[serviceType];
        }
      });

      set({ cartServiceData: updatedCartData });
    },
    //----------------------------------
    
    setCheckoutId: (checkoutId: string) => {
      set({ checkoutId });
    },

    setOneShotCartResponse: (response: OneShotCartResponse) => {
      
      if (response && response.response && response.dataList) {
        
        const checkoutId = response.response?.checkoutId || null;
        const checkoutResponse = true;
        
        // Calculate isSecureFlight by checking all flights in all connections
        let isSecureFlight = false;
        
        try {
          const airConnections = response?.response?.air?.connections;
          const flightDataList = response?.dataList?.flights;
          
          if (airConnections && flightDataList) {
            // Collect all flight IDs from all connections
            const allFlightIds: string[] = [];
            airConnections.forEach((connection: any) => {
              if (connection.flights) {
                connection.flights.forEach((flight: any) => {
                  if (flight.id) {
                    allFlightIds.push(flight.id);
                  }
                });
              }
            });
            
            // Check isSecureFlight for each flight
            const flightSecurityStatus: { [key: string]: boolean } = {};
            allFlightIds.forEach((flightId) => {
              const flightDetails = flightDataList[flightId];
              if (flightDetails) {
                const flightIsSecure = flightDetails.isSecureFlight === true;
                flightSecurityStatus[flightId] = flightIsSecure;
                
                // If ANY flight is secure, set the global flag to true
                if (flightIsSecure) {
                  isSecureFlight = true;
                }
              } else {
                flightSecurityStatus[flightId] = false;
              }
            });
            
          } else {
            isSecureFlight = false;
          }
        } catch (error) {
          isSecureFlight = false;
        }
        
        // Extract flight data from oneShotCart response (inline extraction)
        let extractedFlightData: FlightsData[] | null = null;
        
        try {
          const airConnections = response?.response?.air?.connections;
          const flightDataList = response?.dataList?.flights;
          
          if (airConnections && flightDataList) {
            const flightsData: FlightsData[] = airConnections.map((connection: any, connectionIndex: number) => {
              const flightSegments: FlightSegments[] = connection.flights.map((flight: any) => {
                const flightDetails = flightDataList[flight.id];
                
                if (!flightDetails) {
                  return {
                    flightId: parseInt(flight.id),
                    departure: 'UNKNOWN',
                    arrival: 'UNKNOWN'
                  };
                }

                return {
                  flightId: parseInt(flight.id),
                  departure: flightDetails.departure?.locationCode,
                  arrival: flightDetails.arrival?.locationCode,
                  marketingOperatorCode: flightDetails.marketingAirlineCode,
                  marketingFlightNumber: flightDetails.marketingFlightNumber
                };
              });

              return {
                flightSegments
              };
            });

            extractedFlightData = flightsData;
          } else {
          }
        } catch (error) {
          extractedFlightData = null;
        }
        
        // Store the extracted data
        set({
          checkoutId,
          isSecureFlight,
          checkoutResponse,
          flightData: extractedFlightData
        });

        // Extract flight information for comprehensive display from flightsData model
        const flightInfo = extractedFlightData?.map((flightData, index) => {
          const connectionHeader = `Connection ${index + 1} (${flightData.flightSegments.length} segments):`;
          const segmentDetails = flightData.flightSegments.map(segment => 
            `  Flight ${segment.flightId}: ${segment.departure} → ${segment.arrival}`
          ).join('\n');
          
          return `${connectionHeader}\n${segmentDetails}`;
        }).join('\n\n') || 'No flight data extracted';
      } else {
        set({checkoutResponse: false});
      }
    },
    setSidebarCollapsed: (collapsed: boolean) => {
      set({ isSidebarCollapsed: collapsed });
    },

    // Search state management
    setIsNewSearch: (isNewSearch: boolean) => {
      set({ isNewSearch });

      // Always reset salesforce auto-fill when search state changes
      usePassengerStore.getState().setSalesforceAutoFillPassengerId(null);

      // Always reset salesforce auto-fill when search state changes
      usePassengerStore.getState().setSalesforceAutoFillPassengerId(null);

      // When starting a new search, clear ALL stored values
      if (isNewSearch) {

        // Reset passenger service response status so next booking starts fresh
        usePassengerStore.getState().updateLatestPassengerServiceResponseStatus(false);

        // Reset passenger service response status so next booking starts fresh
        usePassengerStore.getState().updateLatestPassengerServiceResponseStatus(false);

        // clear date
        get().clearDepartureDate();

        // Clear passengers
        get().clearPassengers();
        
        // Clear connections from flights.models
        get().clearConnections();
        
        // Clear flight data
        get().clearFlightData();
        
        // Clear confirmed seats
        set({ ConfirmedSeats: { Seat: [] } });
        
        // Clear checkout data
        set({ 
          checkoutId: null,
          isSecureFlight: false,
          checkoutResponse: false,
          airOffersTotal: undefined
        });
        
        // Clear flight offers
        set({ flightOffers: null });
        
        // Reset flight update flag
        set({ flightUpdate: false });
        
        // Clear update seat flight ID
        set({ UpdateSeatFlightId: null });
        
        // Clear selected services
        get().clearServices();
        
        // Reset seat mapping store
        UseSeatMappingStore.getState().resetSeatMappingStore();
        
        // Auto-trigger clearing when isNewSearch is set to true
        setTimeout(async () => {
          try {
            const { clearFlightDataOnNewSearch } = await import('../../utils/flightData');
            const cleared = await clearFlightDataOnNewSearch();
           } catch (error) {
            throw error;
           }
        }, 100);
      }
    },

    handleNewSearchClick: () => {
      // Reset seat mapping store
      UseSeatMappingStore.getState().resetSeatMappingStore();

      // Reset passenger service response status so Seat Selection is disabled on fresh search
      usePassengerStore.getState().updateLatestPassengerServiceResponseStatus(false);
      useAncillaryStore.getState().resetServiceCatalogue();

     usePaymentStore.getState().resetPayeeDetails();
      // Clear all data
      get().clearPassengers();
      get().clearConnections();
      get().clearFlightData();
      get().clearServices();
      
      // Reset all state to initial values
      set({ 
        isNewSearch: true,
        activeStep: BookingStep.Flights,
        retrieveOrderDetails: null,
        isSearchFormCollapsed: false,
        sidebarCollapseTrigger: get().sidebarCollapseTrigger + 1,
        checkoutId: null,
        isSecureFlight: false,
        checkoutResponse: false,
        ConfirmedSeats: { Seat: [] },
        flightUpdate: -1,
        flightOffers: null,
        UpdateSeatFlightId: null,
        selectedServices: [],
        cartServiceData:{},
        cartBundleData: {},
        loyaltyByPassengerType: {},
        airOffersTotal: undefined
      });
      
      // Automatically trigger flight data clearing after setting isNewSearch to true
      setTimeout(async () => {
        try {
          // Import the flight data clearing utility dynamically to avoid circular imports
          const { clearFlightDataOnNewSearch } = await import('../../utils/flightData');
          const cleared = await clearFlightDataOnNewSearch();
          } catch (error) {
          throw error;
          }
      }, 100);
    },

    handleModifySearchClick: () => {
      // Reset seat mapping store
      UseSeatMappingStore.getState().resetSeatMappingStore();



      // Reset passenger service response status so Seat Selection is disabled on modify search
      usePassengerStore.getState().updateLatestPassengerServiceResponseStatus(false);

      get().clearDepartureDate();
      // Clear passengers
      get().clearPassengers();
      
      // Clear connections from flights.models
      get().clearConnections();
      
      // Clear flight data
      get().clearFlightData();
      
      // Clear confirmed seats and reset state
      set({ 
        isNewSearch: false,
        ConfirmedSeats: { Seat: [] },
        UpdateSeatFlightId: null,
        checkoutId: null,
        isSecureFlight: false,
        checkoutResponse: false,
        flightOffers: null,
        flightUpdate: -1,
        airOffersTotal: undefined
      });
      
      // Clear services
      get().clearServices();
    },
    
    // Air connections data access
    getAirConnectionsFlights: (): AirConnectionsFlights => {
      const state = get();
      return {
        connections: state.connections,
        flightOffers: state.flightOffers,
        connectionsCount: state.connections.length,
        hasFlightData: state.connections.some((conn: Connection) => (conn as any).flightsData)
      };
    },
    
    // Passengers data actions
    // IMPORTANT: Do NOT use this method with order confirmation or payment confirmation response data
    // Passenger data should only be updated during setup/initialization, not during order/payment processes
    setPassengers: (passengers: CombinedPassengerData[]) => {
      set({ passengers });
    },
    updatePassenger: (passengerId: string, passengerData: Partial<CombinedPassengerData>) => {
      set((state) => ({
        passengers: state.passengers.map((passenger) =>
          passenger.id === passengerId 
            ? { ...passenger, ...passengerData }
            : passenger
        )
      }));
    },
    
    clearPassengers: () => {
      set({ passengers: [] });
      usePassengerStore.getState().clearPassengerInformation();
    },

    setPassengerWarning: (message: string | null) => {
      set({passengerWarning: message})
    },
    
    // Flight connections data actions
    setConnections: (connections: Connection[]) => {
      set({ connections }); // Don't auto-set flightUpdate - only set it explicitly when navigating
    },
    
    addConnection: (connection: Connection) => {
      set((state) => {
        const newConnections = [...state.connections, connection];
        return {
          connections: newConnections,
          // Don't auto-set flightUpdate - only set it explicitly when navigating
        };
      });
    },
    
    updateConnection: (index: number, connection: Connection) => {  
      set((state) => ({
        connections: state.connections.map((conn, i) => 
          i === index ? connection : conn
        ),
        // Don't auto-set flightUpdate - only set it explicitly when navigating
      }));
    },

    updateConnectionPrice: (previousTotal: number, priceDifference: number) => {
      
      set((state) => ({
        connections: state.connections.map((conn, i) =>
          i === 0 ? 
          {
            ...conn, 
            farecard: {
              ...conn.farecard, 
              totalPrice: priceDifference === 0 ? previousTotal : previousTotal+priceDifference,
              priceDifference: priceDifference === 0 ? undefined : priceDifference
            }} : 
          conn),
    }))
    },
    
    removeConnection: (index: number) => {
      set((state) => ({
        connections: state.connections.filter((_, i) => i !== index),
        // Don't auto-set flightUpdate - only set it explicitly when navigating
      }));
    },
    
    clearConnections: () => {
      set({ connections: [] }); // Don't auto-set flightUpdate - only set it explicitly when navigating
    },
    
    editBound: (index: number) => {
      if (index < 0 || index >= get().connections.length) {
        return;
      }
      
      set((state) => ({
        connections: state.connections.slice(0, index + 1),
        flightUpdate: index,
        airOffersTotal: undefined,
      }));
    },

    deleteBound: (index: number) => {
      set((state) => ({
        connections: state.connections.slice(0, index),
        flightUpdate: index,
        airOffersTotal: undefined,
        ConfirmedSeats: { Seat: [] },
        selectedServices: [],
        cartServiceData:{}
      }));
    },
    
    setFlightOffers: (offers: Offers) => {
      set({ 
        flightOffers: offers,
        // connections: offers.connections || []
      });
    },
    
    getConnection: (index: number) => {
      return get().connections[index];
    },
    
    getConnections: () => {
      return get().connections;
    },
    
    // Active booking step
    setActiveStep: (step: BookingStep) => {
      set({ activeStep: step });
    },

    showManageOrderSearch: () => {
      set({
        activeStep: BookingStep.ManageOrder,
        manageOrderSearchTrigger: get().manageOrderSearchTrigger + 1,
      });
    },

    getActiveStep: () => {
      return get().activeStep;
    },

    // Flight update trigger
    setFlightUpdate: (update: number) => {
      set({ flightUpdate: update });
    },
    
    getFlightUpdate: () => {
      return get().flightUpdate;
    },

    setAirOffersTotal: (price: number) => {
      set({airOffersTotal: price})
    },

    // Flight segments data actions
    setFlightData: (flightData: FlightsData[]) => {
      set({ flightData });
    },
    
    getFlightData: () => {
      return get().flightData;
    },
    
    clearFlightData: () => {
      set({ flightData: null });
    },

    // Confirmed seats actions
    setConfirmedSeats: (seats: AddedSeat[]) => {
      set({ ConfirmedSeats: { Seat: seats } });
    },

    updateConfirmedSeat: (updatedSeat: AddedSeat) => {
      set((state) => ({
        ConfirmedSeats: {
          Seat: state.ConfirmedSeats.Seat.map((s) =>
            s.flightID === updatedSeat.flightID ? updatedSeat : s
          ),
        },
      }));
    },

    removeConfirmedSeats: (passengerId: string, _flightId: string) => {
      set((state) => ({
        ConfirmedSeats: {
          Seat: state.ConfirmedSeats.Seat.filter(
            (s) => !s.seat.some((seat) => seat.travelerId === passengerId)
          ),
        },
      }));
    },

    clearConfirmedSeat:()=>{
      set({ConfirmedSeats: { Seat: [] }});
    },

    appendConfirmedSeat: (seat: AddedSeat) => {
      set((state) => ({
        ConfirmedSeats: {
          Seat: [...state.ConfirmedSeats.Seat, seat],
        },
      }));
    },

    removeConfirmedSeatBySeatId: (seatId: string, flightId?: string) => {
      set((state) => ({
        ConfirmedSeats: {
          Seat: state.ConfirmedSeats.Seat.map((s) => {
            if (flightId && s.flightID !== flightId) {
              return s;
            }

            // Only process if this AddedSeat contains a seat with matching seatID
            const hasSeatWithId = s.seat.some(seatDetail => 
              seatDetail.seatID !== null && seatDetail.seatID === seatId
            );
            
            if (hasSeatWithId) {
              // Filter out only the seat with matching seatID (preserves seats with null seatID)
              const filteredSeats = s.seat.filter(seatDetail => seatDetail.seatID !== seatId);
              return { ...s, seat: filteredSeats };
            }
            
            return s;
          }).filter((s) => {
            // Remove AddedSeat entries where:
            // 1. seat array is empty AND
            // 2. noSelection is false (keep noSelection entries even if empty)
            return s.seat.length > 0 || s.noSelection === true;
          }),
          Seat: state.ConfirmedSeats.Seat.map((s) => ({
            ...s,
            seat: s.seat.filter((detail) => detail.seatID !== seatId)
          })),
        },
      }));
    },

    getConfirmedSeatBySeatId: (seatId: string): AddedSeat | undefined => {
      return get().ConfirmedSeats.Seat.find((s) => 
        s.seat.some(seatDetail => seatDetail.seatID === seatId)
      );
      return get().ConfirmedSeats.Seat.find((s) => s.seat.some((detail) => detail.seatID === seatId));
    },

    getConfirmedSeatsByFlightId: (flightId: string): AddedSeat[] => {
      return get().ConfirmedSeats.Seat.filter((s) => s.flightID === flightId);
    },

    // Sort confirmed seats by flight route order
    // Ensures seats maintain original flight segment order (e.g., LHR-HEL, HEL-DEL, DEL-MAA)
    // Call this after any confirmed seat operations to maintain proper ordering
    sortConfirmedSeats: () => {
      set((state) => {
        const sortedSeats = sortConfirmedSeatsByRoute(state.ConfirmedSeats.Seat);
        return {
          ConfirmedSeats: {
            Seat: sortedSeats,
          },
        };
      });
    },

    setUpdateSeatFlightId:(flightId:string)=> 
      set({UpdateSeatFlightId:flightId}),

    getConfrimedSeatsByPassenger: (_passengerId: string) => {},

    removeConfirmedSeatByBundleId:(bundleId: string, flightId: string) => {
      const seats = get().ConfirmedSeats.Seat.filter(s=>s.flightID===flightId)[0];
      const removedSeat = {...seats, seat: seats.seat.filter(s=>s.bundleId===bundleId)}
      set((state) => ({
        ConfirmedSeats: {
          Seat: state.ConfirmedSeats.Seat.map(
            flight=>flight.flightID === flightId
            ? {...flight, seat: flight.seat.filter(s=>s.bundleId !== bundleId)}
            : flight)
        }
      }))
      return removedSeat;
    },

    clearServices: () => {
      set({selectedServices: [], cartServiceData:{}, cartBundleData: {}})
    },

    clearCart: () => {
      set({ connections: [], flightUpdate: 0 });
      get().clearPassengers();  
      get().clearConfirmedSeat();
      get().clearServices();
      UseSeatMappingStore.getState().resetSeatMappingStore();
    },

    // Salesforce data actions
    setSalesforceData: (data: SalesforceCustomerData) => {
      set({ salesforceData: data });
    },
    clearSalesforceData: () => {
      set({ salesforceData: null });
    },
    setDepartureDate: (date: string | null) => {
      set({ departureDate: date });
    },

    clearDepartureDate() {
      set({departureDate:null});
    },

    setLoyaltyByPassengerType: (loyalty) => {
      set({ loyaltyByPassengerType: loyalty });
    },

    clearLoyaltyByPassengerType: () => {
      set({ loyaltyByPassengerType: {} });
    },

    setFareFamiliesData: (data: FareFamiliesResponse | null) => {
      set({
        fareFamiliesData: data,
        isFareFamiliesLoaded: data !== null
      })
    },

    getFareFamiliesData: () => {
      return get().fareFamiliesData;
    },

    loadFareFamilies: async () => {
      const {fetchFareFamilies} = require('../../../shared/services/fareFamilies/fareFamilies.service')
      try {
        const data = await fetchFareFamilies();
        set({
          fareFamiliesData: data,
          isFareFamiliesLoaded: true
        });
      } catch (error){
        set({
          fareFamiliesData: null,
          isFareFamiliesLoaded: false
        });
      }
    },

    // Order retrieve data actions
    setRetrieveOrderDetails: (details: any) => {
      set({ retrieveOrderDetails: details });
    },
    clearRetrieveOrderDetails: () => {
      set({ retrieveOrderDetails: null });
    // Search form collapsed state action
    },
    /**
     * Append newly added services to retrieveOrderDetails.
     * This follows the same pattern as appendConfirmedSeat for seats.
     * After services are successfully added via API, we update the retrieveOrderDetails
     * so the UI (ServiceSummary, Services component) reflects the new services immediately.
     */
    appendServicesToRetrieveOrder: (newServices: any[]) => {
      const { retrieveOrderDetails } = get();
      if (!retrieveOrderDetails || !newServices || newServices.length === 0) return;

      // Handle both wrapped { response: {...} } and direct structure
      const response = retrieveOrderDetails.response || retrieveOrderDetails;
      const existingServices = response.services || [];

      // Transform newServices to match the retrieveOrderDetails service format
      const transformedServices = newServices.map((svc: any) => ({
        travelerId: svc.passengerId,
        code: svc.code,
        description: svc.name || svc.description || svc.displayName || '',
        categoryType: svc.type || svc.serviceCategory || '',
        type: svc.type || svc.serviceCategory || '',
        flightIds: svc.flightId === '*' 
          ? [] // bound-level services may not have specific flight IDs
          : [svc.flightId],
        quantity: svc.quantity || 1,
        price: {
          totalPrices: [{
            totalAmount: (svc.price?.totalAmount || 0) * (svc.quantity || 1),
            currencyCode: svc.price?.currency || svc.currency || '',
          }]
        },
        // Keep original data for reference
        boundIndex: svc.boundIndex,
        serviceCode: svc.code,
      }));

      // Merge: avoid duplicates by checking travelerId + code + flightId combination
      const merged = [...existingServices];
      for (const newSvc of transformedServices) {
        const exists = merged.some(existing => 
          existing.travelerId === newSvc.travelerId &&
          existing.code === newSvc.code &&
          JSON.stringify(existing.flightIds?.sort()) === JSON.stringify(newSvc.flightIds?.sort())
        );
        if (!exists) {
          merged.push(newSvc);
        }
      }

      // Update retrieveOrderDetails with merged services
      if (retrieveOrderDetails.response) {
        set({
          retrieveOrderDetails: {
            ...retrieveOrderDetails,
            response: {
              ...response,
              services: merged,
            }
          }
        });
      } else {
        set({
          retrieveOrderDetails: {
            ...retrieveOrderDetails,
            services: merged,
          }
        });
      }
    },
    setOrderConfirmationSeatSelection: (context) => {
      set({ orderConfirmationSeatSelection: context });
    },
    clearOrderConfirmationSeatSelection: () => {
      set({ orderConfirmationSeatSelection: null });
    },
    setIsSearchFormCollapsed: (value: boolean) => {
      set({ isSearchFormCollapsed: value });
    },
    setIsSidebarCollapsed: (value: boolean) => {
      set({ isSidebarCollapsed: value });
    },
    setUiLocked: (locked: boolean) => {
      uiLockCount = Math.max(0, uiLockCount + (locked ? 1 : -1));
      set({ uiLocked: uiLockCount > 0 });
    },
    setIsPaymentFromCart: (value: boolean) => {
      set({ isPaymentFromCart: value });
    },
    addPendingService: (service: Service) => {
      const { pendingAdditionServices } = get();
      // Avoid duplicates - only add if not already present
      if (!pendingAdditionServices.some(s => s.id === service.id && s.passengerId === service.passengerId && s.flightId === service.flightId)) {
        set({ pendingAdditionServices: [...pendingAdditionServices, { ...service }] });
      }
    },
    setPendingServices: (services: Service[]) => {
      set({ pendingAdditionServices: services.map((service) => ({ ...service })) });
    },
    removePendingService: (serviceId: string) => {
      const { pendingAdditionServices } = get();
      set({ pendingAdditionServices: pendingAdditionServices.filter(s => s.id !== serviceId) });
    },
    clearPendingServices: () => {
      set({ pendingAdditionServices: [] });
    },
    addPendingSeats: (seats: AddedSeat[]) => {
      const { pendingAdditionSeats } = get();
      const existingFlightIds = new Set(pendingAdditionSeats.map(s => s.flightID));
      const newSeats = seats.filter(s => !existingFlightIds.has(s.flightID));
      if (newSeats.length > 0) {
        set({ pendingAdditionSeats: [...pendingAdditionSeats, ...newSeats] });
      }
    },
    removePendingSeats: (flightIds: string[]) => {
      const { pendingAdditionSeats } = get();
      const flightIdSet = new Set(flightIds);
      set({ pendingAdditionSeats: pendingAdditionSeats.filter(s => !flightIdSet.has(s.flightID)) });
    },
    clearPendingSeats: () => {
      set({ pendingAdditionSeats: [] });
    },
    clearPendingAdditions: () => {
      set({ pendingAdditionServices: [], pendingAdditionSeats: [] });
    },
    getPendingServices: () => {
      return get().pendingAdditionServices;
    },
    getPendingSeats: () => {
      return get().pendingAdditionSeats;
    },
  
  })


));
 
/**
 * Store Selectors - For optimized component subscriptions
 */

// Individual data selectors
export const useActiveStep = () => useGlobalStore((state) => state.activeStep);
export const useCheckoutId = () => useGlobalStore((state) => state.checkoutId);
export const useIsSecureFlight = () => useGlobalStore((state) => state.isSecureFlight);
export const useIsNewSearch = () => useGlobalStore((state) => state.isNewSearch);
export const usePassengers = () => useGlobalStore((state) => state.passengers);
export const useConnections = () => useGlobalStore((state) => state.connections);
export const useFlightOffers = () => useGlobalStore((state) => state.flightOffers);
export const useFlightData = () => useGlobalStore((state) => state.flightData);
export const useFlightUpdate = () => useGlobalStore((state) => state.flightUpdate);
export const useAirConnectionsFlights = () => useGlobalStore((state) => state.getAirConnectionsFlights());

// Actions selectors
export const useSetConnections = () => useGlobalStore((state) => state.setConnections);
export const useAddConnection = () => useGlobalStore((state) => state.addConnection);
export const useUpdateConnection = () => useGlobalStore((state) => state.updateConnection);


// Separate grouped data hooks
export const useCheckoutData = () => useGlobalStore((state) => ({
  checkoutId: state.checkoutId,
  isSecureFlight: state.isSecureFlight
}));

export const useFlightSegmentsData = () => useGlobalStore((state) => ({
  flightData: state.flightData,
  hasFlightData: state.flightData !== null && state.flightData.length > 0
}));

export const usePassengerData = () => useGlobalStore((state) => ({
  passengers: state.passengers,
  passengerCount: state.passengers.length
}));

export const useConnectionsData = () => useGlobalStore((state) => ({
  connections: state.connections,
  flightOffers: state.flightOffers,
  connectionsCount: state.connections.length
}));

export const useSearchState = () => useGlobalStore((state) => ({
  isNewSearch: state.isNewSearch
}));

export const useConfirmedSeats = () => useGlobalStore((state) => state.ConfirmedSeats);

export const useUpdateSeatFlightId = () => useGlobalStore((state) => state.UpdateSeatFlightId);
export const useSalesforceData = () => useGlobalStore((state) => state.salesforceData);
export const useIsSearchFormCollapsed = () => useGlobalStore((state) => state.isSearchFormCollapsed);
export const useIsSidebarCollapsed = () => useGlobalStore((state) => state.isSidebarCollapsed);
export const useUiLocked = () => useGlobalStore((state) => state.uiLocked);
export const useSetUiLocked = () => useGlobalStore((state) => state.setUiLocked);

// Cart services selector - ensures components re-render when cartServiceData changes
export const useCartServiceData = () => useGlobalStore((state) => state.cartServiceData);
export const useSelectedServices = () => useGlobalStore((state) => state.selectedServices);
export const useAirOffersTotal = () => useGlobalStore((state) => state.airOffersTotal);
export const useCartBundleData = () => useGlobalStore((state) => state.cartBundleData);

