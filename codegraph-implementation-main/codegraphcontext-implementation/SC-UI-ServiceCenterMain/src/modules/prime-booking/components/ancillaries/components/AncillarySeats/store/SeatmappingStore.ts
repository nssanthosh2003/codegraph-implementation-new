import { SeatMapResponse } from '@/shared/services/seatMap/api.models';
import { create } from 'zustand';
import * as types from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types';
import { AncillaryFilters } from '../../../models/service-catalogue.model';
import { useGlobalStore } from '@/common/store/store/globalStore';


export interface SeatMappingStore {
    selectedFlightLeg: number;
    setSelectedFlightSegment: (FlightSegmentIndex: number) => void;
    SeatMappingData: SeatMapResponse | null;
    setSeatMapData: (data: any) => void;
    SelectedSeats: types.SelectedSeat;
    setSelectedSeat: (selectedSeats: types.SelectedSeat) => void;
    removeSelectedSeat: (passengerId: string, flightId: string) => void;
    removeSelectedSeatByFlight: (flightId: string) => void;
    removeSelectedSeatByBundleId: (bundleId: string) => void;
    removeSelectedSeatBySeatId: (seatId: string) => void;
    getSelectedSeatByPassenger: (passengerId: string, flightId: string) => any;
    getSelectedSeatsByFlight: (flightId: string) => Record<string, { seatNumber: string; passengerId: string }>;
    UpdatedSelectedSeat: types.UpdatedSelectedSeat;
    setUpdatedSelectedSeat: (updateSeats: types.UpdatedSelectedSeat) => void;
    removeUpdatedSelectedSeat: (passengerId: string, flightId: string) => void;
    clearUpdatedSelectedSeats: () => void;
    resetSeatMappingStore: () => void;
    autoAssignOptOut: Record<string, string[]>;
    addAutoAssignOptOut: (flightId: string, passengerId: string) => void;
    removeAutoAssignOptOut: (flightId: string, passengerId: string) => void;
    loading: boolean;
    error: string | null;
    setLoading: (loading: boolean) => void;
    setError: (error: string) => void;
    //For conflict resolving scenario
    fromConflictScreen: boolean,
    conflictSourceScenario: AncillaryFilters | undefined,
    conflictFromLabel: string,
    setServiceConflictScenario: (conflictFrom: AncillaryFilters, conflictFromLabel: string) => void;
    resetServiceConflictScenario: () => void;
}

