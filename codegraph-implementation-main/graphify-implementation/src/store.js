import { create } from "zustand"
import { BookingService } from "@/shared/services/booking"
import { initiateCheckoutService } from "@/shared/services/initiateCheckout"
import { produce } from "immer"

export const useStore = create((set, get) => ({
  // User data
  user: {
    name: "Steeve Smith",
    id: "AY362532E3",
    phone: "*****3456",
    email: "stee****.com",
    points: 500,
  },

  // Flight search data
  flightSearch: {
    from: "",
    to: "",
    departureDate: "",
    returnDate: "",
    classTypes: ["Economy"],
    promoCode: "",
    guestType: "Adult",
    count: 1, // Changed from 2 to 1
    loyaltyProgram: "",
    memberId: "",
    discountCode: "",
    isMulticity: false,
    isRoundTrip: false,
  },

  // Additional passenger details for dynamic passengers
  additionalPassengers: [],

  // Search panel data (cached)
  searchPanelData: null,
  isSearchPanelLoaded: false,

  // Flight results
  flightResults: null,
  isSearching: false,
  searchError: null,
  isSearchFormCollapsed: false,
  searchMode: "new", // "new", "modify"
  
  // Flight expansion state - separate for outbound and return trips
  outboundExpandedFlightId: null, // Track which outbound flight is expanded
  outboundExpandedFlightFareType: null, // 'eco' or 'business' for outbound
  outboundPersistentSelectedCard: null, // Track selected card state for outbound
  outboundSelectedInfoTab: 'Services', // Track selected info tab for outbound (Services, Terms & Conditions, Fare Rules, Amenities)
  
  returnExpandedFlightId: null, // Track which return flight is expanded
  returnExpandedFlightFareType: null, // 'eco' or 'business' for return
  returnPersistentSelectedCard: null, // Track selected card state for return
  returnSelectedInfoTab: 'Services', // Track selected info tab for return (Services, Terms & Conditions, Fare Rules, Amenities)
  
  // Legacy states for backward compatibility (will use phase-specific states)
  expandedFlightId: null, // Track which flight is expanded
  expandedFlightFareType: null, // 'eco' or 'business'
  selectedFlightSKU: null, // Track selected flight SKU
  persistentSelectedCard: null, // Track selected card state across section toggles
  selectedInfoTab: 'Services', // Track selected info tab (Services, Terms & Conditions, Fare Rules, Amenities)
  
  // Global user preference for card selection (applies to all flights)
  lastSelectedCard: null, // Track user's last selected card type globally ('eco', 'business', 'first')

  // Round trip specific state
  isRoundTripSearch: false,
  selectedGoingFlightProductId: null, // For round trip phase 2
  returnFlightResults: null,
  outboundFlightResults: null, // Store original outbound results for switching back
  currentTripPhase: "outbound", // "outbound" or "return"
  originalSearchParams: null, // Store original search params for return search

  // Last search passengers for cart display
  lastSearchPassengers: [],

  // Filters and sorting
  filters: {
    cabinClass: ["Eco"], // Active filters
    busClass: "",
    stops: "",
    price: "",
    timeWindow: "",
    duration: "",
    cabin: "",
  },
  sortBy: "bestMatch",

  // Active tab
  activeTab: "Flight",

  // Sidebar state
  sidebarItems: [
    { id: "create-order", label: "Create Order", shortcut: "F1", icon: "📝" },
    { id: "group-order", label: "Group Order", shortcut: "F2", icon: "👥" },
    { id: "manage-order", label: "Manage Order", shortcut: "F3", icon: "📋" },
    { id: "tools", label: "Tools", shortcut: "F4", icon: "🔧" },
    { id: "flight-status", label: "Flight Status", shortcut: "F5", icon: "✈️" },
    { id: "ai-mode", label: "AI Mode", shortcut: "F6", icon: "🤖" },
  ],

  // Recommendation filters
  recommendationFilters: {
    customer: ["Flexible fare", "Family Seating", "Vegetarian meal"],
    airline: ["Wi-Fi on board", "Fast baggage service", "Low cancellation rate"],
  },

  // Booking flow state
  bookingStep: "flights", // 'flights', 'guest-details', 'seat', 'services', 'payment', 'order-confirmation'
  orderDetails: null,
  retrieveOrderDetails: null,
  checkoutData: null,
  isPriceBreakdownOpen: false,
  passengers: [],

  // Cart state
  cartItems: [],
  isCartOpen: false,
  cartItemBeingChanged: null, // Track which cart item is being changed
  boundBeingEdited: null, // Track which bound is being edited (0 for bound1, 1 for bound2)
  isOrderCompleted: false, // Track when order is successfully completed
  editingPassengerKey: null, // Track which passenger is being edited
  isPassengerFormDisabled: false, // Track if passenger forms are disabled after Continue
  clearFormDataTrigger: null, // Trigger to clear passenger form data

  // Right panel component states
  isRecommendationOpen: true,
  isSmartpadOpen: true,
  isCustomizePopupOpen: false,
  tempCustomizeSettings: {
    assistance: true,
    recommendation: true,
    smartpad: true,
  },

  // Collapsible sections state
  collapsibleSections: {
    flights: false,
    guestDetails: false,
    seat: false,
    services: false,
    payment: false,
    orderConfirmation: false,
  },

  // Actions
  updateFlightSearch: (field, value) =>
    set(
      produce((state) => {
        state.flightSearch[field] = value
      }),
    ),

  // Additional passenger management actions
  addAdditionalPassenger: () =>
    set(
      produce((state) => {
        state.additionalPassengers.push({
          guestType: "Adult",
          count: 1,
          discountCode: "",
          loyaltyProgram: "",
          memberId: "",
        })
      }),
    ),

  updateAdditionalPassenger: (index, field, value) =>
    set(
      produce((state) => {
        if (state.additionalPassengers[index]) {
          state.additionalPassengers[index][field] = value
        }
      }),
    ),

  removeAdditionalPassenger: (index) =>
    set(
      produce((state) => {
        state.additionalPassengers.splice(index, 1)
      }),
    ),

  clearAdditionalPassengers: () =>
    set({ additionalPassengers: [] }),

  // Search panel data management
  setSearchPanelData: (data) =>
    set({
      searchPanelData: data,
      isSearchPanelLoaded: true
    }),

  getSearchPanelData: () => {
    const state = get()
    return state.searchPanelData
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  // Filter and sort actions
  updateFilter: (filterType, value) =>
    set(
      produce((state) => {
        state.filters[filterType] = value
      }),
    ),

  removeFilter: (filterType, value) =>
    set(
      produce((state) => {
        if (Array.isArray(state.filters[filterType])) {
          state.filters[filterType] = state.filters[filterType].filter((item) => item !== value)
        } else {
          state.filters[filterType] = ""
        }
      }),
    ),

  setSortBy: (sortOption) => set({ sortBy: sortOption }),

  clearAllFilters: () =>
    set({
      filters: {
        cabinClass: ["Eco"],
        busClass: "",
        stops: "",
        price: "",
        timeWindow: "",
        duration: "",
        cabin: "",
      },
    }),

  resetFiltersToDefault: () =>
    set({
      filters: {
        cabinClass: ["Eco"],
        busClass: "",
        stops: "",
        price: "",
        timeWindow: "",
        duration: "",
        cabin: "",
      },
    }),

  // Flight search state management
  setSearching: (isSearching) => set({ isSearching }),

  setFlightResults: (results) =>
    set(
      produce((state) => {
        state.flightResults = results
        state.isSearchFormCollapsed = true // Collapse form when results are available
        state.collapsibleSections.flights = true // Open flights section
        
        // Navigate to flights page
        if (typeof window !== 'undefined' && results) {
          // window.history.pushState(null, '', '/flights')
        }
      }),
    ),

  setFlightResultsWithPassengers: (results, passengers) =>
    set(
      produce((state) => {
        state.flightResults = results
        state.lastSearchPassengers = passengers
        state.isSearchFormCollapsed = true // Collapse form when results are available
        state.collapsibleSections.flights = true // Open flights section
        
        // For round trips, store the initial results as outbound results
        if (state.isRoundTripSearch && state.currentTripPhase === "outbound") {
          state.outboundFlightResults = results
        }
        
        // Navigate to flights page
        if (typeof window !== 'undefined' && results) {
          // window.history.pushState(null, '', '/flights')
        }
      }),
    ),

  setSearchError: (error) => set({ searchError: error }),

  setSearchFormCollapsed: (collapsed) => set({ isSearchFormCollapsed: collapsed }),

  setSearchMode: (mode) =>
    set({
      searchMode: mode,
      isSearchFormCollapsed: mode === "new" || mode === "modify" ? false : true,
    }),

  startNewSearch: () => {
    // Clear seat map store
    try {
      const { useSeatMapStore } = require('@/modules/prime-booking/components/services/store/seatmapsStore');
      const { resetStoreForNewSearch } = useSeatMapStore.getState();
      resetStoreForNewSearch();
    } catch (error) {
      console.warn('Failed to reset seatmap store:', error);
    };
    
    set({
      searchMode: "new",
      isSearchFormCollapsed: false,
      flightResults: null,
      lastSearchPassengers: [],
      searchError: null,
      expandedFlightId: null,
      expandedFlightFareType: null,
      selectedFlightSKU: null,
      
      // Clear phase-specific retention states
      outboundExpandedFlightId: null,
      outboundExpandedFlightFareType: null,
      outboundPersistentSelectedCard: null,
      outboundSelectedInfoTab: 'Services',
      returnExpandedFlightId: null,
      returnExpandedFlightFareType: null,
      returnPersistentSelectedCard: null,
      returnSelectedInfoTab: 'Services',
      persistentSelectedCard: null,
      selectedInfoTab: 'Services',
      lastSelectedCard: null, // Reset global preference on new search
      
      // Reset round trip states
      currentTripPhase: "outbound",
      isRoundTripSearch: false,
      selectedGoingFlightProductId: null,
      returnFlightResults: null,
      outboundFlightResults: null,
      originalSearchParams: null,
      
      bookingStep: "flights",
      additionalPassengers: [],
      // Clear cart when starting new search
      cartItems: [],
      isCartOpen: false,
      cartItemBeingChanged: null,
      boundBeingEdited: null,
      isOrderCompleted: false,
      editingPassengerKey: null, // Clear editing state
      isPassengerFormDisabled: false, // Enable passenger forms for new search
      retrieveOrderDetails: null, // Reset order details to show "Order1" in tab
      collapsibleSections: {
        flights: false,
        guestDetails: false,
        seat: false,
        services: false,
        payment: false,
      },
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
      // Restore right panel states to their defaults
      isRecommendationOpen: true,
      isSmartpadOpen: true,
    });
  },

  startModifySearch: () => {
    // Clear seat map store
    try {
      const { useSeatMapStore } = require('@/modules/prime-booking/components/services/store/seatmapsStore');
      const { resetStoreForNewSearch } = useSeatMapStore.getState();
      resetStoreForNewSearch();
    } catch (error) {
      console.warn('Failed to reset seatmap store in modify search:', error);
    }
    
    set(
      produce((state) => {
        state.searchMode = "modify"
        state.isSearchFormCollapsed = false
        state.collapsibleSections.flights = false // Close flights section when modifying
        
        // Clear flight results and round trip state when modifying
        state.flightResults = null
        state.returnFlightResults = null
        state.outboundFlightResults = null
        state.currentTripPhase = "outbound"
        state.selectedGoingFlightProductId = null
        state.originalSearchParams = null
        
        // Reset passenger form state when modifying search
        state.editingPassengerKey = null
        state.isPassengerFormDisabled = false
        
        // Clear passenger details from cart items to reset the form
        state.cartItems.forEach(item => {
          if (item.passengerDetails) {
            delete item.passengerDetails
          }
        })
      })
    )
  },

  clearSearch: () =>
    set({
      flightResults: null,
      searchError: null,
      isSearchFormCollapsed: false,
      searchMode: "new",
      expandedFlightId: null,
      expandedFlightFareType: null,
      selectedFlightSKU: null,
      bookingStep: "flights",
      additionalPassengers: [],
      collapsibleSections: {
        flights: false,
        guestDetails: false,
        seat: false,
        services: false,
        payment: false,
      },
    }),

  // Flight selection actions
  toggleFlightExpansion: (flightId, fareType) =>
    set((state) => {
      const currentPhase = state.currentTripPhase;
      
      // Get current phase-specific states
      const currentExpandedId = currentPhase === "outbound" ? state.outboundExpandedFlightId : state.returnExpandedFlightId;
      const currentExpandedFareType = currentPhase === "outbound" ? state.outboundExpandedFlightFareType : state.returnExpandedFlightFareType;
      
      const isCurrentlyExpanded = currentExpandedId === flightId && currentExpandedFareType === fareType;
      
      if (isCurrentlyExpanded) {
        // If clicking the same card that's already expanded, close it
        const updates = {
          expandedFlightId: null,
          expandedFlightFareType: null,
        };
        
        if (currentPhase === "outbound") {
          updates.outboundExpandedFlightId = null;
          updates.outboundExpandedFlightFareType = null;
        } else {
          updates.returnExpandedFlightId = null;
          updates.returnExpandedFlightFareType = null;
        }
        
        return updates;
      } else {
        // If clicking a different card or no card is expanded, open this one
        const updates = {
          expandedFlightId: flightId,
          expandedFlightFareType: fareType,
        };
        
        if (currentPhase === "outbound") {
          updates.outboundExpandedFlightId = flightId;
          updates.outboundExpandedFlightFareType = fareType;
        } else {
          updates.returnExpandedFlightId = flightId;
          updates.returnExpandedFlightFareType = fareType;
        }
        
        return updates;
      }
    }),

  closeFlightExpansion: () => set((state) => {
    const currentPhase = state.currentTripPhase;
    const updates = {
      expandedFlightId: null, 
      expandedFlightFareType: null 
    };
    
    if (currentPhase === "outbound") {
      updates.outboundExpandedFlightId = null;
      updates.outboundExpandedFlightFareType = null;
    } else {
      updates.returnExpandedFlightId = null;
      updates.returnExpandedFlightFareType = null;
    }
    
    return updates;
  }),

  // Persistent card selection management
  setPersistentSelectedCard: (cardType) => {
    set((state) => {
      const currentPhase = state.currentTripPhase;
      const updates = { persistentSelectedCard: cardType };
      
      if (currentPhase === "outbound") {
        updates.outboundPersistentSelectedCard = cardType;
      } else {
        updates.returnPersistentSelectedCard = cardType;
      }
      
      return updates;
    });
  },
  
  clearPersistentSelectedCard: () => {
    set((state) => {
      const currentPhase = state.currentTripPhase;
      const updates = { persistentSelectedCard: null };
      
      if (currentPhase === "outbound") {
        updates.outboundPersistentSelectedCard = null;
      } else {
        updates.returnPersistentSelectedCard = null;
      }
      
      return updates;
    });
  },

  // Selected info tab management
  setSelectedInfoTab: (tabName) => {
    set((state) => {
      const currentPhase = state.currentTripPhase;
      const updates = { selectedInfoTab: tabName };
      
      if (currentPhase === "outbound") {
        updates.outboundSelectedInfoTab = tabName;
      } else {
        updates.returnSelectedInfoTab = tabName;
      }
      
      return updates;
    });
  },

  // Global last selected card management (user preference learning)
  setLastSelectedCard: (cardType) => {
    set({ lastSelectedCard: cardType });
  },

  selectFlightSKU: (skuId) => set({ selectedFlightSKU: skuId }),

  // Round trip actions
  selectGoingFlight: (flightProductId) => 
    set(produce((state) => {
      state.selectedGoingFlightProductId = flightProductId;
      state.currentTripPhase = "return";
      
      // Clear return flight retention states for fresh start
      state.returnExpandedFlightId = null;
      state.returnExpandedFlightFareType = null;
      state.returnPersistentSelectedCard = null;
      state.returnSelectedInfoTab = 'Services';
      
      // Update legacy states to reflect return phase
      state.expandedFlightId = null;
      state.expandedFlightFareType = null;
      state.persistentSelectedCard = null;
      state.selectedInfoTab = 'Services';
    })),

  setReturnFlightResults: (results) => 
    set(produce((state) => {
      state.returnFlightResults = results
    })),

  setOutboundFlightResults: (results) => 
    set(produce((state) => {
      state.outboundFlightResults = results
    })),

  setOriginalSearchParams: (params) =>
    set(produce((state) => {
      state.originalSearchParams = params
      state.isRoundTripSearch = params.tripType === 'RT'
    })),

  resetRoundTripState: () =>
    set(produce((state) => {
      state.isRoundTripSearch = false
      state.selectedGoingFlightProductId = null
      state.returnFlightResults = null
      state.outboundFlightResults = null
      state.currentTripPhase = "outbound"
      state.originalSearchParams = null
    })),

  setCurrentTripPhase: (phase) =>
    set(produce((state) => {
      state.currentTripPhase = phase;
      
      // Sync legacy states with current phase states for backward compatibility
      if (phase === "outbound") {
        state.expandedFlightId = state.outboundExpandedFlightId;
        state.expandedFlightFareType = state.outboundExpandedFlightFareType;
        state.persistentSelectedCard = state.outboundPersistentSelectedCard;
        state.selectedInfoTab = state.outboundSelectedInfoTab;
      } else {
        state.expandedFlightId = state.returnExpandedFlightId;
        state.expandedFlightFareType = state.returnExpandedFlightFareType;
        state.persistentSelectedCard = state.returnPersistentSelectedCard;
        state.selectedInfoTab = state.returnSelectedInfoTab;
      }
    })),

  // Cart actions
  addToCart: (item) =>
    set(
      produce((state) => {
        if (state.cartItemBeingChanged !== null) {
          // Get the current cart item being changed
          const currentItem = state.cartItems[state.cartItemBeingChanged]
         
          // Preserve existing passenger details if they exist
          const preservedPassengers = currentItem?.passengers || item.passengers || []
          const preservedPassengerDetails = currentItem?.passengerDetails || null
          // Replace the cart item with new flight data but keep passenger details
          state.cartItems[state.cartItemBeingChanged] = {
            ...item,
            passengers: preservedPassengers,
            passengerDetails: preservedPassengerDetails
          }
         
          // Reset the change mode
          state.cartItemBeingChanged = null
          state.boundBeingEdited = null
        } else {
          // Add new item
          state.cartItems.push(item)
        }
      }),
    ),
 

  removeFromCart: (index) =>
    set(
      produce((state) => {
        state.cartItems.splice(index, 1)
      }),
    ),

  clearCart: () => 
    set(
      produce((state) => {
        
        // Clear cart-related data but preserve passenger search data
        state.cartItems = [];
        state.editingPassengerKey = null;
        state.cartItemBeingChanged = null;
        state.boundBeingEdited = null;
        // Note: NOT clearing lastSearchPassengers so passenger forms can still work
        
        // Re-enable passenger forms when clearing cart
        state.isPassengerFormDisabled = false;
        
        // Navigate back to flight search screen
        state.bookingStep = "flights";
        state.collapsibleSections.flights = true;
        state.collapsibleSections.guestDetails = false;
        state.collapsibleSections.seat = false;
        state.collapsibleSections.services = false;
        state.collapsibleSections.payment = false;
      }),
    ),

  // Clear cart and close it on successful order completion
  clearCartOnOrderSuccess: () => 
    set(
      produce((state) => {
        state.cartItems = []
        state.isCartOpen = false
        state.lastSearchPassengers = []
        state.editingPassengerKey = null
        state.cartItemBeingChanged = null
        state.boundBeingEdited = null
      })
    ),

  setCartOpen: (isOpen) => set({ isCartOpen: isOpen }),

  // Round trip specific cart management
  addToRoundTripCart: (item, tripPhase, isRoundTripSearch) =>
    set(
      produce((state) => {
        if (!isRoundTripSearch) {
          // For one-way trips, always replace with single item
          state.cartItems = [item];
          return;
        }

        // For round trips, manage specific positions
        if (tripPhase === 'outbound') {
          // Outbound goes to position 0, always replace
          if (state.cartItems.length === 0) {
            state.cartItems.push(item);
          } else {
            state.cartItems[0] = item;
          }
          
          // IMPORTANT: Remove return flight (position 1) when outbound changes
          // because return flights are dependent on outbound selection
          if (state.cartItems.length > 1) {
            state.cartItems.splice(1, 1); // Remove return flight
             }
          
          // Reset trip phase to outbound so user can select return flight again
          state.currentTripPhase = 'outbound';
        } else if (tripPhase === 'return') {
          // Return goes to position 1
          if (state.cartItems.length <= 1) {
            // If we only have outbound or empty cart, add return at position 1
            state.cartItems.push(item);
          } else {
            // Replace existing return flight at position 1
            state.cartItems[1] = item;
          }
        }
      }),
    ),

  // Replace specific cart item in round trip (for fare changes from flight details)
  replaceRoundTripCartItem: (newItem, tripPhase, isRoundTripSearch) =>
    set(
      produce((state) => {
        if (state.cartItemBeingChanged !== null) {
          // In change mode - replace the specific cart item being changed
          const currentItem = state.cartItems[state.cartItemBeingChanged];
          const preservedPassengers = currentItem?.passengers || newItem.passengers || [];
          const preservedPassengerDetails = currentItem?.passengerDetails || null;
          
          state.cartItems[state.cartItemBeingChanged] = {
            ...newItem,
            passengers: preservedPassengers,
            passengerDetails: preservedPassengerDetails
          };
          
          // Reset change mode
          state.cartItemBeingChanged = null;
          state.boundBeingEdited = null;
          return;
        }

        if (!isRoundTripSearch) {
          // For one-way trips, just replace the single item
          state.cartItems = [newItem];
          return;
        }

        // For round trip replacements based on current phase
        const targetIndex = tripPhase === 'outbound' ? 0 : 1;
        
        if (state.cartItems[targetIndex]) {
          // Preserve existing passenger details
          const currentItem = state.cartItems[targetIndex];
          const preservedPassengers = currentItem?.passengers || newItem.passengers || [];
          const preservedPassengerDetails = currentItem?.passengerDetails || null;
          
          state.cartItems[targetIndex] = {
            ...newItem,
            passengers: preservedPassengers,
            passengerDetails: preservedPassengerDetails
          };
          
          // IMPORTANT: If outbound flight is being replaced, remove return flight
          // because return flights are dependent on outbound selection
          if (tripPhase === 'outbound' && state.cartItems.length > 1) {
            state.cartItems.splice(1, 1); // Remove return flight
            // Reset trip phase to outbound so user can select return flight again
            state.currentTripPhase = 'outbound';
          }
         } else {
          // If position doesn't exist, add it
          state.cartItems[targetIndex] = newItem;
         }
      }),
    ),

  // Add passenger details to cart
  addPassengerDetailsToCart: (passengerDetails) =>
    set(
      produce((state) => {
        // Find the first cart item and add passenger details to it
        if (state.cartItems.length > 0) {
          state.cartItems[0].passengerDetails = passengerDetails
         }
      }),
    ),

  // Remove specific passenger from cart
  removePassengerFromCart: (passengerKey) =>
    set(
      produce((state) => {
        if (state.cartItems.length > 0 && state.cartItems[0].passengerDetails) {
          delete state.cartItems[0].passengerDetails[passengerKey]
          // Check if all passengers have been deleted
          const remainingPassengers = Object.keys(state.cartItems[0].passengerDetails)
          if (remainingPassengers.length === 0) {
            // If no passengers remain, open guest details page to add new passengers
            state.bookingStep = "guest-details"
            state.collapsibleSections.guestDetails = true
            }
        }
      }),
    ),

  // Navigate to guest details for editing
  editPassengerInCart: (passengerKey) =>
    set(
      produce((state) => {
        state.editingPassengerKey = passengerKey
        state.bookingStep = "guest-details"
        state.collapsibleSections.guestDetails = true
       }),
    ),

  // Clear editing state
  clearEditingPassenger: () =>
    set(
      produce((state) => {
        state.editingPassengerKey = null
      }),
    ),

  // Enable/disable passenger forms
  setPassengerFormDisabled: (disabled) =>
    set(
      produce((state) => {
        state.isPassengerFormDisabled = disabled
      }),
    ),

  // Clear passenger form data trigger
  clearPassengerFormData: () =>
    set(
      produce((state) => {
        state.clearFormDataTrigger = Date.now() // Use timestamp as trigger
      }),
    ),

  // Change flight functionality
  changeCartItem: (index) => 
    set(
      produce((state) => {
        state.cartItemBeingChanged = index
        state.boundBeingEdited = index
        state.bookingStep = "flights"
        state.isSearchFormCollapsed = true
        state.collapsibleSections.flights = true
        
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
        }
      })
    ),

  replaceCartItem: (newItem) =>
    set(
      produce((state) => {
        if (state.cartItemBeingChanged !== null) {
          // Get the current cart item being changed
          const currentItem = state.cartItems[state.cartItemBeingChanged]
          
          // Preserve existing passenger details if they exist
          const preservedPassengers = currentItem?.passengers || newItem.passengers || []
          const preservedPassengerDetails = currentItem?.passengerDetails || null   
          // Replace the cart item with new flight data but keep passenger details
          state.cartItems[state.cartItemBeingChanged] = {
            ...newItem,
            passengers: preservedPassengers,
            passengerDetails: preservedPassengerDetails
          }
          
          // Reset the change mode
          state.cartItemBeingChanged = null
          state.boundBeingEdited = null
          
          // Close flights section and navigate based on passenger data
          state.collapsibleSections.flights = false
          
          if (preservedPassengers && preservedPassengers.length > 0 && 
              preservedPassengers.some(p => p.firstName && p.lastName)) {
            // If we have detailed passenger data, go to seat selection
            state.bookingStep = "seat"
            state.collapsibleSections.seat = true
          } else {
            // If we only have passenger counts, go to passenger details
            state.bookingStep = "guest-details" 
            state.collapsibleSections.guestDetails = true
          }
        }
      })
    ),

  cancelCartItemChange: () => set({ cartItemBeingChanged: null, boundBeingEdited: null }),

  // Right panel actions
  setRecommendationOpen: (isOpen) => set({ isRecommendationOpen: isOpen }),
  setSmartpadOpen: (isOpen) => set({ isSmartpadOpen: isOpen }),
  setCustomizePopupOpen: (isOpen) => set({ isCustomizePopupOpen: isOpen }),
  updateCustomizeSetting: (key, value) => set(produce((state) => {
    state.tempCustomizeSettings[key] = value
  })),
  applyCustomizeSettings: () => set(produce((state) => {
    state.isRecommendationOpen = state.tempCustomizeSettings.recommendation
    state.isSmartpadOpen = state.tempCustomizeSettings.smartpad
    state.isCustomizePopupOpen = false
  })),

  // Booking Flow Actions
  setBookingStep: (step) => set({ bookingStep: step }),

  initiateCheckout: async (cartItems) => {
    try {
      // Call the actual InitiateCheckout API service
      const checkoutResponse = await InitiateCheckoutService.initiateCheckout(cartItems)
      set(
        produce((state) => {
          state.checkoutData = checkoutResponse
          state.cart = cartItems // Store cart for persistence
          state.bookingStep = "guest-details"
          // Keep cart open during checkout process
          state.passengers = [
            { type: "Adult", count: 2, added: 0 },
            { type: "Child", count: 1, added: 0 },
          ]
          state.collapsibleSections.flights = false
          state.collapsibleSections.guestDetails = true
        }),
      )

      // Navigate to passengers page
      if (typeof window !== 'undefined') {
        // window.history.pushState(null, '', '/passengers')
      }

    } catch (error) {
      console.error("Checkout initiation failed:", error)
      // Handle error state if needed
    }
  },

  handleProceedToPayment: async () => {
    try {
      const state = useStore.getState()
      if (state.cartItems.length === 0) {
        console.warn("No items in cart to proceed with payment")
        return
      }

      // Pass the cart items array to initiate checkout
      await state.initiateCheckout(state.cartItems)
    } catch (error) {
      console.error("Failed to proceed to payment:", error)
    }
  },

  setPriceBreakdownOpen: (isOpen) => set({ isPriceBreakdownOpen: isOpen }),

  // Order confirmation functionality
  confirmOrder: async (checkoutId) => {
    try {
      const { addTraceIdToHeaders } = await import('@/common/utils/traceUtils');
      const response = await fetch('/api/order-confirmation', {
        method: 'POST',
        headers: addTraceIdToHeaders({
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({ checkoutID: checkoutId }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      // Use order details if available, otherwise use confirmation data
      const orderData = result.orderDetails?.data?.GetOrderDetails || 
                       result.confirmation?.data?.ConfirmCheckout ||
                       result.data?.ConfirmCheckout;

      const retrieveData = result.orderDetails?.data.retrieveOrder
      
      set(
        produce((state) => {
          // IMPORTANT: Do NOT update passenger data with order confirmation response
          // Passenger information should remain unchanged during order confirmation
          state.retrieveOrderDetails= retrieveData
          state.orderDetails = orderData
          state.orderId = orderData?.orderReference || checkoutId // Store order ID
          state.bookingStep = "order-confirmation"
          state.collapsibleSections.payment = false
          state.collapsibleSections.orderConfirmation = true
          state.isCartOpen = false // Hide cart during order confirmation
          state.isRecommendationOpen = false // Hide recommendations for full screen
          state.isSmartpadOpen = false // Hide smartpad for full screen
        })
      )

      // Clear cart and close it on successful order confirmation
      get().clearCartOnOrderSuccess()

      // Navigate to confirmation page
      if (typeof window !== 'undefined') {
        // window.history.pushState(null, '', '/confirmation')
      }

      return result
    } catch (error) {
      console.error("Order confirmation failed:", error)
      throw error
    }
  },

  // Collapsible sections
  toggleSection: (sectionId) =>
    set(
      produce((state) => {
        state.collapsibleSections[sectionId] = !state.collapsibleSections[sectionId]
      }),
    ),

  // Navigation functions for routing
  navigateToFlights: () => {
    set({ bookingStep: "flights" })
    if (typeof window !== 'undefined') {
      // window.history.pushState(null, '', '/flights')
    }
  },

  navigateToCheckout: () => {
    set({ bookingStep: "checkout-initiate" })
    if (typeof window !== 'undefined') {
      // window.history.pushState(null, '', '/checkout')
    }
  },

  navigateToPassengers: () => {
    set({ bookingStep: "guest-details" })
    if (typeof window !== 'undefined') {
      // window.history.pushState(null, '', '/passengers')
    }
  },

  navigateToPayment: () => {
    set({ bookingStep: "payment" })
    if (typeof window !== 'undefined') {
      // window.history.pushState(null, '', '/payment')
    }
  },

  navigateToConfirmation: () => {
    set({ bookingStep: "order-confirmation" })
    if (typeof window !== 'undefined') {
      // window.history.pushState(null, '', '/confirmation')
    }
  },

  // State persistence for refresh
  cart: [],
  guestDetails: {},
  orderId: null,
  
  setCart: (cart) => set({ cart }),
  setGuestDetails: (details) => set({ guestDetails: details }),
  setOrderId: (orderId) => set({ orderId }),

  // Order completion - called when order retrieve API is successful
  completeOrder: () => set(
    produce((state) => {
      state.isOrderCompleted = true
      state.cartItems = [] // Clear cart items
      state.isCartOpen = false // Hide cart
      state.cartItemBeingChanged = null
      state.boundBeingEdited = null
    })
  ),

  // Reset order completion state for new bookings
  resetOrderCompletion: () => set({ isOrderCompleted: false }),
}))
