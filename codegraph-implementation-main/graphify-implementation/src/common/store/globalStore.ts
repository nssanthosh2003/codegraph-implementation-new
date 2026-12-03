import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { CheckoutResponse } from '@/shared/services/initiateCheckout'
import { SearchDetails } from '@/shared/services/searchPanel'
import { InitiateResIds, extractInitiateResIds } from '@/modules/prime-booking/components/services/store/store'
import { BoundServices } from '@/modules/prime-booking/components/services/store/store'
import { FeatureMapping } from '@/shared/services/appconfig/api.models'
import { getFeatureMappingService } from '@/shared/services/appconfig/FeatureMapping/featureMappingDto'
import { PermissionsResponse } from '@/shared/services/appconfig/Permissions/Permissions.types'
import { fetchPermissionsFromAPI } from '@/shared/services/appconfig/Permissions/PermissionsService'
import { featureMiddleware } from '@/shared/services/middleware/feature-mapping.middleware'
import { fieldMiddleWare } from '@/shared/services/middleware/feature-mapping/field.middleware'
import { componentMiddleWare } from '@/shared/services/middleware/feature-mapping/component.middleware'
import { PassengerInput } from '@/shared/services/passengers/api.models'
import { SupportLogs } from '../components/SupportLogs/SupportLogs.model'
import { resolveTraceIntent, setTraceIntent } from '@/common/utils/traceUtils'

// REFACTRING TYPES START
export interface FrequentFlyerDetail {
    companycode: string
    cardNumber: string
}

export interface SearchedPassenger {
    type: string
    name: string
    discountCode?: string
    frequentFlyer?: FrequentFlyerDetail
}

export type SearchedPassengers = Record<string, SearchedPassenger[]>;
// END

interface FlightSearch {
    tripType: "OW" | "RT"
    origin: string
    destination: string
    secondBoundOrigin?: string
    secondBoundDestination?: string
    departureDateTime: string
    returnDateTime: string | undefined
    fareTypes: string[]
    passengers: PassengerDetail[]
    promoCode: string
}

interface PassengerDetail {
    passengerTypeCode: "ADT" | "CHD" | "INF"
    frequentFlyer: string | FrequentFlyer | null
    discountCode: string
}

interface FrequentFlyer {
    code: string
    number: string
}

interface ContactInfo {
    contactType: string
    deviceType: 'mobile' | 'landline' | 'fax'
    countryCode: string
    contactNo: string
    email: string
}

interface AddressInfo {
    doorNo: string
    townCity: string
    state?: string
    country: string
    postalCode: string
}

interface PassengerFormData {
    loyaltyProgram: string
    memberId: string
    title: string
    firstName: string
    lastName: string
    gender: string
    dateOfBirth: string
    contacts: ContactInfo[]
    addresses: AddressInfo[]
    isPrimary: boolean
    associatedAdult?: string // For infant passengers - associated adult passenger ID
}

interface RecommendationFilters {
    customer: string[]
    airline: string[]
}

export interface ApiRawResponse {
    errors?: { message: string; extensions?: Record<string, unknown> }[]
    data?: Record<string, unknown>
}

export function formatSearchCriteria(origin: string, destination: string, searchPanelData?: any): string {
    if (!origin || !destination) return `${origin || ''} - ${destination || ''}`;
    const getLabel = (code: string) => {
        const countries: any[] = searchPanelData?.countries || [];
        for (const country of countries) {
            for (const city of country?.cities || []) {
                for (const airport of city?.airports || []) {
                    if (airport?.airportcode === code) {
                        const cityName = city?.cityname;
                        if (cityName) {
                            return `${cityName}(${code})`;
                        }
                        return code;
                    }
                }
            }
        }
        return code;
    };
    return `${getLabel(origin)} - ${getLabel(destination)}`;
}

interface SidebarItem {
    id: string
    label: string
    shortcut: string
    icon: string
}

interface GlobalStore {

    // REFACTRING START
    searchedPassengers: SearchedPassengers
    setSearchedPassengers: (passengers: SearchedPassengers) => void;
    // REFACTRING END

    // Locale
    locale: string

    // Flight search related
    flightSearchParams: FlightSearch
    passengerFormData: PassengerFormData
    isSearching: boolean
    lastSearchPassengers: any[]
    boundsOrderConfig: any[]

    // Search panel data (cached)
    searchPanelData: SearchDetails | null
    isSearchPanelLoaded: boolean


    fareFamiliesData: FareFamiliesResponse | null
    isFareFamiliesLoaded: boolean

    // Cart related (shared between components)
    cartItems: any[] // Legacy - will be deprecated
    bounds: any[] // Flight bounds data — flights team sets this via Farecard.tsx
    passengers: any[] // Passenger details data
    isCartOpen: boolean
    connections: any[] // Flight connections from flights.models

    boundSeats: Record<number, Record<string, string>> // boundIndex -> passengerId -> seatId
    boundServices: BoundServices // Service selections per bound for cart

    // Booking flow (shared navigation state)
    bookingStep: string
    collapsibleSections: any

    // Cart summary filter (set when user clicks a cart tile to filter ServiceSummary)
    cartSummaryFilterType: string | null

    // Round trip state (affects multiple components)
    isRoundTripSearch: boolean
    currentTripPhase: string

    // Checkout data (shared between cart and guest details)
    checkoutData: CheckoutResponse | null
    checkoutInitiate: any
    initiateResIds: InitiateResIds | null
    isSecureFlight: boolean

    // Feature mapping state (minimal)
    featureMapping: FeatureMapping | null
    isFeatureMappingLoaded: boolean
    
    // Field permissions state (new - multi-scope, prioritized over feature mapping)
    fieldPermissions: Record<string, PermissionsResponse>  // Keyed by scope ('': main, 'NSCUI_PRME': create order, etc.)
    requiredFields: string[]  // Fields marked as required from API response
    isFieldPermissionsLoaded: boolean
    userRoles: string[]
    subAppMappings: Record<string, string>  // e.g., { NSCUI_PRIMEBOOKING: "NSCUI_PRME", NSCUI_SERVICING: "NSCUI_SRVC" }
    currentRequestScope: string  // Currently active scope for evaluating permissions
    
    currentFeature: 'createOrder' | 'groupOrder' | 'manageOrder'

    // Payment state (shared between payment page and cart)
    isPaymentDetailsConfirmed: boolean
    isPaymentFormValid: boolean
    isPassengerApiComplete: boolean

    // Seats and Services loading state
    seatAndServicesLoading: boolean

    // Passenger editing state (shared between cart and guest details)
    editingPassengerKey: any
    isPassengerFormDisabled: boolean
    clearFormDataTrigger: any
    savedPassengers: PassengerInput[] | undefined;

    // Flight results state (shared between components)
    flightResults: any
       flightSearchInfo: any[] | null
    flightSearchInfoToken: number
    searchError: any
    sortBy: string
    sortDirection: 'asc' | 'desc'
    filters: any
    cartItemBeingChanged: any
    boundBeingEdited: any
    returnFlightResults: any
    outboundFlightResults: any
    flightSearch: any
    selectedFareCardFromCart: { flightId: string; skuName: string; cabinClass: string; departureTime: string; arrivalTime: string } | null
    boundFlightRowIndices: { [boundIndex: number]: number }
    activeConnectionIndex: number
    flightUpdateIndex: number | null // null means no update, >= 0 means update that connection index

    // UI state (shared between components)
    isSearchFormCollapsed: boolean
    activeTab: string
    searchMode: string
    isRecommendationOpen: boolean
    isSmartpadOpen: boolean

    // Recommendation filters
    recommendationFilters: RecommendationFilters

    // Sidebar items
    sidebarItems: SidebarItem[]

    // Order state
    orderDetails: any
    retrieveOrderDetails: any

    // Order state
    isOrderCompleted: boolean
    orderId: any

