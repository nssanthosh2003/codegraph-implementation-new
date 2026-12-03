import { create } from 'zustand'
import { Flight, Passenger,SelectedSeat } from '../models/postseat.type'
import { mapToFlights, mapToPassengers } from '../models/manageorder.dto'
import { useGlobalStore } from '@/common/store/store/globalStore'

interface ManageOrderState {
  flights: Flight[]
  passengers: Passenger[]
  SelectedSeats: Record<string, { SelectionDetails: SelectedSeat['SelectionDetails'] }>
  seatMapResponse: any | null
  setFlights: (flights: Flight[]) => void
  setPassengers: (passengers: Passenger[]) => void
  setSelectedSeat: (selectedSeat: SelectedSeat) => void
  clearSelectedSeats: () => void
  getSelectedSeatByPassenger: (passengerId: string, flightId: string) => any
  getSelectedSeatsByFlight:(flightId:string) => Record<string, { seatNumber: string; passengerId: string }>
  removeSelectedSeat: (passengerId: string, flightId: string) => void
  setSeatMapResponse: (response: any) => void
  clearSeatMapResponse: () => void
  setFromManageOrder: () => void
  reset: () => void
}

const initialState = {
  flights: [],
  passengers: [],
  SelectedSeats: {},
  seatMapResponse: null,
}

export const useManageOrderStore = create<ManageOrderState>((set, get) => ({
  ...initialState,

  setFlights: (flights) => set({ flights }),

  setPassengers: (passengers) => set({ passengers }),

  setSelectedSeat: (selectedSeat) => {
    set((state) => {
      const currentPassengerSeats = state.SelectedSeats[selectedSeat.selectedPassenger]

      if (!currentPassengerSeats || !currentPassengerSeats.SelectionDetails) {
        return {
          SelectedSeats: {
            ...state.SelectedSeats,
            [selectedSeat.selectedPassenger]: {
              SelectionDetails: selectedSeat.SelectionDetails,
            },
          },
        }
      }

      const updatedSelectionDetails = [...(currentPassengerSeats.SelectionDetails || [])]

      selectedSeat.SelectionDetails.forEach((newSelection) => {
        const existingIndex = updatedSelectionDetails.findIndex(
          (existing) => existing.FlightId === newSelection.FlightId
        )

        if (existingIndex !== -1) {
          updatedSelectionDetails[existingIndex] = newSelection
        } else {
          updatedSelectionDetails.push(newSelection)
        }
      })

      return {
        SelectedSeats: {
          ...state.SelectedSeats,
          [selectedSeat.selectedPassenger]: {
            SelectionDetails: updatedSelectionDetails,
          },
        },
      }
    })
  },

  clearSelectedSeats: () => set({ SelectedSeats: {} }),

  getSelectedSeatByPassenger: (passengerId: string, flightId: string) => {
    const state = get()
    const passengerSeats = state.SelectedSeats[passengerId]

    if (!passengerSeats?.SelectionDetails) {
      return null
    }

    const seatForFlight = passengerSeats.SelectionDetails.find(
      (selection) => selection.FlightId === flightId
    )

    return seatForFlight || null
  },

  getSelectedSeatsByFlight: (flightId: string) => {
    const state = get()
    const results: Record<string, { seatNumber: string; passengerId: string }> = {}

    Object.entries(state.SelectedSeats).forEach(([passengerId, passengerData]) => {
      if (passengerData?.SelectionDetails) {
        const flightSelections = passengerData.SelectionDetails.filter(
          (selection) => selection.FlightId === flightId
        )

        flightSelections.forEach((selection) => {
          selection.seatData?.forEach((seatData) => {
            if (seatData.seatnumber) {
              results[passengerId] = {
                seatNumber: seatData.seatnumber,
                passengerId,
              }
            }
          })
        })
      }
    })

    return results
  },

  removeSelectedSeat: (passengerId: string, flightId: string) => {
    set((state) => {
      const passengerSeats = state.SelectedSeats[passengerId]

      if (!passengerSeats?.SelectionDetails) {
        return state
      }

      const updatedSelectionDetails = passengerSeats.SelectionDetails.filter(
        (selection) => selection.FlightId !== flightId
      )

      if (updatedSelectionDetails.length === 0) {
        const newSelectedSeats = { ...state.SelectedSeats }
        delete newSelectedSeats[passengerId]
        return { SelectedSeats: newSelectedSeats }
      }

      return {
        SelectedSeats: {
          ...state.SelectedSeats,
          [passengerId]: {
            SelectionDetails: updatedSelectionDetails,
          },
        },
      }
    })
  },

  
  setSeatMapResponse: (response) => set({ seatMapResponse: response }),

  clearSeatMapResponse: () => set({ seatMapResponse: null }),

  setFromManageOrder: () => {
    const {retrieveOrderDetails} = useGlobalStore.getState();
    if (!retrieveOrderDetails) {
      return
    }
   
    get().setFlights(mapToFlights(retrieveOrderDetails))
    get().setPassengers(mapToPassengers(retrieveOrderDetails))
  },

  reset: () => set(initialState),
}))
