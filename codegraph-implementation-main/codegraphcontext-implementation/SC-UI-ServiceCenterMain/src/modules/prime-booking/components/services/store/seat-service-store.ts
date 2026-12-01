import { create } from "zustand"
import type { PassengerServiceSelection } from "../lib/types"
import type { SeatMapData } from "@/services/seatMap/types"

interface SeatServiceState {
  activeBound: number
  activeTab: string
  selectedPassenger: string
  expandedPassenger: string | null
  passengerSelections: Record<string, PassengerServiceSelection>
  confirmedPassengerServices: Record<string, PassengerServiceSelection>
  seatMapData: SeatMapData | null
  selectedSeats: Record<string, string>
  selectedFlightLeg: number
  selectedFlightLegId: string
  servicesConfirmedInCart: boolean
  isSubmitting: boolean
  deletedFromCartServices: Record<string, Record<string, boolean>>
  setActiveBound: (bound: number) => void
  setActiveTab: (tab: string) => void
  setSelectedPassenger: (passengerId: string) => void
  setExpandedPassenger: (passengerId: string | null) => void
  updatePassengerSelection: (passengerId: string, selection: Partial<PassengerServiceSelection>) => void
  getPassengerSelection: (passengerId: string) => PassengerServiceSelection | undefined
  getAllPassengerSelections: () => PassengerServiceSelection[]
  confirmPassengerServices: (passengerId: string, tab: string) => void
  getConfirmedPassengerSelections: () => PassengerServiceSelection[]
  markServiceTypeAsDeletedFromCart: (passengerId: string, serviceType: string) => void
  isServiceTypeDeletedFromCart: (passengerId: string, serviceType: string) => boolean
  clearDeletedFromCartFlag: (passengerId: string, serviceType: string) => void
  // setSeatMapData: (data: SeatMapData | null) => void
  setSelectedSeat: (passengerId: string, seatId: string) => void
  unselectSeat: (passengerId: string) => void
  toggleSeatSelection: (passengerId: string, seatId: string) => void
  getSelectedSeatCount: (passengerId?: string) => number
  isSeatSelected: (seatId: string) => boolean
  isSeatSelectedByPassenger: (passengerId: string, seatId: string) => boolean
  setSelectedFlightLeg: (leg: number) => void
  setSelectedFlightLegId: (legId: string) => void
  clearAllServiceSelections: () => void
  setServicesConfirmedInCart: (confirmed: boolean) => void
  setIsSubmitting: (submitting: boolean) => void
}

