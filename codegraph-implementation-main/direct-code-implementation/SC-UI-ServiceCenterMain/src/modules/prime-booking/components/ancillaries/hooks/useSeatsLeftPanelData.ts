import { useMemo } from "react";
import { UseSeatMappingStore } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore";
import { buildSeatsLeftPanelModel } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/buildSeatsLeftPanelModel";
import { Passenger } from "../models/service-catalogue.model";
import { Flightsegments } from "../components/AncillarySeats/types/segmentTab.types";
import { PassengerData } from "@/common/models/passenger.models";
import { useAncillaryStore } from "../store/ancillary.store";

interface UseSeatsLeftPanelDataProps {
  flightDetails: Flightsegments[];
  passengers: Passenger[];
  cartPassengers: PassengerData[]
}

export function useSeatsLeftPanelData({
  flightDetails,
  passengers,
  cartPassengers
}: UseSeatsLeftPanelDataProps) {
  const { SeatMappingData, SelectedSeats, getSelectedSeatsByFlight } =
    UseSeatMappingStore();
  const serviceRegistry = useAncillaryStore().serviceRegistry;

  return useMemo(() => {
    const selectedFlightId = flightDetails?.flightId;
    if (!selectedFlightId || selectedFlightId === "*") {
      return undefined;
    }

    const selectedSeatsByPassenger = getSelectedSeatsByFlight(selectedFlightId);
    if (!Object.keys(selectedSeatsByPassenger).length) {
      return undefined;
    }

    return buildSeatsLeftPanelModel({
      routeLabel: flightDetails?.label || "",
      flightId: selectedFlightId,
      selectedSeatsByPassenger,
      passengers,
      seatMapData: SeatMappingData?.data as any,
      cartPassengers
    });
  }, [flightDetails, passengers, SeatMappingData, SelectedSeats, getSelectedSeatsByFlight, serviceRegistry]);
}