export const UseSeatMappingStore = create<SeatMappingStore>((set, get) => ({
    //For conflict resolving scenario
    fromConflictScreen: false,
    conflictSourceScenario: undefined,
    conflictFromLabel: "",

    SeatMappingData: null,
    SelectedSeats: {},
    UpdatedSelectedSeat: {},
    autoAssignOptOut: {},
    loading: false,
    error: null,
    selectedFlightLeg: 0,

    addAutoAssignOptOut: (flightId, passengerId) => {
        set((state) => {
            const current = state.autoAssignOptOut[flightId] || [];
            if (current.includes(passengerId)) return state;
            return { autoAssignOptOut: { ...state.autoAssignOptOut, [flightId]: [...current, passengerId] } };
        });
    },
    //For conflict resolving scenario
    setServiceConflictScenario: (conflictFrom, conflictFromLabel) => {
        set({
            fromConflictScreen: true,
            conflictSourceScenario: conflictFrom,
            conflictFromLabel,
        });
    },
    resetServiceConflictScenario: () => {
        set({
            fromConflictScreen: false,
            conflictSourceScenario: undefined,
            conflictFromLabel: "",
        });
    },

    removeAutoAssignOptOut: (flightId, passengerId) => {
        set((state) => {
            const current = state.autoAssignOptOut[flightId] || [];
            if (!current.includes(passengerId)) return state;
            return { autoAssignOptOut: { ...state.autoAssignOptOut, [flightId]: current.filter(id => id !== passengerId) } };
        });
    },

    setSeatMapData: (data: any) => {
        try {
            set({ loading: true });

            const seatMapResponse = data?.data ? data : { data: data };

            if (!seatMapResponse?.data) {
                set({ loading: false, error: "Seat map data missing" });
                return;
            }

            set({
                SeatMappingData: seatMapResponse,
                loading: false,
                error: null,
            });

        } catch (err) {
            set({
                error: "Failed to parse seat map",
                loading: false,
            });
        }
    },




    setSelectedSeat: (selectedSeat) => {
        set((state) => {
            const currentPassengerSeats = state.SelectedSeats[selectedSeat.selectedPassenger];

            if (!currentPassengerSeats || !currentPassengerSeats.SelectionDetails) {
                // No existing seats for this passenger, add new
                return {
                    SelectedSeats: {
                        ...state.SelectedSeats,
                        [selectedSeat.selectedPassenger]: {
                            SelectionDetails: selectedSeat.SelectionDetails,
                        }
                    }
                };
            }

            // Passenger has existing seats, check for flight conflicts
            const updatedSelectionDetails = [...(currentPassengerSeats.SelectionDetails || [])];

            selectedSeat.SelectionDetails.forEach(newSelection => {
                const existingIndex = updatedSelectionDetails.findIndex(
                    existing => existing.FlightId === newSelection.FlightId
                );

                if (existingIndex !== -1) {
                    // Replace existing selection for this flight
                    updatedSelectionDetails[existingIndex] = newSelection;
                } else {
                    // Add new selection for different flight
                    updatedSelectionDetails.push(newSelection);
                }
            });

            return {
                SelectedSeats: {
                    ...state.SelectedSeats,
                    [selectedSeat.selectedPassenger]: {
                        SelectionDetails: updatedSelectionDetails,
                    }
                }
            };
        });
    },


    removeSelectedSeat: (passengerId: string, flightId: string) => {
        set((state) => {
            const passengerSeats = state.SelectedSeats[passengerId];
            if (!passengerSeats?.SelectionDetails) {
                return state;
            }
            const updatedSelectionDetails = passengerSeats.SelectionDetails.filter(
                selection => selection.FlightId !== flightId
            );
            if (updatedSelectionDetails.length === 0) {
                const newSelectedSeats = { ...state.SelectedSeats };
                delete newSelectedSeats[passengerId];
                return { SelectedSeats: newSelectedSeats };
            }
            return {
                SelectedSeats: {
                    ...state.SelectedSeats,
                    [passengerId]: {
                        SelectionDetails: updatedSelectionDetails,
                    }
                }
            };
        });
    },

    removeSelectedSeatByFlight: (flightId: string) => {
        set((state) => {
            const newSelectedSeats = { ...state.SelectedSeats };
            let removedCount = 0;

            // Iterate through all passengers and remove seats for this flight
            Object.keys(newSelectedSeats).forEach(passengerId => {
                const passengerSeats = newSelectedSeats[passengerId];
                if (passengerSeats?.SelectionDetails) {
                    // Filter out selections for this flight
                    const updatedSelectionDetails = passengerSeats.SelectionDetails.filter(
                        selection => selection.FlightId !== flightId
                    );

                    if (updatedSelectionDetails.length === 0) {
                        // Remove passenger if no seats remain
                        delete newSelectedSeats[passengerId];
                        removedCount++;
                    } else {
                        // Update passenger's remaining selections
                        newSelectedSeats[passengerId] = {
                            SelectionDetails: updatedSelectionDetails
                        };
                        removedCount++;
                    }
                }
            });
            const { [flightId]: _cleared, ...remainingOptOut } = state.autoAssignOptOut;
            return { SelectedSeats: newSelectedSeats, autoAssignOptOut: remainingOptOut };
        });
    },

    removeSelectedSeatByBundleId: (bundleId: string) => {
        set((state) => {
            const newSelectedSeats = { ...state.SelectedSeats };

            // Iterate through all passengers
            Object.keys(newSelectedSeats).forEach(passengerId => {
                const passengerSeats = newSelectedSeats[passengerId];

                if (passengerSeats?.SelectionDetails) {
                    // For each flight selection, filter out seats with matching bundleId
                    const updatedSelectionDetails = passengerSeats.SelectionDetails.map(flightSelection => {
                        // Filter out seatData where bundleId matches
                        const filteredSeatData = flightSelection.seatData?.filter(
                            seat => seat.bundleId !== bundleId
                        ) || [];

                        return {
                            ...flightSelection,
                            seatData: filteredSeatData
                        };
                    }).filter(flightSelection =>
                        // Remove flight selections with no remaining seats
                        flightSelection.seatData && flightSelection.seatData.length > 0
                    );

                    if (updatedSelectionDetails.length === 0) {
                        // Remove passenger entirely if no selections remain
                        delete newSelectedSeats[passengerId];
                    } else {
                        // Update passenger with filtered selections
                        newSelectedSeats[passengerId] = {
                            SelectionDetails: updatedSelectionDetails
                        };
                    }
                }
            });

            return { SelectedSeats: newSelectedSeats };
        });
    },

    setUpdatedSelectedSeat: (updateSeats) => {
        set((state) => {
            const currentPassengerSeats = state.UpdatedSelectedSeat[updateSeats.selectedPassenger];

            if (!currentPassengerSeats || !currentPassengerSeats.SelectionDetails) {
                return {
                    UpdatedSelectedSeat: {
                        ...state.UpdatedSelectedSeat,
                        [updateSeats.selectedPassenger]: {
                            SelectionDetails: updateSeats.SelectionDetails,
                        }
                    }
                };
            }

            const updatedSelectionDetails = [...(currentPassengerSeats.SelectionDetails || [])];

            updateSeats.SelectionDetails.forEach(newSelection => {
                const existingIndex = updatedSelectionDetails.findIndex(
                    existing => existing.FlightId === newSelection.FlightId
                );

                if (existingIndex !== -1) {
                    updatedSelectionDetails[existingIndex] = newSelection;
                } else {
                    updatedSelectionDetails.push(newSelection);
                }
            });

            return {
                UpdatedSelectedSeat: {
                    ...state.UpdatedSelectedSeat,
                    [updateSeats.selectedPassenger]: {
                        SelectionDetails: updatedSelectionDetails,
                    }
                }
            };
        });
    },

    removeUpdatedSelectedSeat: (passengerId: string, flightId: string) => {
        set((state) => {
            const passengerSeats = state.UpdatedSelectedSeat[passengerId];
            if (!passengerSeats?.SelectionDetails) return state;

            const updatedSelectionDetails = passengerSeats.SelectionDetails.filter(
                selection => selection.FlightId !== flightId
            );

            if (updatedSelectionDetails.length === 0) {
                const newUpdatedSeats = { ...state.UpdatedSelectedSeat };
                delete newUpdatedSeats[passengerId];
                return { UpdatedSelectedSeat: newUpdatedSeats };
            }

            return {
                UpdatedSelectedSeat: {
                    ...state.UpdatedSelectedSeat,
                    [passengerId]: {
                        SelectionDetails: updatedSelectionDetails,
                    }
                }
            };
        });
    },

    clearUpdatedSelectedSeats: () => {
        set({ UpdatedSelectedSeat: {} });
    },

    resetSeatMappingStore: () => {
        set({
            SeatMappingData: null,
            SelectedSeats: {},
            UpdatedSelectedSeat: {},
            autoAssignOptOut: {},
        })
    },


    getSelectedSeatByPassenger: (passengerId: string, flightId: string) => {
        const state = get();

        const passengerSeats = state.SelectedSeats[passengerId];

        // If passenger has no seats
        if (!passengerSeats?.SelectionDetails) return null;

        // Find seat for the specific flight
        const seatForFlight = passengerSeats.SelectionDetails.find(
            selection => selection.FlightId === flightId
        );

        if (!seatForFlight) return null;

        // Return the seat data for this flight
        return seatForFlight;
    },


    getSelectedSeatsByFlight: (flightId: string) => {
        const state = get();
        const results: Record<string, { seatNumber: string; passengerId: string, bundleId?: string }> = {};

        // Iterate through all passengers' selected seats
        Object.entries(state.SelectedSeats).forEach(([passengerId, passengerData]) => {
            if (passengerData?.SelectionDetails) {
                // Find selections for this specific flight
                const flightSelections = passengerData.SelectionDetails.filter(
                    selection => selection.FlightId === flightId
                );

                flightSelections.forEach(selection => {
                    selection.seatData?.forEach(seatData => {
                        if (seatData.seatnumber) {
                            results[passengerId] = {
                                seatNumber: seatData.seatnumber,
                                passengerId: passengerId,
                                bundleId: seatData.bundleId
                            };
                        }
                    });
                });
            }
        });

        return results;
    },


    setLoading: (loading: boolean) => set({ loading }),

    setError: (error: string) => set({ error, loading: false }),


    setSelectedFlightSegment: (FlightSegmentIndex: number) => {
        set({ selectedFlightLeg: FlightSegmentIndex });
    },
}));