import { create } from "zustand";
import { useGlobalStore } from "@/common/store/globalStore";
import type { SeatMapResponse } from "@/services/seatMap/api.models";
import { SeatPrice, SeatPriceCollection, createSeatPrice, extractSeatPrice } from './subModels/seatModels';

// Cache configuration
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes in milliseconds

export type CachedSeatMapData = {
  data: SeatMapResponse; // This uses the API SeatMapResponse type
  timestamp: number;
  flightId: string;
  departureLocationCode: string;
  arrivalLocationCode: string;
};
 
export type TravelerPrice = {
  base: number;
  total: number;
  currencyCode: string;
  totalTaxes: number;
  discount?: {
    originalTotal: number;
    discountCode: string;
  };
};
 
export type Traveler = {
  id: string;
  seatAvailabilityStatus: string;
  seatCharacteristicsCodes: string[];
  prices: TravelerPrice;
};
 
export type Coordinates = {
  X: number;
  y: number;
};
 
export type Seat = {
  cabin: string;
  seatNumber: string;
  travelers: Traveler[];
  coordinates: Coordinates;
};
 
export type Deck = {
  deckType: string;
  deckDimensions: any;
  width: number;
  length: number;
  exitRowsX: number[];
  seats?: Seat[];
};
 
export type CheapestSeat = {
  cabin: string;
  seatNumber: string;
  travelers: Traveler[];
  coordinates: Coordinates;
};
 
export type FirstAvailableSeat = {
  seatNumber: string;
  x: number;
};
 
export type Seatmap = {
  computedCoordinates: boolean;
  decks: Deck[];
  firstAvailableSeat: FirstAvailableSeat;
  cheapestSeat: CheapestSeat;
  facilities: { code: string }[];
  column?: string;
  row?: string;
  position?: string;
  seats: Seat[];
};
 
export type FlightInfo = {
  marketingAirlineCode: string;
  marketingFlightNumber: string;
  departure: { locationCode: string };
  arrival: { locationCode: string };
  aircraftCode: string;
  aircraftConfigurationVersion: string;
  cabin: string;
};
 
// Bound seat selection structure
export type BoundSeatSelection = {
  boundIndex: number;
  segments: Array<{
    flightId: string;
    departureLocationCode: string;
    arrivalLocationCode: string;
    seats: Array<{
      Id: string;
      seatNumber: string;
      traveler: any[];
      price?: number;
      flightId?: string;
    }>;
  }>;
};

export interface SeatMapStore {
  seatMapData: SeatMapResponse | null;
 
  flight: FlightInfo | null;
  seatmaps: Seatmap[];
 
  seatsByRow: Record<string, Seat[]>;
 
  cheapestSeat: CheapestSeat | null;
  firstAvailableSeat: FirstAvailableSeat | null;

  travelers: Traveler[];
 
  loading: boolean;
  error: string | null;

  // Cache for seat map data by flight ID
  seatMapCache: Record<string, CachedSeatMapData>;

  // Enhanced seat selection state - now supports per-leg per-passenger mapping
  selectedSeats: Record<string, Record<string, {
    seatNumber: string;
    price: number;
    flightId?: string;
    departureLocationCode?: string;
    arrivalLocationCode?: string;
    seatVariant?:string;
    travelers?: Traveler[];
  }>>; // Structure: selectedSeats[passengerId][legId] = { seatNumber, price, legId, flightId, departureLocationCode, arrivalLocationCode, travelers }
  
  // Confirmed seats (updated only after successful API call)
  confirmedSeats: Record<string, Record<string, {
    id?: string; // Seat ID returned from addSeatsAndServices API
    seatNumber: string;
    price: number;
    flightId?: string;
    departureLocationCode?: string;
    arrivalLocationCode?: string;
    seatVariant?: string;
    seatCharacteristics?: any[];
    isExempted?: boolean;
    isChargeable?: boolean;
    travelers?: Traveler[];
  }>>; // Same structure as selectedSeats but only updated after API confirmation and includes seat ID
  
  // Update selected seats (for passengers with confirmed seats who want to change their selection)
  updateSelectedSeats: Record<string, Record<string, {
    seatNumber: string;
    price: number;
    flightId?: string;
    departureLocationCode?: string;
    arrivalLocationCode?: string;
    seatVariant?: string;
    travelers?: Traveler[];
  }>>; // Structure: updateSelectedSeats[passengerId][legId] = { seatNumber, price, legId, flightId, departureLocationCode, arrivalLocationCode, travelers }
  
  // SeatPrice model collection for storing selected seat pricing details
  seatPrices: SeatPriceCollection;
  
  // Bound-specific seat selections in the required structure
  boundSeatSelections: BoundSeatSelection[];
  