export const useSeatServiceStore = create<SeatServiceState>((set, get) => ({
  activeBound: 1,
  activeTab: "seats",
  selectedPassenger: "", // Start empty so auto-selection can work
  expandedPassenger: null,
  passengerSelections: {},
  confirmedPassengerServices: {},
  seatMapData: null,
  selectedSeats: {},
  selectedFlightLeg: 0,
  selectedFlightLegId: 'connection-0', // Default to first connection
  servicesConfirmedInCart: false,
  isSubmitting: false,
  deletedFromCartServices: {},

  setActiveBound: (bound) => set({ activeBound: bound }),

  setActiveTab: (tab) => {
    console.log(`📑 Switching to tab: ${tab}`);
    // Don't reset services confirmed flag when switching tabs - keep services visible
    set({ activeTab: tab });
  },

  setSelectedPassenger: (passengerId) => set({ selectedPassenger: passengerId }),

  setExpandedPassenger: (passengerId) => set({ expandedPassenger: passengerId }),

  updatePassengerSelection: (passengerId, selection) => {
    console.log(`🔄 === UPDATING PASSENGER SELECTION ===`);
    console.log(`👤 PassengerId: ${passengerId}`);
    console.log(`📦 Selection keys:`, Object.keys(selection || {}));
    
    return set((state) => ({
      passengerSelections: {
        ...state.passengerSelections,
        [passengerId]: {
          ...state.passengerSelections[passengerId],
          passengerId,
          ...selection,
        },
      },
    }));
  },

  getPassengerSelection: (passengerId) => get().passengerSelections[passengerId],

  getAllPassengerSelections: () => {
    const { passengerSelections } = get();
    return Object.values(passengerSelections);
  },

  confirmPassengerServices: (passengerId, tab) => {
    const { passengerSelections, confirmedPassengerServices } = get();
    const passengerSelection = passengerSelections[passengerId];
    
    console.log(`🔍 === CONFIRMING PASSENGER SERVICES ===`);
    console.log(`🔍 confirmPassengerServices called:`, { passengerId, tab });
    console.log(`🔍 passengerSelection:`, passengerSelection);
    console.log(`🔍 passengerSelection keys:`, passengerSelection ? Object.keys(passengerSelection) : 'none');
    
    if (!passengerSelection) {
      console.log(`❌ No passengerSelection found for ${passengerId}`);
      console.log(`❌ This means passenger has no service selections to confirm`);
      return;
    }
    
    // Enhanced tab name mapping to handle various formats
    const normalizeTabName = (inputTab: string): string => {
      const normalized = inputTab.toLowerCase().trim();
      console.log(`🏷️ Normalizing tab "${inputTab}" -> "${normalized}"`);
      
      const mapping: Record<string, string> = {
        'meal': 'meals',
        'meals': 'meals',
        'wifi': 'wifi',
        'wi-fi': 'wifi', 
        'other': 'others',
        'others': 'others',
        'extra': 'others',
        'extras': 'others', 
        'bundle': 'bundles',
        'bundles': 'bundles',
        'home': 'homeServices',
        'homeservices': 'homeServices',
        'home-services': 'homeServices',
        'baggage': 'baggage',
        'baggages': 'baggage',
        'bag': 'baggage',
        'bags': 'baggage',
        'luggage': 'baggage'
      };
      
      const mapped = mapping[normalized] || normalized;
      console.log(`🏷️ Tab mapping: "${inputTab}" -> "${mapped}"`);
      return mapped;
    };
    
    const storageKey = normalizeTabName(tab);
    console.log(`🔍 Using storage key "${storageKey}" for original tab "${tab}"`);
    
    // Get services data for this tab
    let servicesData = passengerSelection?.[storageKey] || [];
    
    console.log(`🔍 Found ${servicesData.length} services for tab "${storageKey}"`);
    
    // Get existing confirmed services for this passenger (preserve other tabs)
    const existingConfirmed = confirmedPassengerServices[passengerId] || { passengerId };
    console.log(`🔍 Existing confirmed services for ${passengerId}:`, Object.keys(existingConfirmed));
    
    // Add current tab services to confirmed store (preserve existing tabs) 
    const updatedConfirmed = {
      ...existingConfirmed,
      passengerId,
      [storageKey]: servicesData
    };
    
    console.log(`✅ === CONFIRMATION RESULT ===`);
    console.log(`📋 Tab "${tab}" -> storage key "${storageKey}"`);
    console.log(`📊 Services confirmed for "${storageKey}":`, servicesData.length, 'items');
    console.log(`🔍 All confirmed tabs for ${passengerId}:`, Object.keys(updatedConfirmed).filter(k => k !== 'passengerId'));
    
    set({
      confirmedPassengerServices: {
        ...confirmedPassengerServices,
        [passengerId]: updatedConfirmed
      }
    });
    
    console.log(`✅ Confirmed ${tab} services for passenger ${passengerId} - Total tabs confirmed: ${Object.keys(updatedConfirmed).filter(k => k !== 'passengerId').length}`);
  },

  getConfirmedPassengerSelections: () => {
    const { confirmedPassengerServices } = get();
    return Object.values(confirmedPassengerServices);
  },

  // setSeatMapData: (data) => set({ seatMapData: data }),

  setSelectedSeat: (passengerId, seatId) =>
    set((state) => ({
      selectedSeats: {
        ...state.selectedSeats,
        [passengerId]: seatId,
      },
    })),

  // Remove seat selection for a passenger
  unselectSeat: (passengerId: string) =>
    set((state) => {
      const { [passengerId]: removed, ...remainingSeats } = state.selectedSeats;
      return { selectedSeats: remainingSeats };
    }),

  // Toggle seat selection (select if not selected, unselect if already selected)
  toggleSeatSelection: (passengerId: string, seatId: string) =>
    set((state) => {
      const currentSeat = state.selectedSeats[passengerId];
      if (currentSeat === seatId) {
        // Unselect if the same seat is clicked
        const { [passengerId]: removed, ...remainingSeats } = state.selectedSeats;
        return { selectedSeats: remainingSeats };
      } else {
        // Select the new seat (this automatically replaces any previous seat for this passenger)
        return {
          selectedSeats: {
            ...state.selectedSeats,
            [passengerId]: seatId,
          },
        };
      }
    }),

  // Get selected seat count for a passenger
  getSelectedSeatCount: (passengerId?: string) => {
    const { selectedSeats } = get();
    if (passengerId) {
      return selectedSeats[passengerId] ? 1 : 0;
    }
    return Object.keys(selectedSeats).length;
  },

  // Check if a seat is selected by any passenger
  isSeatSelected: (seatId: string) => {
    const { selectedSeats } = get();
    return Object.values(selectedSeats).includes(seatId);
  },

  // Check if a seat is selected by a specific passenger
  isSeatSelectedByPassenger: (passengerId: string, seatId: string) => {
    const { selectedSeats } = get();
    return selectedSeats[passengerId] === seatId;
  },

  setSelectedFlightLeg: (leg) => set({ selectedFlightLeg: leg }),

  setSelectedFlightLegId: (legId) => set({ selectedFlightLegId: legId }),

  clearAllServiceSelections: () => set((state) => {
    console.log('🧹 Clearing all service selections (WiFi, Meals, Other Services)');
    const cleared: Record<string, PassengerServiceSelection> = {};
    Object.keys(state.passengerSelections).forEach(passengerId => {
      cleared[passengerId] = {
        passengerId,
        seats: state.passengerSelections[passengerId]?.seats
      };
    });
    return { passengerSelections: cleared };
  }),

  setServicesConfirmedInCart: (confirmed) => {
    console.log(`🛒 Setting servicesConfirmedInCart to: ${confirmed}`);
    set({ servicesConfirmedInCart: confirmed });
  },

  setIsSubmitting: (submitting) => set({ isSubmitting: submitting }),
  
  markServiceTypeAsDeletedFromCart: (passengerId, serviceType) => {
    const { deletedFromCartServices } = get();
    const updatedDeleted = {
      ...deletedFromCartServices,
      [passengerId]: {
        ...deletedFromCartServices[passengerId],
        [serviceType]: true
      }
    };
    console.log(`🏷️ MARKED: ${serviceType} deleted from cart for passenger ${passengerId}`);
    set({ deletedFromCartServices: updatedDeleted });
  },
  
  isServiceTypeDeletedFromCart: (passengerId, serviceType) => {
    const { deletedFromCartServices } = get();
    const isDeleted = deletedFromCartServices[passengerId]?.[serviceType] || false;
    console.log(`🔍 CHECK: ${serviceType} deleted from cart for passenger ${passengerId}? ${isDeleted}`);
    return isDeleted;
  },
  
  clearDeletedFromCartFlag: (passengerId, serviceType) => {
    const { deletedFromCartServices } = get();
    const updatedDeleted = {
      ...deletedFromCartServices,
      [passengerId]: {
        ...deletedFromCartServices[passengerId],
        [serviceType]: false
      }
    };
    console.log(`🧽 CLEARED: deleted flag for ${serviceType} - passenger ${passengerId}`);
    set({ deletedFromCartServices: updatedDeleted });
  },
}));