    // API error info for header warning icon
    supportLogs: SupportLogs | null
    setSupportLogs: (supportLogs: SupportLogs) => void

    // Actions
    setLocale: (locale: string) => void
    clearFlightSearchFormTrigger: number;
    clearFlightResultTrigger: number;
    clearGuestDetailsFormTrigger: number;
    clearFlightFareColumnsTrigger: number;
    updateFlightSearchParams: (field: keyof FlightSearch, value: any) => void
    updatePassengerFormData: (field: keyof PassengerFormData, value: any) => void
    setSearching: (isSearching: boolean) => void
    setLastSearchPassengers: (passengers: any[]) => void
    setBoundsOrderConfig: (config: any[]) => void
    setFlightResultsWithPassengers: (results: any, passengers: any[]) => void
    setCartItems: (items: any[]) => void
    addToCart: (item: any) => void
    removeFromCart: (index: number) => void
    changeCartItem: (index: number) => void
    clearCart: () => void
    addPassengerDetailsToCart: (passengerDetails: any) => void
    // New bounds management actions
    setBounds: (bounds: any[]) => void
    addBound: (bound: any) => void
    removeBound: (index: number) => void
    changeBound: (index: number) => void
    clearBounds: () => void
    // New passengers management actions
    setPassengers: (passengers: any[]) => void
    addPassengers: (passengers: any) => void
    setSavedPassengers: (passengers: PassengerInput[]) => void
    clearPassengers: () => void
    setBoundSeats: (boundIndex: number, seats: Record<string, string>) => void
    clearAllSeats: () => void
    getBoundSeats: (boundIndex: number) => Record<string, string>
    getConnections: () => any[]
    addConnection: (connection: any) => void
    updateConnection: (index: number, connection: any) => void
    clearConnections: () => void
    setBoundServices: (services: BoundServices) => void
    addToBoundServices: (boundIndex: number, services: any) => void
    getBoundServices: () => BoundServices
    setCartOpen: (isOpen: boolean) => void
    setBookingStep: (step: string) => void
    setCollapsibleSections: (sections: any) => void
    setCartSummaryFilterType: (type: string | null) => void
    setIsRoundTripSearch: (isRoundTrip: boolean) => void
    setCurrentTripPhase: (phase: string) => void
    setCheckoutData: (data: any) => void
    setIsSecureFlight: (isSecure: boolean) => void
    setCheckoutInitiate: (data: any) => void
    setInitiateResIds: (data: InitiateResIds | null) => void
    setPaymentDetailsConfirmed: (confirmed: boolean) => void
    setPaymentFormValid: (isValid: boolean) => void
    setPassengerApiComplete: (completed: boolean) => void
    setSeatAndServicesLoading: (loading: boolean) => void
    setEditingPassengerKey: (key: any) => void
    setPassengerFormDisabled: (disabled: boolean) => void
    setClearFormDataTrigger: (trigger: any) => void
    setOrderCompleted: (completed: boolean) => void
    setOrderId: (id: any) => void
    addToRoundTripCart: (item: any, tripPhase: string, isRoundTrip: boolean) => void
    replaceCartItem: (item: any) => void
    replaceRoundTripCartItem: (item: any, tripPhase: string, isRoundTrip: boolean) => void
    selectGoingFlight: (flightId: any) => void
    toggleSection: (sectionId: string) => void
    confirmOrder: (checkoutId: string) => Promise<any>
    setFlightResults: (results: any) => void
    setSearchError: (error: any) => void
    setSortBy: (sortBy: string) => void
    setSortDirection: (direction: 'asc' | 'desc') => void
    toggleSort: (sortBy: string) => void
    setFilters: (filters: any) => void
    setCartItemBeingChanged: (item: any) => void
    setBoundBeingEdited: (bound: any) => void
    cancelCartItemChange: () => void
    setReturnFlightResults: (results: any) => void
    setOutboundFlightResults: (results: any) => void
    
    // Feature mapping actions
    setFeatureMapping: (featureMapping: FeatureMapping | null) => void
    setFeatureMappingLoaded: (loaded: boolean) => void
    loadFeatureMapping: (role: string) => Promise<void>
    
    // Field permissions actions (multi-scope)
    setFieldPermissions: (scope: string, permissions: PermissionsResponse) => void
    setFieldPermissionsLoaded: (loaded: boolean) => void
    setUserRoles: (roles: string[]) => void
    setSubAppMappings: (mappings: Record<string, string>) => void
    setCurrentRequestScope: (scope: string) => void
    loadMainPermissions: (userRoles: string[]) => Promise<void>
    loadSubAppPermissions: (requestScope: string) => Promise<void>
    
    setCurrentFeature: (feature: 'createOrder' | 'groupOrder'| 'manageOrder') => void
    setFlightSearch: (search: any) => void
    setSearchFormCollapsed: (collapsed: boolean) => void
    setActiveTab: (tab: string) => void
    setSearchMode: (mode: string) => void
    setRecommendationOpen: (isOpen: boolean) => void
    setSmartpadOpen: (isOpen: boolean) => void
    resetFiltersToDefault: () => void
    startNewSearch: () => void
    startModifySearch: () => void
    setOrderDetails: (details: any) => void
    setRetrieveOrderDetails: (details: any) => void
    setSelectedFareCardFromCart: (selection: { flightId: string; skuName: string; cabinClass: string; departureTime: string; arrivalTime: string } | null) => void
    setBoundFlightRowIndex: (boundIndex: number, flightRowIndex: number) => void
    setActiveConnectionIndex: (index: number) => void
    setFlightUpdateIndex: (index: number | null) => void
    triggerClearFlightResult: () => void

    // Search panel data management
    setSearchPanelData: (data: any) => void
    getSearchPanelData: () => any