  selectedFlightLeg: number;
  selectedPassenger: string;
  activeSegmentIndex: number;
  activeBoundIndex: number;
  setSeatMapData: (data: any) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string) => void;
  clearSeatMap: () => void;
  clearAllSelectedSeats: () => void;
  setSelectedSeat: (passengerId: string, seatNumber: string, price: number, flightId: string, departureLocationCode?: string, arrivalLocationCode?: string, seatVariant?: string, travelers?: Traveler[]) => void;
  removeSelectedSeat: (passengerId: string, flightId?: string) => void;
  removeSelectedSeatbyFlight : (flightId:string)=>void;
  setConfirmedSeats: (seats: Record<string, Record<string, any>>, apiResponse?: any) => void;
  setUpdateSelectedSeat: (passengerId: string, seatNumber: string, price: number, flightId: string, departureLocationCode?: string, arrivalLocationCode?: string, seatVariant?: string, travelers?: Traveler[]) => void;
  removeUpdateSelectedSeat: (passengerId: string, flightId?: string) => void;
  clearUpdateSelectedSeats: () => void;
  setSelectedFlightLeg: (leg: number) => void;
  setActiveSegmentIndex: (index: number) => void;
  setActiveBoundIndex:(index:number)=>void;
  getSelectedSeatsByBound: (bound: number) => Record<string, { seatNumber: string; price: number; passengerId: string }>;
  getSelectedSeatsByFlight: (flightId: string) => Record<string, { seatNumber: string; price: number; flightId: string }>;
  getPassengerTotalPrice: (passengerId: string) => number;
  getPassengerSelectedFlightsCount: (passengerId: string) => number;
  setSelectedPassenger: (passengerId: string) => void;
  toggleSeatSelection: (passengerId: string, seatId: string) => void;
  getCurrentFlightId: () => string;
  
  // SeatPrice model methods
  addSeatPrice: (passengerId: string, flightId: string, seatNumber: string, price: number, currencyCode: string) => void;
  removeSeatPrice: (passengerId: string) => void;
  getSeatPrice: (passengerId: string) => SeatPrice | null;
  clearAllSeatPrices: () => void;
  // Cache-related methods
  getCachedSeatMap: (flightId: string, departureCode?: string, arrivalCode?: string) => CachedSeatMapData | null;
  setCachedSeatMap: (flightId: string, data: SeatMapResponse, departureCode?: string, arrivalCode?: string) => void;
  isCacheValid: (flightId: string, departureCode?: string, arrivalCode?: string) => boolean;
  clearExpiredCache: () => void;
  
  // Bound seat selection methods
  updateBoundSeatSelections: () => void;
  getBoundSeatSelections: () => BoundSeatSelection[];
  getPassengerSeatCountForBound: (passengerId: string, boundIndex: number) => number;
  
  // Confirmed seat ID retrieval methods
  getConfirmedSeatId: (passengerId: string, flightId: string) => string | null;
  getAllConfirmedSeatIds: () => Record<string, Record<string, string>>;
  removeConfirmedSeat: (passengerId: string, flightId: string) => void;
  removeConfirmedSeatById: (seatId: string) => void;
  
  // Reset methods for search/order changes
  resetStoreForNewSearch: () => void;
  resetStoreForOrderCreation: () => void;
  resetAllStoreData: () => void;
  
  // Get location codes for API calls
  getLocationCodes: (flightId: string, departureCode?: string, arrivalCode?: string) => { departureLocationCode: string; arrivalLocationCode: string } | null;
}
 
 
export const useSeatMapStore = create<SeatMapStore>((set, get) => ({
  seatMapData: null,
  selectedPassenger: "",
  flight: null,
  seatmaps: [],
  seatsByRow: {},
 
  cheapestSeat: null,
  firstAvailableSeat: null,
  travelers: [],
  loading: false,
  error: null,

  // Cache for seat map data
  seatMapCache: {},
  
  // SeatPrice collection initialization
  seatPrices: {},

  // Additional state from seat-service-store
  selectedSeats: {},
  confirmedSeats: {},
  updateSelectedSeats: {},
  selectedFlightLeg: 0,
  activeSegmentIndex: 0,
  activeBoundIndex:0,
  
  // Bound-specific seat selections
  boundSeatSelections: [],
 
  setSeatMapData: (data: any) => {
    try {
      set({ loading: true });
 
      const seatMapResponse = data?.data ? data : { data: data };
      const seatMapData = seatMapResponse?.data;
      
      if (!seatMapData) {
        set({ loading: false, error: "Seat map data missing" });
        return;
      }
      
      const flight: FlightInfo = seatMapData.flight;
      const seatmaps: Seatmap[] = JSON.parse(JSON.stringify(seatMapData.seatmaps || []));
 
      const seatsByRow: Record<string, Seat[]> = {};
 
      seatmaps.forEach((map) => {
        const seats = map.decks?.[0]?.seats || map.seats || [];
        
        seats.forEach((seat: any) => {
          const row = seat.coordinates?.y?.toString() || seat.row?.toString();
          if (row && !seatsByRow[row]) seatsByRow[row] = [];
          if (row) {
            const seatCopy = {
              ...seat,
              travelers: seat.travelers?.map((traveler: any) => ({ ...traveler })) || []
            };
            seatsByRow[row].push(seatCopy);
          }
        });
      });
 
      set({
        seatMapData: seatMapResponse,
        flight,
        seatmaps,
        seatsByRow,
        cheapestSeat: seatmaps[0]?.cheapestSeat ?? null,
        firstAvailableSeat: seatmaps[0]?.firstAvailableSeat ?? null,
        travelers: seatMapData.travelers || [],
        loading: false,
        error: null,
      });

    } catch (err) {
      console.error('Failed to parse seat map:', err);
      set({
        error: "Failed to parse seat map",
        loading: false,
      });
    }
  },
  
  setSelectedPassenger: (passengerId) => set({ selectedPassenger: passengerId }),

  // Toggle seat selection (select if not selected, unselect if already selected)
  // Note: This method is kept for backward compatibility but may not work perfectly with multi-leg
  toggleSeatSelection: (passengerId: string, seatId: string) =>
    set((state) => {
      // For backward compatibility, we'll work with the current flight
      const currentFlightId = get().getCurrentFlightId();
      const currentPassengerSeats = state.selectedSeats[passengerId] || {};
      const currentSeat = currentPassengerSeats[currentFlightId];
      
      if (currentSeat && currentSeat.seatNumber === seatId) {
        // Unselect if the same seat is clicked for current flight
        const updatedPassengerSeats = { ...currentPassengerSeats };
        delete updatedPassengerSeats[currentFlightId];
        
        if (Object.keys(updatedPassengerSeats).length === 0) {
          const { [passengerId]: removed, ...remainingSeats } = state.selectedSeats;
          return { selectedSeats: remainingSeats };
        } else {
          return {
            selectedSeats: {
              ...state.selectedSeats,
              [passengerId]: updatedPassengerSeats,
            },
          };
        }
      } else {
        // This method doesn't have price info, so we'll use a default
        const defaultPrice = 0;
        return {
          selectedSeats: {
            ...state.selectedSeats,
            [passengerId]: {
              ...currentPassengerSeats,
              [currentFlightId]: {
                seatNumber: seatId,
                price: defaultPrice,
                flightId: currentFlightId,
              },
            },
          },
        };
      }
    }),

  setLoading: (loading: boolean) => set({ loading }),
  
  setError: (error: string) => set({ error, loading: false }),
 
  clearSeatMap: () => {
    set({
      seatMapData: null,
      flight: null,
      seatmaps: [],
      seatsByRow: {},
      cheapestSeat: null,
      firstAvailableSeat: null,
      travelers: [],
      loading: false,
      error: null,
      selectedFlightLeg: 0,
      // Clear selections when clearing seat map
      selectedSeats: {},
      boundSeatSelections: [],
      seatPrices: {},
      activeSegmentIndex: 0,
      updateSelectedSeats:{},
    });
  },
  clearUpdateSelectedSeats:() =>{
    set({
      updateSelectedSeats: {},
    })
  },
  clearAllSelectedSeats: () => {
    set({ selectedSeats: {}, boundSeatSelections: [], updateSelectedSeats: {} });
    // Also clear all seat prices
    get().clearAllSeatPrices();
  },
  

  setSelectedSeat: (passengerId: string, seatNumber: string, price: number, flightId: string, departureLocationCode?: string, arrivalLocationCode?: string, seatVariant?: string, travelers?: Traveler[]) => {
    set((state) => {
      const newSelectedSeats = {
        ...state.selectedSeats,
        [passengerId]: {
          ...state.selectedSeats[passengerId],
          [flightId]: {
            seatNumber,
            price,
            flightId,
            departureLocationCode,
            arrivalLocationCode,
            seatVariant,
            travelers,
          },
        },
      };
      
      return { selectedSeats: newSelectedSeats };
    });
    
    // Also add to SeatPrice model - using flight info from current state
    const currentState = get();
    
    // Extract currency code from seatmaps data if available
    let currencyCode = 'USD'; // Default fallback
    if (currentState.seatmaps && currentState.seatmaps.length > 0) {
      const seatmap = currentState.seatmaps[0];
      if (seatmap.decks && seatmap.decks.length > 0) {
        const deck = seatmap.decks[0];
        if (deck.seats && deck.seats.length > 0) {
          const seat = deck.seats.find((s: any) => s.travelers && s.travelers.length > 0);
          if (seat && seat.travelers[0]?.prices) {
            currencyCode = seat.travelers[0].prices.currencyCode || 'USD';
          }
        }
      }
    }
    
    // Store in SeatPrice model with flight-specific key
    const seatPriceKey = `${passengerId}_${flightId}`;
    get().addSeatPrice(seatPriceKey, flightId, seatNumber, price, currencyCode);
    
    // Update bound seat selections
    get().updateBoundSeatSelections();
  },

  removeSelectedSeat: (passengerId: string, flightId?: string) => {
    set((state) => {
      const newSelectedSeats = { ...state.selectedSeats };
      
      if (flightId) {
        // Remove seat for specific flight
        if (newSelectedSeats[passengerId]) {
          const passengerSeats = { ...newSelectedSeats[passengerId] };
          delete passengerSeats[flightId];
          
          if (Object.keys(passengerSeats).length === 0) {
            delete newSelectedSeats[passengerId];
          } else {
            newSelectedSeats[passengerId] = passengerSeats;
          }
        }
      } else {
        // Remove all seats for passenger
        delete newSelectedSeats[passengerId];
      }
      
      return { selectedSeats: newSelectedSeats };
    });
    
    if (flightId) {
      // Remove from SeatPrice model with flight-specific key
      const seatPriceKey = `${passengerId}_${flightId}`;
      get().removeSeatPrice(seatPriceKey);
    } else {
      // Remove all SeatPrices for this passenger across all flights
      const state = get();
      Object.keys(state.seatPrices).forEach(key => {
        if (key.startsWith(`${passengerId}_`)) {
          get().removeSeatPrice(key);
        }
      });
    }
    
    // Update bound seat selections
    get().updateBoundSeatSelections();
  },

  removeSelectedSeatbyFlight:(flightId:string)=>{
    set((state) => {
      const newSelectedSeats = { ...state.selectedSeats };
      const newUpdateSelectedSeats = { ...state.updateSelectedSeats };
      
      // Remove the flightId from all passengers in selectedSeats
      Object.keys(newSelectedSeats).forEach(passengerId => {
        if (newSelectedSeats[passengerId] && newSelectedSeats[passengerId][flightId]) {
          const passengerSeats = { ...newSelectedSeats[passengerId] };
          delete passengerSeats[flightId];
          
          if (Object.keys(passengerSeats).length === 0) {
            delete newSelectedSeats[passengerId];
          } else {
            newSelectedSeats[passengerId] = passengerSeats;
          }
        }
      });
      
      // Remove the flightId from all passengers in updateSelectedSeats
      Object.keys(newUpdateSelectedSeats).forEach(passengerId => {
        if (newUpdateSelectedSeats[passengerId] && newUpdateSelectedSeats[passengerId][flightId]) {
          const passengerSeats = { ...newUpdateSelectedSeats[passengerId] };
          delete passengerSeats[flightId];
          
          if (Object.keys(passengerSeats).length === 0) {
            delete newUpdateSelectedSeats[passengerId];
          } else {
            newUpdateSelectedSeats[passengerId] = passengerSeats;
          }
        }
      });
      
      return { 
        selectedSeats: newSelectedSeats,
        updateSelectedSeats: newUpdateSelectedSeats 
      };
    });
    
    // Remove seat prices for this flight from all passengers
    const state = get();
    Object.keys(state.seatPrices).forEach(key => {
      if (key.endsWith(`_${flightId}`)) {
        get().removeSeatPrice(key);
      }
    });
    
    // Update bound seat selections
    get().updateBoundSeatSelections();
  },

  setConfirmedSeats: (seats: Record<string, Record<string, any>>, apiResponse?: any) => {
    // If we have an API response from addSeat, extract seat IDs from it
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      console.log('🎯 Extracting seat IDs from addSeat API response');
      
      const confirmedSeatsWithIds: Record<string, Record<string, any>> = {};
      
      // Process each seat group from the API response
      apiResponse.data.forEach((seatGroup: any) => {
        const seatId = seatGroup.id; // Extract seat ID from API response
        const flightId = seatGroup.flightId;
        
        if (seatGroup.seat && Array.isArray(seatGroup.seat)) {
          seatGroup.seat.forEach((seatInfo: any) => {
            const travelerId = seatInfo.travelerId;
            const seatNumber = seatInfo.seatNumber;
            
            // Find matching seat data from the selected seats to get price and other info
            const selectedSeatData = seats[travelerId]?.[flightId];
            
            if (!confirmedSeatsWithIds[travelerId]) {
              confirmedSeatsWithIds[travelerId] = {};
            }
            
            confirmedSeatsWithIds[travelerId][flightId] = {
              id: seatId, // Store the actual seat ID from API response
              seatNumber: seatNumber,
              price: selectedSeatData?.price || 0,
              flightId: flightId,
              departureLocationCode: selectedSeatData?.departureLocationCode,
              arrivalLocationCode: selectedSeatData?.arrivalLocationCode,
              seatVariant: selectedSeatData?.seatVariant,
              seatCharacteristics: seatInfo.seatCharacteristics,
              isExempted: seatInfo.isExempted,
              isChargeable: seatInfo.isChargeable,
              travelers: selectedSeatData?.travelers
            };
            
            console.log(`✅ Confirmed seat for traveler ${travelerId}, flight ${flightId}: ${seatNumber} with ID: ${seatId}`);
          });
        }
      });
      
      set({ confirmedSeats: confirmedSeatsWithIds });
      console.log('✅ Confirmed seats updated with API seat IDs:', confirmedSeatsWithIds);
    } else {
      // Fallback to previous behavior if no API response provided
      set({ confirmedSeats: seats });
      console.log('✅ Confirmed seats updated (legacy mode):', seats);
    }
  },

  setUpdateSelectedSeat: (passengerId: string, seatNumber: string, price: number, flightId: string, departureLocationCode?: string, arrivalLocationCode?: string, seatVariant?: string, travelers?: Traveler[]) => {
    set((state) => {
      const newUpdateSelectedSeats = {
        ...state.updateSelectedSeats,
        [passengerId]: {
          ...state.updateSelectedSeats[passengerId],
          [flightId]: {
            seatNumber,
            price,
            flightId,
            departureLocationCode,
            arrivalLocationCode,
            seatVariant,
            travelers,
          },
        },
      };
      
      return { updateSelectedSeats: newUpdateSelectedSeats };
    });
    
    // Also add to SeatPrice model - using flight info from current state
    const currentState = get();
    
    // Extract currency code from seatmaps data if available
    let currencyCode = 'USD'; // Default fallback
    if (currentState.seatmaps && currentState.seatmaps.length > 0) {
      const seatmap = currentState.seatmaps[0];
      if (seatmap.decks && seatmap.decks.length > 0) {
        const deck = seatmap.decks[0];
        if (deck.seats && deck.seats.length > 0) {
          const seat = deck.seats.find((s: any) => s.travelers && s.travelers.length > 0);
          if (seat && seat.travelers[0]?.prices) {
            currencyCode = seat.travelers[0].prices.currencyCode || 'USD';
          }
        }
      }
    }
    
    // Store in SeatPrice model with flight-specific key for update seats
    const seatPriceKey = `update_${passengerId}_${flightId}`;
    get().addSeatPrice(seatPriceKey, flightId, seatNumber, price, currencyCode);
  },

  removeUpdateSelectedSeat: (passengerId: string, flightId?: string) => {
    set((state) => {
      const newUpdateSelectedSeats = { ...state.updateSelectedSeats };
      
      if (flightId) {
        // Remove seat for specific flight
        if (newUpdateSelectedSeats[passengerId]) {
          const passengerSeats = { ...newUpdateSelectedSeats[passengerId] };
          delete passengerSeats[flightId];
          
          if (Object.keys(passengerSeats).length === 0) {
            delete newUpdateSelectedSeats[passengerId];
          } else {
            newUpdateSelectedSeats[passengerId] = passengerSeats;
          }
        }
      } else {
        // Remove all seats for passenger
        delete newUpdateSelectedSeats[passengerId];
      }
      
      return { updateSelectedSeats: newUpdateSelectedSeats };
    });
    
    if (flightId) {
      // Remove from SeatPrice model with flight-specific key for update seats
      const seatPriceKey = `update_${passengerId}_${flightId}`;
      get().removeSeatPrice(seatPriceKey);
    } else {
      // Remove all update SeatPrices for this passenger across all flights
      const state = get();
      Object.keys(state.seatPrices).forEach(key => {
        if (key.startsWith(`update_${passengerId}_`)) {
          get().removeSeatPrice(key);
        }
      });
    }
  },

  setSelectedFlightLeg: (leg: number) => {
    set({ selectedFlightLeg: leg });
  },

  setActiveSegmentIndex: (index: number) => {
    set({ activeSegmentIndex: index });
  },

  setActiveBoundIndex:(index:number)=>{
    set({activeBoundIndex:index});
  },

  getSelectedSeatsByBound: (bound: number) => {
    const state = get();
    const seatsByBound: Record<string, { seatNumber: string; price: number; passengerId: string }> = {};
    
    Object.entries(state.selectedSeats).forEach(([passengerId, passengerSeats]) => {
      Object.entries(passengerSeats).forEach(([legId, seatData]) => {
        
        // Extract bound index from flightId (e.g., "flight1-0" -> bound 1)
        const boundMatch = legId.match(/^flight(\d+)/);
        const seatBoundIndex = boundMatch ? parseInt(boundMatch[1]) : 1;
        
        if (seatBoundIndex === bound) {
          // Only add if this seat belongs to the requested bound
          if (!seatsByBound[passengerId]) {
            seatsByBound[passengerId] = {
              seatNumber: seatData.seatNumber,
              price: seatData.price,
              passengerId: passengerId,
            };
          }
        }
      });
    });
    
    return seatsByBound;
  },

  getSelectedSeatsByLeg: (flightId: string) => {
    const state = get();
    const seatsByLeg: Record<string, { seatNumber: string; price: number; flightId: string }> = {};
    
    Object.entries(state.selectedSeats).forEach(([passengerId, passengerSeats]) => {
      if (passengerSeats[flightId]) {
        seatsByLeg[passengerId] = {
          seatNumber: passengerSeats[flightId].seatNumber,
          price: passengerSeats[flightId].price,
          flightId: passengerSeats[flightId].flightId,
        };
      }
    });
    
    return seatsByLeg;
  },

  // Cache-related methods
  getCachedSeatMap: (flightId: string, departureCode?: string, arrivalCode?: string) => {
    const state = get();
    
    // Try new cache key format first (with route info)
    if (departureCode && arrivalCode) {
      const cacheKey = `${flightId}_${departureCode}_${arrivalCode}`;
      const cached = state.seatMapCache[cacheKey];
      if (cached) {
        const now = Date.now();
        const isValid = (now - cached.timestamp) < CACHE_TTL;
        
        if (!isValid) {
          // Remove expired cache
          const newCache = { ...state.seatMapCache };
          delete newCache[cacheKey];
          set({ seatMapCache: newCache });
          return null;
        }
        
        return cached;
      }
    }
    
    // Fallback to old cache key format (flightId only) for backward compatibility
    const cached = state.seatMapCache[flightId];
    if (!cached) {
      return null;
    }

    const now = Date.now();
    const isValid = (now - cached.timestamp) < CACHE_TTL;
    
    if (!isValid) {
      // Remove expired cache
      const newCache = { ...state.seatMapCache };
      delete newCache[flightId];
      set({ seatMapCache: newCache });
      return null;
    }

    return cached;
  },

  setCachedSeatMap: (flightId: string, data: SeatMapResponse, departureCode?: string, arrivalCode?: string) => {
    // Use provided location codes or extract from flight data as fallback
    const departureLocationCode = departureCode || data.data?.flight?.departure?.locationCode || '';
    const arrivalLocationCode = arrivalCode || data.data?.flight?.arrival?.locationCode || '';
    
    // Create unique cache key that includes route information to handle same flightId with different routes
    const cacheKey = `${flightId}_${departureLocationCode}_${arrivalLocationCode}`;
    
    set((state) => ({
      seatMapCache: {
        ...state.seatMapCache,
        [cacheKey]: {
          data,
          timestamp: Date.now(),
          flightId,
          departureLocationCode,
          arrivalLocationCode,
        },
      },
    }));
  },

  // Get stored location codes for next API call
  getLocationCodes: (flightId: string, departureCode?: string, arrivalCode?: string) => {
    const cached = get().getCachedSeatMap(flightId, departureCode, arrivalCode);
    return cached ? {
      departureLocationCode: cached.departureLocationCode,
      arrivalLocationCode: cached.arrivalLocationCode
    } : null;
  },

  isCacheValid: (flightId: string, departureCode?: string, arrivalCode?: string) => {
    const state = get();
    
    // Try new cache key format first
    if (departureCode && arrivalCode) {
      const cacheKey = `${flightId}_${departureCode}_${arrivalCode}`;
      const cached = state.seatMapCache[cacheKey];
      if (cached) {
        const now = Date.now();
        return (now - cached.timestamp) < CACHE_TTL;
      }
    }
    
    // Fallback to old format
    const cached = state.seatMapCache[flightId];
    if (!cached) return false;
    
    const now = Date.now();
    return (now - cached.timestamp) < CACHE_TTL;
  },

  clearExpiredCache: () => {
    const state = get();
    const now = Date.now();
    const newCache: Record<string, CachedSeatMapData> = {};
    let hasExpiredItems = false;
    
    Object.entries(state.seatMapCache).forEach(([flightId, cached]) => {
      if ((now - cached.timestamp) < CACHE_TTL) {
        newCache[flightId] = cached;
      } else {
        hasExpiredItems = true;
      }
    });
    
    // Only update the cache if there were actually expired items
    if (hasExpiredItems) {
      set({ seatMapCache: newCache });
    }
  },

  // SeatPrice model methods
  addSeatPrice: (passengerId: string, flightId: string, seatNumber: string, price: number, currencyCode: string) => {
    const seatPrice = createSeatPrice(passengerId, flightId, seatNumber, price, currencyCode);
    
    set((state) => ({
      seatPrices: {
        ...state.seatPrices,
        [passengerId]: seatPrice
      }
    }));
  },

  removeSeatPrice: (passengerId: string) => {
    set((state) => {
      const newSeatPrices = { ...state.seatPrices };
      delete newSeatPrices[passengerId];
      return { seatPrices: newSeatPrices };
    });
  },

  getSeatPrice: (passengerId: string) => {
    const state = get();
    return state.seatPrices[passengerId] || null;
  },

  clearAllSeatPrices: () => {
    set({ seatPrices: {} });
  },

  // New methods for multi-flight support
  getSelectedSeatsByFlight: (flightId: string) => {
    const state = get();
    const seatsByFlight: Record<string, { seatNumber: string; price: number; flightId: string }> = {};
    
    Object.entries(state.selectedSeats).forEach(([passengerId, passengerSeats]) => {
      if (passengerSeats[flightId]) {
        seatsByFlight[passengerId] = passengerSeats[flightId];
      }
    });
    
    return seatsByFlight;
  },

  getPassengerTotalPrice: (passengerId: string) => {
    const state = get();
    let totalPrice = 0;
    
    if (state.selectedSeats[passengerId]) {
      Object.values(state.selectedSeats[passengerId]).forEach(seatData => {
        totalPrice += seatData.price;
      });
    }
    
    return totalPrice;
  },

  getPassengerSelectedFlightsCount: (passengerId: string) => {
    const state = get();
    return state.selectedSeats[passengerId] ? Object.keys(state.selectedSeats[passengerId]).length : 0;
  },

  getCurrentFlightId: () => {
    const state = get();
    // Generate current flight ID based on selected flight leg
    // Use bound-aware flight ID generation
    const boundIndex = Math.floor(state.selectedFlightLeg / 2) + 1; // Assuming 2 flights per bound
    const flightIndex = state.selectedFlightLeg % 2;
    return `flight${boundIndex}-${flightIndex}`;
  },
  
  // Update bound seat selections whenever seat selections change
  updateBoundSeatSelections: () => {
    const state = get();
    const boundSelections: BoundSeatSelection[] = [];
    
    // Group selected seats by bound
    const seatsByBound: Record<number, Record<string, Array<{flightId: string, seatNumber: string, price: number, departureLocationCode?: string, arrivalLocationCode?: string}>>> = {};
    
    // Process all selected seats and group them by bound
    Object.entries(state.selectedSeats).forEach(([passengerId, passengerSeats]) => {
      Object.entries(passengerSeats).forEach(([flightId, seatInfo]) => {
        // Extract bound index from flightId (e.g., "flight1-0" -> bound 1, "flight2-1" -> bound 2)
        const boundMatch = flightId.match(/^flight(\d+)/);
        const boundIndex = boundMatch ? parseInt(boundMatch[1]) : 1;
        
        if (!seatsByBound[boundIndex]) {
          seatsByBound[boundIndex] = {};
        }
        if (!seatsByBound[boundIndex][passengerId]) {
          seatsByBound[boundIndex][passengerId] = [];
        }
        
        seatsByBound[boundIndex][passengerId].push({
          flightId,
          seatNumber: seatInfo.seatNumber,
          price: seatInfo.price,
          departureLocationCode: seatInfo.departureLocationCode,
          arrivalLocationCode: seatInfo.arrivalLocationCode
        });
      });
    });
    
    // Convert to required structure
    Object.entries(seatsByBound).forEach(([boundIndex, boundSeats]) => {
      const bound: BoundSeatSelection = {
        boundIndex: parseInt(boundIndex),
        segments: []
      };
      
      // Group seats by unique flight identifier to handle same flightId with different routes
      const seatsByFlight: Record<string, {
        flightId: string;
        departureLocationCode: string;
        arrivalLocationCode: string;
        seats: Array<{Id: string, seatNumber: string, traveler: any[], price?: number, flightId?: string}>
      }> = {};
      
      Object.entries(boundSeats).forEach(([passengerId, passengerSeatList]) => {
        passengerSeatList.forEach(seatInfo => {
          const flightId = seatInfo.flightId || 'unknown-flight';
          
          if (!seatsByFlight[flightId]) {
            // Initialize flight with empty location codes - will be populated below
            seatsByFlight[flightId] = {
              flightId,
              departureLocationCode: '',
              arrivalLocationCode: '',
              seats: []
            };
          }
          
          // Get traveler data from seatmaps if available
          let travelerData: any[] = [];
          if (state.seatmaps && state.seatmaps.length > 0) {
            const seatData = state.seatmaps[0]?.decks?.[0]?.seats?.find(
              (seat: any) => seat.seatNumber === seatInfo.seatNumber
            );
            travelerData = seatData?.travelers || [];
          }
          
          seatsByFlight[flightId].seats.push({
            Id: passengerId,
            seatNumber: seatInfo.seatNumber,
            traveler: travelerData,
            price: seatInfo.price,
            flightId: seatInfo.flightId
          });
        });
      });
      
      // Now populate location codes for each flight and create segments
      Object.entries(seatsByFlight).forEach(([flightId, flightData]) => {
        const { seats } = flightData;
        let departureLocationCode = '';
        let arrivalLocationCode = '';
        
        // Get location codes from the first seat selection for this flight (all seats in same flight should have same route)
        if (seats.length > 0) {
          // Find the seat selection data to get the location codes
          const seatWithLocationInfo = Object.entries(state.selectedSeats).find(([passengerId, passengerSeats]) => {
            const seatForFlight = passengerSeats[flightId];
            return seatForFlight && (seatForFlight.departureLocationCode || seatForFlight.arrivalLocationCode);
          });
          
          if (seatWithLocationInfo) {
            const seatData = seatWithLocationInfo[1][flightId];
            departureLocationCode = seatData.departureLocationCode || '';
            arrivalLocationCode = seatData.arrivalLocationCode || '';
          } else {
            // Fallback: try to find in cache using the specific route
            const cacheKey = `${flightId}_${departureLocationCode}_${arrivalLocationCode}`;
            const cachedData = state.seatMapCache[cacheKey];
            if (cachedData) {
              departureLocationCode = cachedData.departureLocationCode;
              arrivalLocationCode = cachedData.arrivalLocationCode;
            } else {
              // Final fallback to current flight data
              if (state.flight) {
                departureLocationCode = state.flight.departure?.locationCode || '';
                arrivalLocationCode = state.flight.arrival?.locationCode || '';
              }
            }
          }
        }
        
        // Update the flight data with location codes
        seatsByFlight[flightId].departureLocationCode = departureLocationCode;
        seatsByFlight[flightId].arrivalLocationCode = arrivalLocationCode;
        
        bound.segments.push({
          flightId,
          departureLocationCode,
          arrivalLocationCode,
          seats
        });
      });
      
      boundSelections.push(bound);
    });
    
    // Sort by boundIndex
    boundSelections.sort((a, b) => a.boundIndex - b.boundIndex);
    
    set({ boundSeatSelections: boundSelections });
  },
  
  getBoundSeatSelections: () => {
    return get().boundSeatSelections;
  },
  
  getPassengerSeatCountForBound: (passengerId: string, boundIndex: number) => {
    const state = get();
    let count = 0;
    
    // Count seats for this passenger in the specific bound
    Object.entries(state.selectedSeats[passengerId] || {}).forEach(([flightId, seatInfo]) => {
      // Extract bound index from flightId
      const boundMatch = flightId.match(/^flight(\d+)/);
      const seatBoundIndex = boundMatch ? parseInt(boundMatch[1]) : 1;
      
      if (seatBoundIndex === boundIndex) {
        count++;
      }
    });
    
    return count;
  },
  
  // Confirmed seat ID retrieval methods
  getConfirmedSeatId: (passengerId: string, flightId: string) => {
    const state = get();
    return state.confirmedSeats[passengerId]?.[flightId]?.id || null;
  },

  getAllConfirmedSeatIds: () => {
    const state = get();
    const seatIds: Record<string, Record<string, string>> = {};
    
    Object.entries(state.confirmedSeats).forEach(([passengerId, passengerSeats]) => {
      Object.entries(passengerSeats).forEach(([flightId, seatData]) => {
        if (seatData.id) {
          if (!seatIds[passengerId]) {
            seatIds[passengerId] = {};
          }
          seatIds[passengerId][flightId] = seatData.id;
        }
      });
    });
    
    return seatIds;
  },

  removeConfirmedSeat: (passengerId: string, flightId: string) => {
    set((state) => {
      const newConfirmedSeats = { ...state.confirmedSeats };
      
      if (newConfirmedSeats[passengerId]) {
        const passengerSeats = { ...newConfirmedSeats[passengerId] };
        delete passengerSeats[flightId];
        
        if (Object.keys(passengerSeats).length === 0) {
          delete newConfirmedSeats[passengerId];
        } else {
          newConfirmedSeats[passengerId] = passengerSeats;
        }
      }
      
      return { confirmedSeats: newConfirmedSeats };
    });
  },

  removeConfirmedSeatById: (seatId: string) => {
    set((state) => {
      const newConfirmedSeats = { ...state.confirmedSeats };
      
      Object.entries(newConfirmedSeats).forEach(([passengerId, passengerSeats]) => {
        Object.entries(passengerSeats).forEach(([flightId, seatData]) => {
          if (seatData.id === seatId) {
            const updatedPassengerSeats = { ...passengerSeats };
            delete updatedPassengerSeats[flightId];
            
            if (Object.keys(updatedPassengerSeats).length === 0) {
              delete newConfirmedSeats[passengerId];
            } else {
              newConfirmedSeats[passengerId] = updatedPassengerSeats;
            }
          }
        });
      });
      
      return { confirmedSeats: newConfirmedSeats };
    });
  },
  
  // Reset methods for different scenarios
  resetStoreForNewSearch: () => {
    set({
      // Clear all seat map data
      seatMapData: null,
      flight: null,
      seatmaps: [],
      seatsByRow: {},
      cheapestSeat: null,
      firstAvailableSeat: null,
      travelers: [],
      
      // Clear all selections and user data
      selectedSeats: {},
      updateSelectedSeats: {},
      boundSeatSelections: [],
      seatPrices: {},
      selectedPassenger: '',
      selectedFlightLeg: 0,
      activeSegmentIndex: 0,
      activeBoundIndex:0,
      // Clear cache (new search might have different routes)
      seatMapCache: {},
      confirmedSeats:{},
      
      // Reset loading states
      loading: false,
      error: null,
    });
  },
  
  resetStoreForOrderCreation: () => {
    set({
      // Keep seat map data but clear selections
      selectedSeats: {},
      updateSelectedSeats: {},
      boundSeatSelections: [],
      seatPrices: {},
      selectedPassenger: '',
      activeSegmentIndex: 0,
      activeBoundIndex:0,
      confirmedSeats:{},
      // Reset loading states
      loading: false,
      error: null,
    });
  },
  
  resetAllStoreData: () => {
    set({
      // Reset everything to initial state
      seatMapData: null,
      selectedPassenger: '',
      flight: null,
      seatmaps: [],
      seatsByRow: {},
      cheapestSeat: null,
      firstAvailableSeat: null,
      travelers: [],
      loading: false,
      error: null,
      seatMapCache: {},
      seatPrices: {},
      selectedSeats: {},
      updateSelectedSeats: {},
      selectedFlightLeg: 0,
      boundSeatSelections: [],
      activeSegmentIndex: 0,
    });
  },
}));