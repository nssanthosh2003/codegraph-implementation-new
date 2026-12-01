import { UseSeatMappingStore } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore";
import  { useGlobalStore } from '@/common/store/store/globalStore'
import { AddSeat } from "@/shared/services/addSeat";
import { Seat, SeatDetail } from "@/shared/services/addSeat";
import { PostOrderSeatService } from '@/shared/services/postOrderAddSeat';
import { addSeatComboToRegistry } from "../../../utils/serviceRegistry.utils";


export async function HandleAddSeat(
    setIsLoading?: (v: boolean) => void,
    SetAddSeatDisable?: (a: boolean) => void,
    setApiError?: (error: string) => void,
    setShowToaster?: (show: boolean) => void,
    usePostOrderSeat?: boolean,
) {
    const { SelectedSeats,getSelectedSeatByPassenger } = UseSeatMappingStore.getState();
    const { checkoutId, retrieveOrderDetails, appendConfirmedSeat, updateConfirmedSeat, getConfirmedSeatsByFlightId, ConfirmedSeats, sortConfirmedSeats, addPendingSeats } = useGlobalStore.getState();
    const orderId = retrieveOrderDetails?.response?.id || retrieveOrderDetails?.id;
    const lastName = retrieveOrderDetails?.response?.passengers?.[0]?.identityDetails?.lastName;
    // Check if there are any selected seats before proceeding
    const hasSelectedSeats = Object.values(SelectedSeats).some((passengerData: any) => 
        passengerData.SelectionDetails?.some((flightSelection: any) => 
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
    Object.values(SelectedSeats).forEach((passengerData: any) => {
        passengerData.SelectionDetails?.forEach((flightSelection: any) => {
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

                // Condition 3: A new passenger has selected a seat for this flight that isn't yet confirmed
                const confirmedTravelerIds = new Set(
                    confirmedSeatsForFlight.flatMap(cs => cs.seat.map((s: any) => s.travelerId))
                );
                const hasNewPassengerSelection = Object.entries(SelectedSeats).some(
                    ([passengerId, passengerData]: [string, any]) =>
                        !confirmedTravelerIds.has(passengerId) &&
                        (passengerData.SelectionDetails ?? []).some(
                            (fs: any) => fs.FlightId === flightId && fs.seatData?.length > 0
                        )
                );

                if (shouldProcess || hasNewPassengerSelection) {
                    flightsToProcess.add(flightId);
                }
            }
        });
    }
    // If no flights need processing, return early
    if (flightsToProcess.size === 0) {
        setIsLoading?.(false);
        return;
    }
    
    // Build a per-flight set of traveler IDs that already have confirmed seats
    const confirmedTravelerIdsByFlight = new Map<string, Set<string>>();
    flightsToProcess.forEach(flightId => {
        const confirmed = getConfirmedSeatsByFlightId(flightId);
        const ids = new Set<string>(confirmed.flatMap(cs => cs.seat.map((s: any) => s.travelerId)));
        confirmedTravelerIdsByFlight.set(flightId, ids);
    });

    // Transform the nested structure to the required API format, filtering by flights to process
    // and excluding passengers who already have a confirmed seat on that flight
    const traveller = Object.entries(SelectedSeats).map(([passengerId, passengerData]: [string, any]) => {
        const seats = passengerData.SelectionDetails?.flatMap((flightSelection: any) => {
            if (!flightsToProcess.has(flightSelection.FlightId)) return [];
            const alreadyConfirmed = confirmedTravelerIdsByFlight.get(flightSelection.FlightId);
            if (alreadyConfirmed?.has(passengerId)) return [];
            return flightSelection.seatData?.map((seatInfo: any) => ({
                flightId: flightSelection.FlightId,
                seat: seatInfo.seatnumber,
                bundleId: seatInfo.bundleId
            })) || [];
        }) || [];

        return { id: passengerId, seat: seats };
    }).filter(traveler => traveler.seat.length > 0);
    
    if (!usePostOrderSeat && !checkoutId) {
        setApiError?.('Checkout ID not found. Please try again.');
        setShowToaster?.(true);
        setIsLoading?.(false);
        return;
    }

    const input = {
        checkoutId: checkoutId as string,
        traveller: traveller
    };

    const postOrderTraveller = Object.entries(SelectedSeats).flatMap(([passengerId, passengerData]: [string, any]) =>
        (passengerData.SelectionDetails ?? [])
            .filter((flightSelection: any) => {
                if (!flightsToProcess.has(flightSelection.FlightId)) return false;
                const alreadyConfirmed = confirmedTravelerIdsByFlight.get(flightSelection.FlightId);
                return !alreadyConfirmed?.has(passengerId);
            })
            .flatMap((flightSelection: any) =>
                (flightSelection.seatData ?? []).map((seatInfo: any) => ({
                    id: passengerId,
                    seat: {
                        flightId: flightSelection.FlightId,
                        seat: seatInfo.seatnumber,
                        associatedOfferItem: {
                            href: seatInfo.traveler?.[0]?.associatedOfferItem?.href || '',
                            id: seatInfo.traveler?.[0]?.associatedOfferItem?.id || '',
                            type: seatInfo.traveler?.[0]?.associatedOfferItem?.type || '',
                        },
                    },
                }))
            )
    );

    // If no valid travellers with seats to process, return early
    if (!traveller || traveller.length === 0) {
        setIsLoading?.(false);
        return;
    }

    if (usePostOrderSeat && (!orderId || !lastName || postOrderTraveller.length === 0)) {
        const errorMsg = !orderId
            ? 'Order ID not found. Please try again.'
            : !lastName
                ? 'Last name not found. Please try again.'
                : 'No valid seat selections to process';
        setApiError?.(errorMsg);
        setShowToaster?.(true);
        setIsLoading?.(false);
        return;
    }

    const postOrderInput = {
        orderId: orderId as string,
        traveller: postOrderTraveller,
        lastName,
    };
    console.log("vchfvgbnhyjhnj",postOrderInput);
    const getPrice = (passengerId:string,flightId:string) => {
        const filterDetails = getSelectedSeatByPassenger(passengerId,flightId);
        const totalprice=filterDetails?.seatData?.[0]?.traveler?.[0]?.prices?.[0].total;
        return totalprice;
    }
    
    const getcurrencyCode = (passengerId:string,flightId:string)=>{
        const filterDetails = getSelectedSeatByPassenger(passengerId,flightId);
        const currencycode = filterDetails?.seatData?.[0]?.traveler?.[0]?.prices?.[0]?.currencyCode;
        return currencycode;
    }
    const getOperationAirline = (passengerId: string | undefined, flightId: string) => {
        if (!passengerId) return undefined;
        const filterDetails = getSelectedSeatByPassenger(passengerId, flightId);
        return filterDetails?.operationAirline;
    }
    
    if (usePostOrderSeat) {
        // Manage-order flow: store selected seats locally and defer API call to Proceed to Pay.
        // No API call here so no uiLock needed.
        const localByFlight = Object.entries(SelectedSeats).flatMap(([passengerId, passengerData]: [string, any]) =>
            (passengerData.SelectionDetails ?? [])
                .filter((flightSelection: any) => {
                    if (!flightsToProcess.has(flightSelection.FlightId)) return false;
                    const alreadyConfirmed = confirmedTravelerIdsByFlight.get(flightSelection.FlightId);
                    return !alreadyConfirmed?.has(passengerId);
                })
                .map((flightSelection: any) => ({
                    flightID: flightSelection.FlightId,
                    operationAirline: flightSelection.operationAirline,
                    noSelection: false,
                    seat: (flightSelection.seatData ?? []).map((seatInfo: any) => ({
                        seatID: seatInfo.id ?? null,
                        seatNumber: seatInfo.seatnumber,
                        travelerId: seatInfo.traveler?.[0]?.id ?? passengerData.selectedPassenger,
                        price: seatInfo.traveler?.[0]?.prices?.[0]?.total ?? 0,
                        currencyCode: seatInfo.traveler?.[0]?.prices?.[0]?.currencyCode ?? '',
                        seatCharacteristics: seatInfo.traveler?.[0]?.seatCharacteristicsCodes ?? [],
                        isExempted: false,
                        isChargeable: true,
                        bundleType: seatInfo.type,
                        bundleName: seatInfo.Services,
                        bundleId: seatInfo.bundleId,
                    })),
                }))
        );

        const conform: any[] = Object.values(localByFlight.reduce((acc: any, item: any) => {
            if (!acc[item.flightID]) {
                acc[item.flightID] = {
                    flightID: item.flightID,
                    operationAirline: item.operationAirline,
                    noSelection: false,
                    seat: [],
                };
            }
            acc[item.flightID].seat.push(...item.seat);
            return acc;
        }, {}));

        if (conform.length === 0) {
            setIsLoading?.(false);
            return;
        }

        conform.forEach((seat: any) => {
            const confirmedSeatsForFlight = getConfirmedSeatsByFlightId(seat.flightID);
            if (confirmedSeatsForFlight.length > 0) {
                const existingSeats = confirmedSeatsForFlight[0].seat;
                const existingByTraveler = new Map(existingSeats.map((s: any) => [s.travelerId, s]));
                // Keep existing seat if incoming has degraded data (null price), otherwise use incoming
                const merged = seat.seat.map((incoming: any) => {
                    const existing = existingByTraveler.get(incoming.travelerId);
                    if (existing && (incoming.price == null || incoming.price === 0) && existing.price > 0) {
                        return existing;
                    }
                    return incoming;
                });
                const incomingTravelerIds = new Set(seat.seat.map((s: any) => s.travelerId));
                const preserved = existingSeats.filter((s: any) => !incomingTravelerIds.has(s.travelerId));
                updateConfirmedSeat({ ...seat, seat: [...preserved, ...merged] });
            } else {
                appendConfirmedSeat(seat);
            }
        });

        addPendingSeats(conform);
        sortConfirmedSeats();
        SetAddSeatDisable?.(true);
        setIsLoading?.(false);
        return;
    }

    setIsLoading?.(true);
    try {
        const response = usePostOrderSeat
            ? await PostOrderSeatService.addSeat(postOrderInput)
            : await AddSeat.addSeat(input)
        const responseData = response?.data
        const postOrderSeats = Array.isArray(responseData)
            ? responseData
            : Array.isArray(responseData?.seats)
                ? responseData.seats
                : []
        
        // Filter out flights that already have confirmed seats with actual seat data to prevent duplicates
        const responseSeats: any[] = Array.isArray(usePostOrderSeat ? postOrderSeats : responseData?.seats)
            ? (usePostOrderSeat ? postOrderSeats : responseData?.seats)
            : [];

        // Allow all response seats through — the traveller payload already excluded
        // already-confirmed passengers, so the API only returned new passenger data.
        const filteredResponseData: any[] = responseSeats;
        
        // Group seats by flightId to merge multiple entries with same flightId
        const conform: any[] = usePostOrderSeat
            ? Object.values((filteredResponseData || []).reduce((acc: any, data: any) => {
                if (!acc[data.flightId]) {
                    acc[data.flightId] = {
                        flightID: data.flightId,
                        operationAirline: getOperationAirline(data.seat?.[0]?.travelerId, data.flightId),
                        noSelection: false,
                        seat: []
                    };
                }

                const seatRows = Array.isArray(data?.seat) ? data.seat : [];
                acc[data.flightId].seat.push(...seatRows.map((s: any) => ({
                    seatID: data.id,
                    seatNumber: s.seatNumber,
                    travelerId: s.travelerId,
                    price: getPrice(s.travelerId, data.flightId) ?? 0.0,
                    currencyCode: getcurrencyCode(s.travelerId, data.flightId),
                    seatCharacteristics: s.seatCharacteristics,
                    isExempted: s.isExempted,
                    isChargeable: s.isChargeable,
                    bundleType: s.type ?? null,
                    bundleName: s.Services ?? null,
                    bundleId: s.bundleId ?? null,
                    bundleCode: s.code ?? null,
                })));

                return acc;
            }, {}))
            : Object.values(filteredResponseData.reduce((acc: any, data: Seat) => {
                if (!acc[data.flightId]) {
                    const firstSeat = Array.isArray(data?.seat) ? data.seat[0] : undefined;
                    acc[data.flightId] = {
                        flightID: data.flightId,
                        operationAirline: getOperationAirline(firstSeat?.travelerId, data.flightId),
                        noSelection: false,
                        seat: []
                    };
                }

                const seatRows = Array.isArray(data?.seat) ? data.seat : [];
                acc[data.flightId].seat.push(...seatRows.map((s: SeatDetail) => ({
                    seatID: data.id,
                    seatNumber: s.seatNumber,
                    travelerId: s.travelerId,
                    price: s.prices?.unitPrices?.find(up=>up.travelerIds?.includes(s.travelerId))?.prices?.[0]?.total ?? 0.0,
                    currencyCode: getcurrencyCode(s.travelerId, data.flightId),
                    seatCharacteristics: s.seatCharacteristics,
                    isExempted: s.isExempted,
                    isChargeable: s.isChargeable,
                    bundleType: s.type ?? null,
                    bundleName: s.Services ?? null,
                    bundleId: s.bundleId ?? null,
                    bundleCode: s.code ?? null
                })));
                
                return acc;
            }, {}));
        conform.forEach((seat: any) => {
            const confirmedSeatsForFlight = getConfirmedSeatsByFlightId(seat.flightID);
            
            if (confirmedSeatsForFlight.length > 0) {
                const existingSeats = confirmedSeatsForFlight[0].seat;
                const existingByTraveler = new Map(existingSeats.map((s: any) => [s.travelerId, s]));
                // Keep existing seat if incoming has degraded data (null price), otherwise use incoming
                const merged = seat.seat.map((incoming: any) => {
                    const existing = existingByTraveler.get(incoming.travelerId);
                    if (existing && (incoming.price == null || incoming.price === 0) && existing.price > 0) {
                        return existing;
                    }
                    return incoming;
                });
                const incomingTravelerIds = new Set(seat.seat.map((s: any) => s.travelerId));
                const preserved = existingSeats.filter((s: any) => !incomingTravelerIds.has(s.travelerId));
                updateConfirmedSeat({ ...seat, seat: [...preserved, ...merged] });
                addSeatComboToRegistry([seat])
            } else {
                appendConfirmedSeat(seat);
                addSeatComboToRegistry([seat])
            }
        });
        
        // Sort confirmed seats by flight route order after all operations
        sortConfirmedSeats();
        SetAddSeatDisable?.(true);
        
    } catch (error) {
        console.error('❌ Error adding seats:', error);
        const apiErr = error instanceof Error ? (error as Error & { headers?: Record<string, string>; rawResponse?: import('@/common/store/globalStore').ApiRawResponse }) : null;
        const errMsg = apiErr?.message ?? 'Failed to add seat selection. Please try again.';
        setApiError?.(errMsg);
        setShowToaster?.(true);
    } finally {
        setIsLoading?.(false);
    }
}
 