    setFareFamiliesData: (data: FareFamiliesResponse | null) => void
    getFareFamiliesData: () => FareFamiliesResponse | null
    loadFareFamilies: () => Promise <void>
}
export const useGlobalStore = create<GlobalStore>()(
    immer((set) => ({

        searchedPassengers: {},
        setSearchedPassengers: (passengers: SearchedPassengers) => {
            set((state) => {
                state.searchedPassengers = passengers;
            });
        },

        // Locale
        locale: 'en-US',
        
        // saved passenger after the success passenger API call
        savedPassengers: [] as PassengerInput[],
        setSavedPassengers: (passengers: PassengerInput[]) => {
            set((state) => {
                state.savedPassengers = passengers;
            });
        },

        // Flight search related
        flightSearchParams: {
            tripType: "OW",
            origin: '',
            destination: '',
            secondBoundOrigin: undefined,
            secondBoundDestination: undefined,
            departureDateTime: '',
            returnDateTime: '',
            fareTypes: [],
            passengers: [],
            promoCode: ''
        },
        passengerFormData: {
            loyaltyProgram: '',
            memberId: '',
            title: '',
            firstName: '',
            lastName: '',
            gender: '',
            dateOfBirth: '',
            contacts: [],
            addresses: [],
            isPrimary: false,
            associatedAdult: undefined
        },
        isSearching: false,
        lastSearchPassengers: [],
        boundsOrderConfig: [],

        // Search panel data (cached)
        searchPanelData: null,
        isSearchPanelLoaded: false,


        fareFamiliesData: null,
        isFareFamiliesLoaded: false,
        // Cart related
        cartItems: [], // Legacy - will be deprecated
        bounds: [],
        passengers: [],
        isCartOpen: false,
        connections: [],

        // Seat selections
        boundSeats: {},
        
        // Service selections per bound
        boundServices: [],
        
        // Booking flow
        bookingStep: "flights",
        cartSummaryFilterType: null,
        collapsibleSections: {
            flights: false,
            guestDetails: false, // Should be false initially (closed)
            seat: false,
            services: false,
            payeeDetails: false,
            payment: false,
            orderConfirmation: false,
        },

        // Round trip state
        isRoundTripSearch: false,
        currentTripPhase: "outbound",

        // Checkout data
        checkoutData: null,
        checkoutInitiate: null,
        initiateResIds: null,
        isSecureFlight: false,

        // Payment state
        isPaymentDetailsConfirmed: false,
        isPaymentFormValid: false,
        isPassengerApiComplete: false,

        // Seats and Services loading state
        seatAndServicesLoading: false,

        // Passenger editing state
        editingPassengerKey: null,
        isPassengerFormDisabled: false,
        clearFormDataTrigger: null,
        clearFlightSearchFormTrigger: 0,
        clearGuestDetailsFormTrigger: 0,
        clearFlightResultTrigger: 0,
        clearFlightFareColumnsTrigger: 0,

        // Flight results state
        flightResults: null,
        flightSearchInfo: null,
        flightSearchInfoToken: 0,
        searchError: null,
        sortBy: "bestmatch",
        sortDirection: 'asc' as const,
        filters: {
            cabinClass: ["Eco"],
            busClass: "",
            stops: "",
            price: "",
            timeWindow: "",
            duration: "",
            cabin: "",
        },
        cartItemBeingChanged: null,
        boundBeingEdited: null,
        returnFlightResults: null,
        outboundFlightResults: null,
        selectedFareCardFromCart: null,
        boundFlightRowIndices: {},
        activeConnectionIndex: 0,
        flightUpdateIndex: null, // null means no update, >= 0 means update that connection index
        flightSearch: {
            from: "",
            to: "",
            departureDate: "",
            returnDate: "",
            classTypes: ["Economy"],
            promoCode: "",
            guestType: "Adult",
            count: 1,
            loyaltyProgram: "",
            memberId: "",
            discountCode: "",
            isMulticity: false,
            isRoundTrip: false,
        },

        // UI state
        isSearchFormCollapsed: false,
        activeTab: "Flight",
        searchMode: "new",
        isRecommendationOpen: false,
        isSmartpadOpen: false,

        // Recommendation filters
        recommendationFilters: {
            customer: ["Flexible fare", "Family Seating", "Vegetarian meal"],
            airline: ["Wi-Fi on board", "Fast baggage service", "Low cancellation rate"],
        },

        // Sidebar items
        sidebarItems: [
            { id: "create-order", label: "Create Order", shortcut: "F1", icon: "📝" },
            { id: "group-order", label: "Group Order", shortcut: "F2", icon: "👥" },
            { id: "manage-order", label: "Manage Order", shortcut: "F3", icon: "📋" },
            { id: "tools", label: "Tools", shortcut: "F4", icon: "🔧" },
            { id: "flight-status", label: "Flight Status", shortcut: "F5", icon: "✈️" },
            { id: "ai-mode", label: "AI Mode", shortcut: "F6", icon: "🤖" },
        ],

        // Order state
        orderDetails: null,
        retrieveOrderDetails: null,
        isOrderCompleted: false,
        orderId: null,

        // API error info for header warning icon
        supportLogs: null,
        setSupportLogs: (logs) => {
            set((state) => {
                if (state.supportLogs?.traceId === logs.traceId) {
                    // Deduplicate by ama-request-id before appending
                    const existingIds = new Set(
                        state.supportLogs.errors
                            .map((e) => e.requestId)
                            .filter(Boolean)
                    )
                    const newEntries = logs.errors.filter(
                        (e) => !e.requestId || !existingIds.has(e.requestId)
                    )
                    if (newEntries.length > 0) {
                        state.supportLogs.errors = [
                            ...state.supportLogs.errors,
                            ...newEntries
                        ]
                    }
                } else {
                    state.supportLogs = logs
                }
            })
        },
        
        // Feature mapping state
        featureMapping: null,
        isFeatureMappingLoaded: false,
        
        // Field permissions state (multi-scope)
        fieldPermissions: {},  // Record<string, PermissionsResponse>
        requiredFields: [],  // Array of field paths marked as required
        isFieldPermissionsLoaded: false,
        userRoles: [],
        subAppMappings: {},  // e.g., { NSCUI_PRIMEBOOKING: "NSCUI_PRME" }
        currentRequestScope: '',  // Empty string = main app scope
        
        currentFeature: 'createOrder',

        // Actions
        setLocale: (locale) => {
            set((state) => {
                state.locale = locale
            })
        },
        updateFlightSearchParams: (field, value) => {
            set((state) => {
                (state.flightSearchParams as any)[field] = value
                // Clear fare card highlighting when search parameters change
                state.selectedFareCardFromCart = null
            })
        },
        updatePassengerFormData: (field, value) => {
            set((state) => {
                (state.passengerFormData as any)[field] = value
            })
        },
        setSearching: (isSearching) => {
            set((state) => {
                state.isSearching = isSearching
                // Clear fare card highlighting when starting a new search
                if (isSearching) {
                    state.selectedFareCardFromCart = null
                }
            })
        },
        setLastSearchPassengers: (passengers) => {
            set((state) => {
                state.lastSearchPassengers = passengers
            })
        },
        setBoundsOrderConfig: (config) => {
            set((state) => {
                state.boundsOrderConfig = config
            })
        },
        setFlightResultsWithPassengers: (results, passengers) => {
            set((state) => {
                state.flightResults = results
                state.lastSearchPassengers = passengers
                // Clear any previous search errors
                state.searchError = null
                // Clear fare card highlighting on new search results
                state.selectedFareCardFromCart = null
            })
        },
        setCartItems: (items) => {
            set((state) => {
                state.cartItems = items
            })
        },
        addToCart: (item) => {
            set((state) => {
                // Apply the same validation logic
                if (state.isRoundTripSearch) {
                    // For round trips, restrict to maximum 2 bounds
                    if (state.bounds.length < 2) {
                        state.cartItems.push(item)
                        state.bounds.push(item)
                    }
                } else {
                    // For one-way trips, restrict to maximum 1 bound
                    if (state.bounds.length === 0) {
                        state.cartItems.push(item)
                        state.bounds.push(item)
                    } else {
                        // Replace the existing item for one-way
                        state.cartItems[0] = item
                        state.bounds[0] = item
                    }
                }
            })
        },
        removeFromCart: (index) => {
            set((state) => {
                state.cartItems.splice(index, 1)
                // Also remove from bounds array
                state.bounds.splice(index, 1)

                // Clear editing state after deletion
                state.cartItemBeingChanged = null
                state.boundBeingEdited = null

                // For one-way trip, navigate to flight results after deletion
                if (!state.isRoundTripSearch) {
                    state.bookingStep = "flights"
                    state.isSearchFormCollapsed = true
                    state.collapsibleSections.flights = true
                    state.collapsibleSections.guestDetails = false

                    // Show available flight results
                    if (state.outboundFlightResults) {
                        state.flightResults = state.outboundFlightResults
                    }
                    state.currentTripPhase = "outbound"
                }

                // Reset filters to default when removing from cart
                state.filters = {
                    cabinClass: ["Eco"],
                    busClass: "",
                    stops: "",
                    price: "",
                    timeWindow: "",
                    duration: "",
                    cabin: "",
                }
                state.sortBy = "bestmatch"
                state.sortDirection = "asc"
            })
        },
        changeCartItem: (index) => {
            // Clear all service states using utility function
            const { clearForModifySearch } = require('@/modules/prime-booking/components/services/utils/ServicesClearing');
            clearForModifySearch();

            set((state) => {
                state.cartItemBeingChanged = index
                state.boundBeingEdited = index
                state.bookingStep = "flights"
                state.isSearchFormCollapsed = true
                state.collapsibleSections.flights = true

                // Reset filters to default when changing cart item
                state.filters = {
                    cabinClass: ["Eco"],
                    busClass: "",
                    stops: "",
                    price: "",
                    timeWindow: "",
                    duration: "",
                    cabin: "",
                }
                state.sortBy = "bestmatch"
                state.sortDirection = "asc"

                // For round trip, set the correct trip phase and flight results
                if (state.isRoundTripSearch) {
                    if (index === 0) {
                        // Editing bound 1 (outbound)
                        state.currentTripPhase = "outbound"
                        // Show outbound flight results
                        if (state.outboundFlightResults) {
                            state.flightResults = state.outboundFlightResults
                        }
                    } else if (index === 1) {
                        // Editing bound 2 (return)
                        state.currentTripPhase = "return"
                        // Show return flight results
                        if (state.returnFlightResults) {
                            state.flightResults = state.returnFlightResults
                        }
                    }
                } else {
                    // For one-way trip, show available flight results
                    if (state.outboundFlightResults) {
                        state.flightResults = state.outboundFlightResults
                    }
                    state.currentTripPhase = "outbound"
                }
            })
        },
        clearCart: () => {
            set((state) => {
                // Clear all service selections (WiFi, Meals, Other Services) when creating new order
                const { useSeatServiceStore } = require('@/modules/prime-booking/components/services/store/seat-service-store');
                useSeatServiceStore.getState().clearAllServiceSelections();

                const {useSeatMapStore}=require('@/modules/prime-booking/components/services/store/seatmapsStore')
                useSeatMapStore.getState().resetStoreForNewSearch();
                state.cartItems = []
                // Also clear bounds and passengers
                state.bounds = []
                state.passengers = []
                state.editingPassengerKey = null;
                // Reset passenger API completion state
                state.isPassengerApiComplete = false;
                // Reset filters to default when clearing cart
                state.filters = {
                    cabinClass: ["Eco"],
                    busClass: "",
                    stops: "",
                    price: "",
                    timeWindow: "",
                    duration: "",
                    cabin: "",
                }
                state.sortBy = "bestmatch"
                state.sortDirection = "asc"
                state.cartItemBeingChanged = null;
                state.boundBeingEdited = null;
                state.isPassengerFormDisabled = false;
                // state.bookingStep = "flights";
                state.collapsibleSections.flights = true;
                state.collapsibleSections.guestDetails = false;
                state.collapsibleSections.seat = false;
                state.collapsibleSections.services = false;
                state.collapsibleSections.payment = false;
                // Clear passenger form data when clearing cart
                state.clearFormDataTrigger = Date.now();
            })
        },
        addPassengerDetailsToCart: (passengerDetails) => {
            set((state) => {
                // Find the first cart item and add passenger details to it
                // if (state.cartItems.length > 0) {
                //     state.cartItems[0].passengerDetails = passengerDetails
                //     console.log('Added passenger details to cart:', passengerDetails)
                // }
                // // Also add to new passengers array - use the raw form data for PassengerDetails component
                // if (passengerDetails.rawFormData) {
                //     state.passengers = [passengerDetails.rawFormData]
                // } else {
                //     // Fallback to the complete object if no rawFormData
                //     state.passengers = [passengerDetails]
                // }
                state.cartItems[0].passengerDetails = passengerDetails
                state.passengers = [passengerDetails]
            })
        },
        // New bounds management actions
        setBounds: (bounds) => {
            set((state) => {
                state.bounds = bounds
                // Keep cartItems in sync for backward compatibility
                state.cartItems = bounds.map(bound => ({
                    ...bound,
                    passengerDetails: state.passengers[0] || {}
                }))
            })
        },
        addBound: (bound) => {
            set((state) => {
                // Apply the same validation logic as addToRoundTripCart
                if (state.isRoundTripSearch) {
                    // For round trips, restrict to maximum 2 bounds
                    if (state.bounds.length < 2) {
                        state.bounds.push(bound)
                        // Keep cartItems in sync for backward compatibility
                        state.cartItems.push({
                            ...bound,
                            passengerDetails: state.passengers[0] || {}
                        })
                    }
                } else {
                    // For one-way trips, restrict to maximum 1 bound
                    if (state.bounds.length === 0) {
                        state.bounds.push(bound)
                        // Keep cartItems in sync for backward compatibility
                        state.cartItems.push({
                            ...bound,
                            passengerDetails: state.passengers[0] || {}
                        })
                    } else {
                        // Replace the existing bound for one-way
                        state.bounds[0] = bound
                        state.cartItems[0] = {
                            ...bound,
                            passengerDetails: state.passengers[0] || {}
                        }
                    }
                }
            })
        },
        removeBound: (index) => {
            set((state) => {
                if (state.isRoundTripSearch) {
                    if (index === 0) {
                        state.bounds = []
                        state.cartItems = []
                        state.currentTripPhase = "outbound"
                        // Show outbound flight results if available
                        if (state.outboundFlightResults) {
                            state.flightResults = state.outboundFlightResults
                        }
                        // Clear return flight results
                        state.returnFlightResults = null
                        // Navigate to flights page
                        state.bookingStep = "flights"
                        state.isSearchFormCollapsed = true
                        state.collapsibleSections.flights = true
                        state.collapsibleSections.guestDetails = false
                    } else if (index === 1) {
                        state.bounds = [state.bounds[0]] // Keep only bound 1
                        state.cartItems = [state.cartItems[0]] // Keep only first cart item
                        state.currentTripPhase = "return"
                        // Show return flight results if available
                        if (state.returnFlightResults) {
                            state.flightResults = state.returnFlightResults
                        }
                        // Navigate to flights page
                        state.bookingStep = "flights"
                        state.isSearchFormCollapsed = true
                        state.collapsibleSections.flights = true
                        state.collapsibleSections.guestDetails = false
                    }
                } else {
                    state.bounds.splice(index, 1)
                    state.cartItems.splice(index, 1)

                    // Clear editing state after deletion
                    state.cartItemBeingChanged = null
                    state.boundBeingEdited = null

                    // Always navigate to flights page after deleting one-way flight
                    state.bookingStep = "flights"
                    state.isSearchFormCollapsed = true
                    state.collapsibleSections.flights = true
                    state.collapsibleSections.guestDetails = false
                    state.currentTripPhase = "outbound"

                    // Show flight results if available
                    if (state.outboundFlightResults) {
                        state.flightResults = state.outboundFlightResults
                    }
                }

                // Reset filters to default when removing bound
                state.filters = {
                    cabinClass: ["Eco"],
                    busClass: "",
                    stops: "",
                    price: "",
                    timeWindow: "",
                    duration: "",
                    cabin: "",
                }
                state.sortBy = "bestmatch"
                state.sortDirection = "asc"
            })
        },
        changeBound: (index) => {
            set((state) => {
                // Clear seatmap store data when modifying search
                const { useSeatMapStore } = require('@/modules/prime-booking/components/services/store/seatmapsStore');
                useSeatMapStore.getState().resetStoreForNewSearch();
                
                state.cartItemBeingChanged = index
                state.boundBeingEdited = index
                state.bookingStep = "flights"
                state.isSearchFormCollapsed = true
                state.collapsibleSections.flights = true

                // Set selected fare card from cart for highlighting
                const boundToEdit = state.bounds[index]
                if (boundToEdit && boundToEdit.flight && boundToEdit.sku) {
                    const flightId = boundToEdit.flight.segments?.[0]?.flightId
                    const skuName = boundToEdit.sku.SKUName
                    const cabinClass = boundToEdit.sku.cabinClass

                    // Get departure and arrival times from first and last segments
                    const firstSegment = boundToEdit.flight.segments?.[0]
                    const lastSegment = boundToEdit.flight.segments?.[boundToEdit.flight.segments.length - 1]
                    const firstFlight = boundToEdit.flights?.[firstSegment?.flightId]
                    const lastFlight = boundToEdit.flights?.[lastSegment?.flightId]

                    const departureTime = firstFlight?.departure?.dateTime
                    const arrivalTime = lastFlight?.arrival?.dateTime

                    if (flightId && skuName && cabinClass && departureTime && arrivalTime) {
                        state.selectedFareCardFromCart = { flightId, skuName, cabinClass, departureTime, arrivalTime }
                    }
                }

                // Reset filters to default when changing bound
                state.filters = {
                    cabinClass: ["Eco"],
                    busClass: "",
                    stops: "",
                    price: "",
                    timeWindow: "",
                    duration: "",
                    cabin: "",
                }
                state.sortBy = "bestmatch"
                state.sortDirection = "asc"

                // For round trip, set the correct trip phase and flight results based on index
                if (state.isRoundTripSearch) {
                    if (index === 0) {
                        state.currentTripPhase = "outbound"
                        if (state.outboundFlightResults) {
                            state.flightResults = state.outboundFlightResults
                        }
                    } else if (index === 1) {
                        state.currentTripPhase = "return"
                        if (state.returnFlightResults) {
                            state.flightResults = state.returnFlightResults
                        }
                    }
                }
            })
        },
        clearBounds: () => {
            set((state) => {
                state.bounds = []
                // Keep cartItems in sync for backward compatibility
                state.cartItems = []
            })
        },
        // New passengers management actions
        setPassengers: (passengers) => {
            set((state) => {
                state.passengers = passengers
                // Keep cartItems in sync for backward compatibility
                state.cartItems = state.bounds.map(bound => ({
                    ...bound,
                    passengerDetails: passengers[0] || {}
                }))
            })
        },
        addPassengers: (passengers) => {
            set((state) => {
                state.passengers = [passengers]
                // Keep cartItems in sync for backward compatibility
                state.cartItems = state.bounds.map(bound => ({
                    ...bound,
                    passengerDetails: passengers
                }))
            })
        },
        clearPassengers: () => {
            set((state) => {
                state.passengers = []
                // Keep cartItems in sync for backward compatibility
                state.cartItems = state.bounds.map(bound => ({
                    ...bound,
                    passengerDetails: {}
                }))
            })
        },

        // Seat management actions
        setBoundSeats: (boundIndex, seats) => {
            set((state) => {
                state.boundSeats[boundIndex] = seats
            })
        },
        clearAllSeats: () => {
            set((state) => {
                state.boundSeats = {}
            })
        },
        getBoundSeats: (boundIndex) => {
            return useGlobalStore.getState().boundSeats[boundIndex] || {}
        },
        
        getConnections: () => {
            return useGlobalStore.getState().connections || []
        },
        
        addConnection: (connection) => {
            set((state) => {
                const existingIndex = state.connections.findIndex(
                    (c: any) => c.origin === connection.origin && c.destination === connection.destination
                )
                if (existingIndex >= 0) {
                    state.connections[existingIndex] = connection
                } else {
                    state.connections.push(connection)
                }
            })
        },
        
        updateConnection: (index, connection) => {
            set((state) => {
                if (index >= 0 && index < state.connections.length) {
                    state.connections[index] = connection
                }
            })
        },
        
        clearConnections: () => {
            set((state) => {
                state.connections = []
            })
        },
        
        setBoundServices: (services) => {
            set((state) => {
                state.boundServices = services
            })
        },
        addToBoundServices: (boundIndex, services) => {
            set((state) => {
                const existingBoundIndex = state.boundServices.findIndex(bound => bound.boundIndex === boundIndex)
                if (existingBoundIndex >= 0) {
                    state.boundServices[existingBoundIndex] = { boundIndex, services }
                } else {
                    state.boundServices.push({ boundIndex, services })
                }
            })
        },
        getBoundServices: () => {
            return useGlobalStore.getState().boundServices || []
        },
        
        setCartOpen: (isOpen) => {
            set((state) => {
                state.isCartOpen = isOpen
            })
        },
        setBookingStep: (step) => {
            set((state) => {
                state.bookingStep = step
                // Clear savedPassengers when navigating to flight search section
                if (step === 'flights') {
                    state.savedPassengers = []
                }
                // Don't clear selectedFareCardFromCart here to preserve highlighting when navigating from cart to flights
            })
        },
        setCollapsibleSections: (sections) => {
            set((state) => {
                state.collapsibleSections = sections
            })
        },
        setCartSummaryFilterType: (type) => {
            set((state) => {
                state.cartSummaryFilterType = type
            })
        },
        setIsRoundTripSearch: (isRoundTrip) => {
            set((state) => {
                state.isRoundTripSearch = isRoundTrip
            })
        },
        setCurrentTripPhase: (phase) => {
            set((state) => {
                state.currentTripPhase = phase
            })
        },
        setCheckoutData: (data) => {
            set((state) => {
                state.checkoutData = data
            })
        },

        setCheckoutInitiate: (data: any) => {
            set((state) => {
                state.checkoutInitiate = data;
                if (data?.response) {
                    state.checkoutData = data.response;
                } else if (data?.data?.InitateCheckout?.response) {
                    state.checkoutData = data.data.InitateCheckout.response;
                } else if (data?.checkoutId) {
                    state.checkoutData = data;
                } else {
                    state.checkoutData = data;
                }
                if (data) {
                    state.initiateResIds = extractInitiateResIds(state.checkoutInitiate);
                } else {
                    state.initiateResIds = null;
                }
            })
        },
        setInitiateResIds: (data: InitiateResIds | null) => {
            set((state) => {
                state.initiateResIds = data;
            })
        },

        setIsSecureFlight:(isSecure: boolean) =>{
            set((state) => {
                state.isSecureFlight = isSecure
            })
        },

        setPaymentDetailsConfirmed: (confirmed) => {
            set((state) => {
                state.isPaymentDetailsConfirmed = confirmed
            })
        },
        setPaymentFormValid: (isValid) => {
            set((state) => {
                state.isPaymentFormValid = isValid
            })
        },
        setPassengerApiComplete: (completed) => {
            set((state) => {
                state.isPassengerApiComplete = completed
            })
        },
        setSeatAndServicesLoading: (loading) => {
            set((state) => {
                state.seatAndServicesLoading = loading
            })
        },
        setEditingPassengerKey: (key) => {
            set((state) => {
                state.editingPassengerKey = key
            })
        },
        setPassengerFormDisabled: (disabled) => {
            set((state) => {
                state.isPassengerFormDisabled = disabled
            })
        },
        setClearFormDataTrigger: (trigger) => {
            set((state) => {
                state.clearFormDataTrigger = trigger
            })
        },
        setOrderCompleted: (completed) => {
            set((state) => {
                state.isOrderCompleted = completed
            })
        },
        setOrderId: (id) => {
            set((state) => {
                state.orderId = id
            })
        },
        addToRoundTripCart: (item, tripPhase, isRoundTrip) => {
            set((state) => {
                
                // Extract fare family name and services from SKU
                if (item.sku) {
                    item.fareFamilyName = item.sku.SKUName || ''
                    // Get services from SKU using service-utils
                    if (item.dataList?.services) {
                        const { getTranslatedServicesForSKU } = require('@/modules/prime-booking/components/flight-result/utils/service-utils')
                        item.fareServices = getTranslatedServicesForSKU(item.sku, item.dataList.services)
                    }
                }
                
                if (isRoundTrip) {
                    // For round trips, restrict to maximum 2 bounds (1 outbound + 1 inbound)
                    if (tripPhase === 'outbound') {
                        // Add/replace outbound flight at position 0
                        item.tripPhase = 'outbound'
                        item.direction = 'outbound'
                        state.cartItems[0] = item
                        state.bounds[0] = item

                        // Initialize arrays if they don't exist
                        if (!state.cartItems) state.cartItems = []
                        if (!state.bounds) state.bounds = []

                        // Ensure we don't exceed 2 bounds for round trip
                        if (state.bounds.length > 2) {
                            state.bounds = state.bounds.slice(0, 2)
                            state.cartItems = state.cartItems.slice(0, 2)
                        }
                    } else if (tripPhase === 'return') {
                        // Add/replace return flight at position 1
                        item.tripPhase = 'return'
                        item.direction = 'inbound'
                        state.cartItems[1] = item
                        state.bounds[1] = item

                        // Initialize arrays if they don't exist
                        if (!state.cartItems) state.cartItems = []
                        if (!state.bounds) state.bounds = []

                        // Ensure we don't exceed 2 bounds for round trip
                        if (state.bounds.length > 2) {
                            state.bounds = state.bounds.slice(0, 2)
                            state.cartItems = state.cartItems.slice(0, 2)
                        }
                    }
                } else {
                    // For one-way trips, restrict to maximum 1 bound
                    item.tripPhase = 'outbound'
                    item.direction = 'outbound'

                    // Clear existing bounds and add only this one
                    state.cartItems = [item]
                    state.bounds = [item]
                }

            })
        },
        replaceCartItem: (item) => {
            set((state) => {
                if (state.cartItems.length > 0) {
                    state.cartItems[0] = item
                    state.bounds[0] = item
                }
            })
        },
        replaceRoundTripCartItem: (item, tripPhase, isRoundTrip) => {
            set((state) => {
                // Extract fare family name and services from SKU
                if (item.sku) {
                    item.fareFamilyName = item.sku.SKUName || ''
                    // Get services from SKU using service-utils
                    if (item.dataList?.services) {
                        const { getTranslatedServicesForSKU } = require('@/modules/prime-booking/components/flight-result/utils/service-utils')
                        item.fareServices = getTranslatedServicesForSKU(item.sku, item.dataList.services)
                    }
                }
                
                if (isRoundTrip) {
                    if (tripPhase === 'outbound') {
                        state.cartItems[0] = item
                        state.bounds[0] = item
                    } else {
                        state.cartItems[1] = item
                        state.bounds[1] = item
                    }
                } else {
                    state.cartItems[0] = item
                    state.bounds[0] = item
                }
            })
        },
        selectGoingFlight: (flightId) => {
            set((state) => {
                // This would typically trigger return flight search
                state.currentTripPhase = "return"
            })
        },
        toggleSection: (sectionId) => {
            set((state) => {
                if (state.collapsibleSections) {
                    const isOpening = !state.collapsibleSections[sectionId]
                    state.collapsibleSections[sectionId] = isOpening

                    // When opening flights section with existing bounds, enable editing mode
                    if (sectionId === "flights" && isOpening && state.bounds.length > 0) {
                        // Determine which bound to edit based on current trip phase
                        let boundToEdit = 0 // Default to outbound
                        if (state.isRoundTripSearch && state.currentTripPhase === "return" && state.bounds.length > 1) {
                            boundToEdit = 1 // Edit return bound
                        }

                        // Set up edit state similar to changeBound function
                        state.cartItemBeingChanged = boundToEdit
                        state.boundBeingEdited = boundToEdit

                        // Set selected fare card from the bound being edited
                        const boundData = state.bounds[boundToEdit]
                        if (boundData && boundData.flight && boundData.sku) {
                            const flightId = boundData.flight.segments?.[0]?.flightId
                            const skuName = boundData.sku.SKUName
                            const cabinClass = boundData.sku.cabinClass

                            // Get departure and arrival times
                            const firstSegment = boundData.flight.segments?.[0]
                            const lastSegment = boundData.flight.segments?.[boundData.flight.segments.length - 1]
                            const firstFlight = boundData.flights?.[firstSegment?.flightId]
                            const lastFlight = boundData.flights?.[lastSegment?.flightId]
                            const departureTime = firstFlight?.departure?.dateTime
                            const arrivalTime = lastFlight?.arrival?.dateTime

                            if (flightId && skuName && cabinClass && departureTime && arrivalTime) {
                                state.selectedFareCardFromCart = { flightId, skuName, cabinClass, departureTime, arrivalTime }
                            }
                        }
                    }

                    // When closing flights section, clear edit state
                    if (sectionId === "flights" && !isOpening) {
                        state.cartItemBeingChanged = null
                        state.boundBeingEdited = null
                    }
                }
            })
        },
        confirmOrder: async (checkoutId) => {
            // This is a placeholder - implement actual order confirmation logic
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({ success: true, orderId: 'ORDER_' + Date.now() })
                }, 1000)
            })
        },
        setFlightResults: (results) => {
            set((state) => {
                state.flightResults = results
                 state.flightSearchInfo = results?.info || null
                state.flightSearchInfoToken += 1
                // NOTE: Do NOT clear selectedFareCardFromCart here — callers manage it explicitly
            })
        },
        setSearchError: (error) => {
            set((state) => {
                state.searchError = error
            })
        },
        setSortBy: (sortBy) => {
            set((state) => {
                state.sortBy = sortBy
            })
        },
        setSortDirection: (direction) => {
            set((state) => {
                state.sortDirection = direction
            })
        },
        toggleSort: (sortBy) => {
            set((state) => {
                if (state.sortBy === sortBy) {
                    // Same sort field - toggle direction
                    state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc'
                } else {
                    // Different sort field - set to new field with ascending order
                    state.sortBy = sortBy
                    state.sortDirection = 'asc'
                }
            })
        },
        setFilters: (filters) => {
            set((state) => {
                state.filters = filters
            })
        },
        setCartItemBeingChanged: (item) => {
            set((state) => {
                state.cartItemBeingChanged = item
            })
        },
        setBoundBeingEdited: (bound) => {
            set((state) => {
                state.boundBeingEdited = bound
            })
        },
        cancelCartItemChange: () => {
            set((state) => {
                state.cartItemBeingChanged = null
                state.boundBeingEdited = null
                state.selectedFareCardFromCart = null
            })
        },
        setReturnFlightResults: (results) => {
            set((state) => {
                state.returnFlightResults = results
                 state.flightSearchInfo = results?.info || null
                state.flightSearchInfoToken += 1
            })
        },
        setOutboundFlightResults: (results) => {
            set((state) => {
                state.outboundFlightResults = results
            })
        },
        setFlightSearch: (search) => {
            set((state) => {
                state.flightSearch = search
                // Clear fare card highlighting when flight search changes
                state.selectedFareCardFromCart = null
            })
        },

        // UI state actions
        setSearchFormCollapsed: (collapsed) => {
            set((state) => {
                state.isSearchFormCollapsed = collapsed
            })
        },
        setActiveTab: (tab) => {
            set((state) => {
                state.activeTab = tab
            })
        },
        setSearchMode: (mode) => {
            set((state) => {
                state.searchMode = mode

                // Clear stored flight results when switching to modify mode
                if (mode === 'modify') {
                    state.outboundFlightResults = null
                    state.returnFlightResults = null
                    state.flightResults = null
                }
            })
        },
        setRecommendationOpen: (isOpen) => {
            set((state) => {
                state.isRecommendationOpen = isOpen
            })
        },
        setSmartpadOpen: (isOpen) => {
            set((state) => {
                state.isSmartpadOpen = isOpen
            })
        },
        resetFiltersToDefault: () => {
            set((state) => {
                state.filters = {
                    cabinClass: ["Eco"],
                    busClass: "",
                    stops: "",
                    price: "",
                    timeWindow: "",
                    duration: "",
                    cabin: "",
                }
                // Also reset sort to default
                state.sortBy = "bestmatch"
                state.sortDirection = "asc"
            })
        },
        startNewSearch: () => {
            // Clear all service states using utility function
            const { clearForNewSearch } = require('@/modules/prime-booking/components/services/utils/ServicesClearing');
            clearForNewSearch();

            set((state) => {
                // Reset search mode and UI state
                state.searchMode = "new";
                state.isSearchFormCollapsed = false;
                state.activeTab = "Flight";

                // Clear flight results and search state
                state.flightResults = null;
                state.returnFlightResults = null;
                state.outboundFlightResults = null;
                state.searchError = null;
                state.isSearching = false;
                state.lastSearchPassengers = [];
                
                // Clear savedPassengers when starting new search (Create Order flow)
                state.savedPassengers = [];
                // Trigger form clearing
                state.clearFlightSearchFormTrigger = (state.clearFlightSearchFormTrigger || 0) + 1;
                state.clearGuestDetailsFormTrigger = (state.clearGuestDetailsFormTrigger || 0) + 1;
                state.clearFlightResultTrigger = (state.clearFlightResultTrigger || 0) + 1;
                state.clearFlightFareColumnsTrigger = (state.clearFlightFareColumnsTrigger || 0) + 1;
                
                // Reset passenger-related state
                state.isPassengerFormDisabled = false;
                state.isPassengerApiComplete = false;
                state.bounds = [];
                state.passengers = [];
                state.cartItems = [];
                state.isCartOpen = false;
                state.selectedFareCardFromCart = null;
                state.connections = [];
                state.activeConnectionIndex = 0;

                // Reset collapsible sections
                state.collapsibleSections = {
                    flights: false,
                    guestDetails: false,
                    seat: false,
                    services: false,
                    payment: false,
                    orderConfirmation: false,
                };

                // Reset passenger form data
                state.passengerFormData = {
                    loyaltyProgram: '',
                    memberId: '',
                    title: '',
                    firstName: '',
                    lastName: '',
                    gender: '',
                    dateOfBirth: '',
                    contacts: [],
                    addresses: [],
                    isPrimary: false,
                    associatedAdult: undefined
                };

                // Reset filters to default when starting new search
                state.filters = {
                    cabinClass: ["Eco"],
                    busClass: "",
                    stops: "",
                    price: "",
                    timeWindow: "",
                    duration: "",
                    cabin: "",
                };
                state.sortBy = "bestmatch";
                state.sortDirection = "asc";

                // Reset recommendation filters
                state.recommendationFilters = {
                    customer: ["Flexible fare", "Family Seating", "Vegetarian meal"],
                    airline: ["Wi-Fi on board", "Fast baggage service", "Low cancellation rate"],
                };

                // Reset sidebar items
                state.sidebarItems = [
                    { id: "create-order", label: "Create Order", shortcut: "F1", icon: "📝" },
                    { id: "group-order", label: "Group Order", shortcut: "F2", icon: "👥" },
                    { id: "manage-order", label: "Manage Order", shortcut: "F3", icon: "📋" },
                    { id: "tools", label: "Tools", shortcut: "F4", icon: "🔧" },
                    { id: "flight-status", label: "Flight Status", shortcut: "F5", icon: "✈️" },
                    { id: "ai-mode", label: "AI Mode", shortcut: "F6", icon: "🤖" },
                ];

                // Clear all flight search and results data
                state.flightSearchParams = {
                    tripType: "OW",
                    origin: '',
                    destination: '',
                    secondBoundOrigin: undefined,
                    secondBoundDestination: undefined,
                    departureDateTime: '',
                    returnDateTime: '',
                    fareTypes: [],
                    promoCode: '',
                    passengers: []
                };

                // Reset flight search form data
                state.flightSearch = {
                    from: "",
                    to: "",
                    departureDate: "",
                    returnDate: "",
                    classTypes: [],
                    promoCode: "",
                    guestType: "Adult",
                    count: 1,
                    loyaltyProgram: "",
                    memberId: "",
                    discountCode: "",
                    isMulticity: false,
                    isRoundTrip: false,
                };

                // Reset trip state
                state.isRoundTripSearch = false;
                state.currentTripPhase = "outbound";

                // Clear checkout and payment data
                state.checkoutData = null;
                state.isPaymentDetailsConfirmed = false;

                // Clear passenger editing state
                state.editingPassengerKey = null;
                state.clearFormDataTrigger = Date.now();

                // Clear cart change state
                state.cartItemBeingChanged = null;
                state.boundBeingEdited = null;

                // Clear order data
                state.orderDetails = null;
                state.retrieveOrderDetails = null;
                state.isOrderCompleted = false;
                state.orderId = null;

                state.bookingStep = "flights";

                state.supportLogs = null;
            });
        },
        startModifySearch: () => {
            // Clear all service states using utility function
            const { clearForModifySearch } = require('@/modules/prime-booking/components/services/utils/ServicesClearing');
            clearForModifySearch();

            set((state) => {
                // Set mode to modify instead of new
                state.searchMode = "modify";
                state.isSearchFormCollapsed = false;
                state.activeTab = "Flight";

                // Reset filters to default for modify search
                state.filters = {
                    cabinClass: ["Eco"],
                    busClass: "",
                    stops: "",
                    price: "",
                    timeWindow: "",
                    duration: "",
                    cabin: "",
                };
                state.sortBy = "bestmatch";
                state.sortDirection = "asc";

                // Trigger form clearing for modify search
                state.clearFlightSearchFormTrigger = (state.clearFlightSearchFormTrigger || 0) + 1;
                state.clearGuestDetailsFormTrigger = (state.clearGuestDetailsFormTrigger || 0) + 1;
                state.clearFlightResultTrigger = (state.clearFlightResultTrigger || 0) + 1;

            });
        },
        setOrderDetails: (details) => {
            set((state) => {
                state.orderDetails = details
            })
        },
        setRetrieveOrderDetails: (details) => {
            set((state) => {
                state.retrieveOrderDetails = details
            })
        },

        // Search panel data management
        setSearchPanelData: (data) => {
            set((state) => {
                state.searchPanelData = data
                state.isSearchPanelLoaded = true
            })
        },

        getSearchPanelData: () => {
            const state = (set as any).__state || {}
            return state.searchPanelData
        },


        setFareFamiliesData: (data) => {
            set ((state) => {
                state.fareFamiliesData = data
                state.isFareFamiliesDataLoaded = true
            })
        },

        getFareFamiliesData: () => {
            return useGlobalStore.getState().fareFamiliesData
        },

        loadFareFamilies: async () => {
            const {fetchFareFamilies} = require('../../shared/services/fareFamilies/fareFamilies.service')
            try {
                const data = await fetchFareFamilies()
                set ((state) => {
                    state.fareFamiliesData = data
                    state.isFareFamiliesDataLoaded = true
                })
            } catch (error){
                set((state) => {
                    state.isFareFamiliesDataLoaded = true
                })
            }
        },
        
        setSelectedFareCardFromCart: (selection) => {
            set((state) => {
                state.selectedFareCardFromCart = selection
            })
        },

        setBoundFlightRowIndex: (boundIndex, flightRowIndex) => {
            set((state) => {
                state.boundFlightRowIndices[boundIndex] = flightRowIndex
            })
        },
        
        setActiveConnectionIndex: (index) => {
           set((state) => {
                state.activeConnectionIndex = index;
            });
            },
        
        setFlightUpdateIndex: (index) => {
            set((state) => {
                state.flightUpdateIndex = index
                if (index !== null) {
                    state.bookingStep = 'flights'
                    state.collapsibleSections.flights = true
                    state.isSearchFormCollapsed = true
                }
            })
        },

        triggerClearFlightResult: () => {
            set((state) => {
                state.clearFlightResultTrigger = (state.clearFlightResultTrigger || 0) + 1
            })
        },
        
        // Feature mapping methods
        setFeatureMapping: (featureMapping) => {
            set((state) => {
                state.featureMapping = featureMapping
            })
            if (featureMapping) {
                fieldMiddleWare.setFeatureMappingData(featureMapping)
                componentMiddleWare.setFeatureMappingData(featureMapping)
            }
        },
        
        setFeatureMappingLoaded: (loaded) => {
            set((state) => {
                state.isFeatureMappingLoaded = loaded
            })
        },
        
        loadFeatureMapping: async (role) => {
            try {
                // Use existing FeatureMapping service
                const featureMapping = await getFeatureMappingService(role)

                // Keep the last known-good mapping when backend returns null/error fallback.
                set((state) => {
                    if (featureMapping) {
                        state.featureMapping = featureMapping
                    }
                    state.isFeatureMappingLoaded = true
                })
                
                // Update middleware with new feature mapping
                if (featureMapping) {
                    fieldMiddleWare.setFeatureMappingData(featureMapping)
                    componentMiddleWare.setFeatureMappingData(featureMapping)
                }
            } catch {
                set((state) => {
                    state.isFeatureMappingLoaded = true
                })
            }
        },

        setCurrentFeature: (feature) => {
            // Rotate synchronously so requests fired right after the switch carry the new trace
            if (typeof window !== 'undefined') {
                setTraceIntent(resolveTraceIntent(window.location.pathname, feature))
            }
            set((state) => {
                state.currentFeature = feature
            })
        },
        
        // Field permissions methods (multi-scope)
        setFieldPermissions: (scope, permissions) => {
            set((state) => {
                state.fieldPermissions[scope] = permissions
            })
        },
        
        setFieldPermissionsLoaded: (loaded) => {
            set((state) => {
                state.isFieldPermissionsLoaded = loaded
            })
        },
        
        setUserRoles: (roles) => {
            set((state) => {
                state.userRoles = roles
                fieldMiddleWare.setPermissionRoles(roles)
            })
        },

        setSubAppMappings: (mappings) => {
            set((state) => {
                state.subAppMappings = mappings
            })
        },

        setCurrentRequestScope: (scope) => {
            set((state) => {
                state.currentRequestScope = scope
               
            })
        },
        
        // Stage 1: Load ALL app permissions (API returns everything in one call)
        loadMainPermissions: async (userRoles) => {
            try {
              
                
                // Fetch ALL permissions - API returns all scopes in single response
                const allPermissions = await fetchPermissionsFromAPI()

                fieldMiddleWare.setPermissionsData(
                    allPermissions?.fieldPermissions || null,
                    allPermissions?.requiredFields || [],
                    userRoles,
                    true,
                )
                
                set((state) => {
                    if (allPermissions) {
                        // Extract sub-app mappings first
                        if (allPermissions.dataList?.subApplicationName) {
                            state.subAppMappings = allPermissions.dataList.subApplicationName as Record<string, string>
                           
                        }
                        
                        // Extract requiredFields array
                        if (allPermissions.requiredFields && Array.isArray(allPermissions.requiredFields)) {
                            state.requiredFields = allPermissions.requiredFields
                         
                        }
                        // The API returns all permissions, we organize them by scope
                        const fieldPerms = allPermissions.fieldPermissions || {}
                        
                        // Build scope assignments from the API mapping instead of hardcoding
                        // create_order/manage_order or any future application path.
                        const subAppNameMap = allPermissions.dataList?.subApplicationName || {}
                        const scopeForPermission = (permissionName: string | undefined) => {
                            if (!permissionName || permissionName === 'DEFAULT') return undefined
                            const mapping = Object.entries(subAppNameMap).find(([appName]) =>
                                appName.toUpperCase() === permissionName.toUpperCase(),
                            )
                            return mapping?.[1]
                        }
                        const scopeByPathPrefix: Record<string, string> = {}

                        for (const [path, permission] of Object.entries(fieldPerms)) {
                            const scope = scopeForPermission(permission.permissionName)
                            if (scope) scopeByPathPrefix[path.split('.')[0]] = scope
                        }

                        const mainScopePerms: Record<string, any> = {}
                        const scopedPerms: Record<string, Record<string, any>> = {}

                        for (const [path, permission] of Object.entries(fieldPerms)) {
                            const scope = scopeForPermission(permission.permissionName) || scopeByPathPrefix[path.split('.')[0]]
                            if (scope) {
                                scopedPerms[scope] = scopedPerms[scope] || {}
                                scopedPerms[scope][path] = permission
                            }

                            // Top-level rules are needed for main application checks.
                            if (!path.includes('.') || !scope) mainScopePerms[path] = permission
                        }

                        // Main scope contains top-level rules and unmapped rules.
                        state.fieldPermissions[''] = {
                            // Keep the complete API map available for exact path
                            // evaluation. Scoped maps are still created below for
                            // role/sub-application-specific lookups.
                            fieldPermissions: { ...mainScopePerms, ...fieldPerms },
                            dataList: allPermissions.dataList
                        }

                        for (const [scope, permissions] of Object.entries(scopedPerms)) {
                            state.fieldPermissions[scope] = {
                                fieldPermissions: { ...mainScopePerms, ...permissions },
                                dataList: allPermissions.dataList,
                            }
                        }
                        
                        // Check for main app scopes without prefixed fields (e.g., NSCUI_EXTR) - FULLY DYNAMIC
                        // IMPORTANT: fieldPermissions entries can be gated by EITHER a main app role
                        // (e.g. "external_link" → permissionName "NSCUI_EXTERNAL_LINK") OR directly by a
                        // SUB-permission role (e.g. "admin_console" → permissionName "NSCUI_NEVIO_COCKPIT",
                        // which only exists inside the NSCUI_EXTR sub-permission set, not as a main role).
                        // Relying on fieldPermissions' permissionName to detect eligibility misses the
                        // second case entirely. Instead, determine eligibility directly from the user's
                        // SESSION roles against dataList.subApplicationName's app-name keys - this is the
                        // authoritative "user has access to this main app" signal, independent of how any
                        // individual field happens to be gated (main-role or sub-role).
                        for (const [appName, scopeCode] of Object.entries(subAppNameMap)) {
                            if (state.fieldPermissions[scopeCode]) continue // already created (NSCUI_PRME/NSCUI_SRVC etc.)

                            const userHasAppRole = userRoles.some(role => {
                                const normalizedRole = role.toUpperCase()
                                const normalizedApp = appName.toUpperCase()
                                return normalizedRole === normalizedApp ||
                                       normalizedRole.startsWith(`${normalizedApp}@`) ||
                                       normalizedRole.startsWith(normalizedApp)
                            })

                            if (!userHasAppRole) continue

                            state.fieldPermissions[scopeCode] = {
                                fieldPermissions: { ...mainScopePerms },
                                dataList: allPermissions.dataList
                            }
                            
                        }
                        
                        console.log('✅ All permissions loaded and organized:', {
                            mainFields: Object.keys(mainScopePerms).length,
                            scopedFields: Object.fromEntries(Object.entries(scopedPerms).map(([scope, permissions]) => [scope, Object.keys(permissions).length])),
                            scopesCreated: Object.keys(state.fieldPermissions)
                        })
                    } else {
                        
                    }
                    // MERGE (never overwrite) - state.userRoles may already contain sub-permission
                    // roles (e.g. "NSCUI_NEVIO_COCKPIT@NSCUI_EXTR") merged in by PermissionsInitializer's
                    // Stage 2 effect. If this function is invoked again for any reason (e.g. a session
                    // reference change re-triggering Stage 1), blindly overwriting with only the main
                    // `userRoles` param would silently drop those already-fetched sub-roles, causing
                    // fields gated by sub-permission role names (like admin_console) to permanently
                    // evaluate as "restricted" even though the user has the required sub-role.
                    state.userRoles = Array.from(new Set([...state.userRoles, ...userRoles]))
                    state.isFieldPermissionsLoaded = true
                })
            } catch (error) {
               
                set((state) => {
                    state.userRoles = Array.from(new Set([...state.userRoles, ...userRoles]))
                    state.isFieldPermissionsLoaded = true
                })
            }
        },

        // Remove loadSubAppPermissions - not needed since API returns everything
        // Sub-apps use scopes from the single API response
        loadSubAppPermissions: async (requestScope) => {
            // No-op: All permissions already loaded from single API call
            
        }
    }))
)