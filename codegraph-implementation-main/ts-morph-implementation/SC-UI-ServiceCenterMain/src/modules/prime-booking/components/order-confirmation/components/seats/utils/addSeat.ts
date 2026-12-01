import  { useGlobalStore } from '@/common/store/store/globalStore'
import { PostOrderSeatService } from "@/shared/services/postOrderAddSeat";
import { useManageOrderStore } from "../store/manageOrderStore";


export async function HandleAddSeat(
    setIsLoading?: (v: boolean) => void,
    SetAddSeatDisable?: (a: boolean) => void,
    setApiError?: (error: string) => void,
    setShowToaster?: (show: boolean) => void
) {
    const { SelectedSeats, getSelectedSeatByPassenger,clearSelectedSeats } = useManageOrderStore.getState();
    const { appendConfirmedSeat, updateConfirmedSeat, getConfirmedSeatsByFlightId, ConfirmedSeats, sortConfirmedSeats, retrieveOrderDetails } = useGlobalStore.getState();
    // Get orderId from retrieveOrderDetails.response.id
    const orderId = retrieveOrderDetails?.response?.id;
    const lastName = retrieveOrderDetails?.response?.passengers?.[0]?.identityDetails?.lastName;
    if (!orderId) {
        setApiError?.('Order ID not found. Please try again.');
        setShowToaster?.(true);
        setIsLoading?.(false);
        return;
    }
    if (!lastName) {
        setApiError?.('Last name not found. Please try again.');
        setShowToaster?.(true);
        setIsLoading?.(false);
        return;
    }
    // Check if there are any selected seats before proceeding
    const hasSelectedSeats = Object.values(SelectedSeats).some(passengerData => 
        passengerData.SelectionDetails?.some(flightSelection => 
            flightSelection.seatData && flightSelection.seatData.length > 0
        )
    );
    
    if (!hasSelectedSeats) {
        setApiError?.('Please select at least one seat before confirming your selection.');
        setShowToaster?.(true);
        setIsLoading?.(false);
        return;
    }
    
    // Extract all unique flight IDs from selected seats
    const allFlightIds = new Set<string>();
    Object.values(SelectedSeats).forEach(passengerData => {
        passengerData.SelectionDetails?.forEach(flightSelection => {
            allFlightIds.add(flightSelection.FlightId);
        });
    });
    let flightsToProcess: Set<string>;
    
    if (!ConfirmedSeats || !ConfirmedSeats.Seat || ConfirmedSeats.Seat.length === 0) {
        flightsToProcess = allFlightIds;
    } else {
        flightsToProcess = new Set();
        allFlightIds.forEach(flightId => {
            const confirmedSeatsForFlight = getConfirmedSeatsByFlightId(flightId);
            
            if (confirmedSeatsForFlight.length === 0) {
                // No confirmed seats for this flight, proceed with add seat
                flightsToProcess.add(flightId);
            } else {
                // Check each confirmed seat for this flight
                const shouldProcess = confirmedSeatsForFlight.some(confirmedSeat => {
                    // Condition 1: If noSelection is true and seat array is empty, proceed with selected seats
                    if (confirmedSeat.noSelection === true && confirmedSeat.seat.length === 0) {
                        return true;
                    }
                    // Condition 2: If noSelection is false and seat array is empty, proceed with add seat
                    if (confirmedSeat.noSelection === false && confirmedSeat.seat.length === 0) {
                        return true;
                    }
                    return false;
                });
                
                if (shouldProcess) {
                    flightsToProcess.add(flightId);
                }
            }
        });
    }
    // If no flights need processing, return early
    if (flightsToProcess.size === 0) {
        console.log('No flights need seat confirmation - all flights already have confirmed seats');
        setIsLoading?.(false);
        return;
    }
    
    // Transform the nested structure to the required API format, filtering by flights to process
    const traveller = Object.entries(SelectedSeats).flatMap(([passengerId, passengerData]) =>
        (passengerData.SelectionDetails ?? [])
            .filter(flightSelection => flightsToProcess.has(flightSelection.FlightId))
            .flatMap(flightSelection =>
                (flightSelection.seatData ?? []).map(seatInfo => ({
                    id: passengerId,
                    seat: {
                        flightId: flightSelection.FlightId,
                        seat: seatInfo.seatnumber,
                        associatedOfferItem:  {
                            href: seatInfo.traveler?.[0]?.associatedOfferItem?.href,
                            id: seatInfo.traveler?.[0]?.associatedOfferItem?.id,
                            type: seatInfo.traveler?.[0]?.associatedOfferItem?.type,
                        },
                    },
                }))
            )
    );
    
    const input = {
        orderId: orderId,
        traveller: traveller,
        lastName: lastName
    };

    // If no valid travellers with seats to process, return early
    if (!traveller || traveller.length === 0) {
        console.log('No valid seat selections to process');
        setIsLoading?.(false);
        return;
    }

    const getPrice = (passengerId:string,flightId:string) => {
        const filterDetails = getSelectedSeatByPassenger(passengerId,flightId);
        const totalprice = filterDetails?.seatData?.[0]?.traveler?.[0]?.prices?.total;
        return totalprice;
    }

    const getOperationAirline = (passengerId: string, flightId: string) => {
        const filterDetails = getSelectedSeatByPassenger(passengerId, flightId);
        return filterDetails?.operationAirline;
    }
    
    setIsLoading?.(true);
    try {
        const response = await PostOrderSeatService.addSeat(input);
        const ResponseData = response?.data
        
        // Filter out flights that already have confirmed seats with actual seat data to prevent duplicates
        const filteredResponseData = ResponseData.filter((data: any) => {
            const confirmedSeatsForFlight = getConfirmedSeatsByFlightId(data.flightId);
            
            // Allow if no confirmed seats exist
            if (confirmedSeatsForFlight.length === 0) {
                return true;
            }
            
            // Allow if all confirmed seats have empty seat arrays (noSelection: true/false with seat: [])
            const hasActualSeatData = confirmedSeatsForFlight.some(confirmedSeat => 
                confirmedSeat.seat && confirmedSeat.seat.length > 0
            );
            
            return !hasActualSeatData;
        });
        
        const conform = filteredResponseData.map((data => ({
            seatID:data.id,
            flightID:data.flightId,
            operationAirline:getOperationAirline(data.seat[0]?.travelerId, data.flightId),
            noSelection:false,
            seat:data.seat.map((s:any)=>({
                seatNumber:s.seatNumber,
                travelerId:s.travelerId,
                price: getPrice(s.travelerId,data.flightId),
                seatCharacteristics:s.seatCharacteristics,
                isExempted:s.isExempted,
                isChargeable:s.isChargeable
            }))
        })));
        conform.forEach(seat => {
            const confirmedSeatsForFlight = getConfirmedSeatsByFlightId(seat.flightID);
            
            if (confirmedSeatsForFlight.length > 0) {
                updateConfirmedSeat(seat);
            } else {
                appendConfirmedSeat(seat);
            }
        });
        
        // Sort confirmed seats by flight route order after all operations
        // This ensures seats maintain proper segment sequence (e.g., LHR-HEL, HEL-DEL, DEL-MAA)
        // even when API responses come back in different order or some segments have errors
        sortConfirmedSeats();
        SetAddSeatDisable?.(true);
        clearSelectedSeats();
        
    } catch (error) {
        console.error('❌ Error adding seats:', error);
        setApiError?.(
            error instanceof Error 
                ? error.message 
                : 'Failed to add seat selection. Please try again.'
        );
        setShowToaster?.(true);
    
    } finally {
        setIsLoading?.(false);
    }
}
