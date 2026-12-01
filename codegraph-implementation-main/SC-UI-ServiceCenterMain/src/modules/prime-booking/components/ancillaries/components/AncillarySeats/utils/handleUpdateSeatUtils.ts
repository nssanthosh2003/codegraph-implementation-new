import { UpdateSeatService } from "@/shared/services/updateSeat/updateSeat";
import { DeleteSeatService } from "@/shared/services/deleteSeat/deleteSeat";
import { deleteServiceService } from "@/shared/services/deleteService/deleteServiceService";
import { AddSeat } from "@/shared/services/addSeat";
import { UseSeatMappingStore } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore";
import { useGlobalStore } from "@/common/store/store/globalStore";
import type { Seat, SeatDetail } from "@/shared/services/addSeat/api.models";

/**
 * Helper function to update store with AddSeat API response
 * Used by scenarios 2, 3, and 4 to eliminate code duplication
 */
function updateStoreWithAddSeatResponse(
    responseData: any,
    flightId: string,
    travelerId: string,
    includeBundleFields: boolean
) {
    const { getSelectedSeatByPassenger } = UseSeatMappingStore.getState();
    const { getConfirmedSeatsByFlightId, updateConfirmedSeat, sortConfirmedSeats } = useGlobalStore.getState();
    
    const CurrentFlightData = getConfirmedSeatsByFlightId(flightId);
    if (responseData?.seats) {
        // Find the seat group that contains the seat for this specific traveler
        const seatData = responseData.seats.find((seatGroup: Seat) => 
            seatGroup.flightId === flightId && 
            seatGroup.seat.some((s: SeatDetail) => s.travelerId === travelerId)
        );
        
        if (seatData) {
            const passengerDetails = getSelectedSeatByPassenger(travelerId, flightId);
            const existingSeats = CurrentFlightData?.[0]?.seat || [];
            const mergedSeats = [...existingSeats];

            // Find only the seat matching the travelerId being updated
            const updatedSeat = seatData.seat.find((s: SeatDetail) => s.travelerId === travelerId);
            
            if (updatedSeat) {
                const baseUpdatedSeatData = {
                    seatID: seatData.id,
                    seatNumber: updatedSeat.seatNumber,
                    travelerId: updatedSeat.travelerId,
                    price: updatedSeat.prices?.unitPrices?.find((up: any) => up.travelerIds?.includes(updatedSeat.travelerId))?.prices?.[0]?.total || 0.0,
                    currencyCode: passengerDetails?.seatData?.[0]?.traveler?.[0]?.prices?.[0]?.currencyCode,
                    seatCharacteristics: updatedSeat.seatCharacteristics?.map((sc: any) => sc.code) || [],
                    isExempted: updatedSeat.isExempted ?? false,
                    isChargeable: updatedSeat.isChargeable,
                };

                // Conditionally add bundle fields
                const updatedSeatData = includeBundleFields
                    ? {
                        ...baseUpdatedSeatData,
                        bundleType: updatedSeat.type ?? undefined,
                        bundleName: updatedSeat.Services ?? undefined,
                        bundleId: updatedSeat.bundleId ?? undefined
                    }
                    : baseUpdatedSeatData;
                // Update only the specific traveler's seat
                const existingSeatIndex = mergedSeats.findIndex((seat: any) => seat.travelerId === travelerId);
                if (existingSeatIndex >= 0) {
                    mergedSeats[existingSeatIndex] = updatedSeatData;
                } else {
                    mergedSeats.push(updatedSeatData);
                }
            }

            updateConfirmedSeat({
                flightID: flightId,
                noSelection: false,
                operationAirline: passengerDetails?.operationAirline,
                seat: mergedSeats
            });
            sortConfirmedSeats();
        }
    }
}

export async function HandleUpdateSeat(
    flightId: string,
    setIsLoading?: (v: boolean) => void,
    setApiError?: (error: string) => void,
    setShowToaster?: (show: boolean) => void,
    selectedpassenger: string
) {
    try {
        setIsLoading?.(true);
        const { UpdatedSelectedSeat, clearUpdatedSelectedSeats, getSelectedSeatByPassenger } = UseSeatMappingStore.getState();
        const { checkoutId, getConfirmedSeatsByFlightId, updateConfirmedSeat, sortConfirmedSeats, ConfirmedSeats } = useGlobalStore.getState();

        if (!checkoutId) {
            console.error('❌ No checkoutId available');
            setApiError?.('Checkout session not found. Please try again.');
            setShowToaster?.(true);
            return;
        }

        const CurrentFlightData = getConfirmedSeatsByFlightId(flightId);
        if (!CurrentFlightData?.[0]) return;

        // Extract seat selections from UpdatedSelectedSeat
        const seatSelections: Array<{ seatNumber: string; travelerId: string; bundleId?: string }> = [];

        Object.values(UpdatedSelectedSeat || {}).forEach((passengerData: any) => {
            passengerData?.SelectionDetails?.forEach((d: any) => {
                if (d.FlightId === flightId) {
                    d.seatData?.forEach((seat: any) => {
                        seat.traveler?.forEach((t: any) => {
                            seatSelections.push({ 
                                seatNumber: seat.seatnumber, 
                                travelerId: t.id,
                                bundleId: seat.bundleId
                            });
                        });
                    });
                }
            });
        });

        if (seatSelections.length === 0) {
            console.warn('⚠️ No seat selections found for flight:', flightId);
            return;
        }

        for (const sel of seatSelections) {
            const { travelerId, seatNumber, bundleId: selBundleId } = sel;

            // Find current seat data per passenger
            const currentSeat = CurrentFlightData[0]?.seat.find((s: any) => s.travelerId === travelerId);
            const seatID = currentSeat?.seatID;
            const currentBundleId = currentSeat?.bundleId;

            const hasCurrentBundle = !!currentBundleId;
            const hasUpdatedBundle = !!selBundleId;
            const bundleChanged = currentBundleId !== selBundleId;

            if (!hasCurrentBundle && !hasUpdatedBundle) {
                // Scenario 1: Normal → Normal
                if (!seatID) {
                    setApiError?.('Seat ID not found. Please try again.');
                    setShowToaster?.(true);
                    return;
                }

                const input = {
                    checkoutId,
                    seats: [{
                        id: seatID,
                        flightId,
                        seatSelections: { seatNumber, travelerId }
                    }]
                };

                const Response = await UpdateSeatService.updateSeatDetails(input);
                const responseFlightData = (Response?.data as any)?.find((f: any) => f.flightId === flightId);

                if (Response?.data && responseFlightData) {
                    const existingSeats = getConfirmedSeatsByFlightId(flightId)?.[0]?.seat || [];
                    const mergedSeats = [...existingSeats];

                    // Only update the specific traveler being processed — not all seats in the response
                    const responseSeat = responseFlightData.seat.find((s: any) => s.travelerId === travelerId);
                    if (responseSeat) {
                        const passengerDetails = getSelectedSeatByPassenger(travelerId, flightId);
                        const updatedSeatData = {
                            seatID,
                            seatNumber: responseSeat.seatNumber,
                            travelerId: responseSeat.travelerId,
                            price: passengerDetails?.seatData?.[0]?.traveler?.[0]?.prices?.[0]?.total,
                            currencyCode: passengerDetails?.seatData?.[0]?.traveler?.[0]?.prices?.[0]?.currencyCode,
                            seatCharacteristics: responseSeat.seatCharacteristics?.map((sc: any) => sc.code) || [],
                            isExempted: responseSeat.isExempted,
                            isChargeable: responseSeat.isChargeable,
                        };
                        const idx = mergedSeats.findIndex((s: any) => s.travelerId === travelerId);
                        if (idx >= 0) mergedSeats[idx] = updatedSeatData;
                        else mergedSeats.push(updatedSeatData);
                    }

                    const passengerDetails = getSelectedSeatByPassenger(travelerId, flightId);
                    updateConfirmedSeat({
                        flightID: flightId,
                        noSelection: false,
                        operationAirline: passengerDetails?.operationAirline,
                        seat: mergedSeats
                    });
                    sortConfirmedSeats();
                }

            } else if (!hasCurrentBundle && hasUpdatedBundle) {
                // Scenario 2: Normal → Bundle
                if (!seatID) {
                    setApiError?.('Seat ID not found. Please try again.');
                    setShowToaster?.(true);
                    return;
                }

                const seatsToReAdd = getConfirmedSeatsByFlightId(flightId)?.[0]?.seat.filter((s: any) =>
                    s.seatID === seatID && s.travelerId !== travelerId
                ) || [];

                await DeleteSeatService.deleteSeatMap({ checkoutId, seatIds: [seatID] });

                const travellerData = [
                    ...seatsToReAdd.map((seat: any) => ({
                        id: seat.travelerId,
                        seat: [{ flightId, seat: seat.seatNumber }]
                    })),
                    { id: travelerId, seat: [{ flightId, seat: seatNumber, bundleId: selBundleId }] }
                ];

                const response = await AddSeat.addSeat({ checkoutId, traveller: travellerData });

                if (response?.data?.seats) {
                    seatsToReAdd.forEach((seat: any) => {
                        updateStoreWithAddSeatResponse(response.data, flightId, seat.travelerId, false);
                    });
                    updateStoreWithAddSeatResponse(response.data, flightId, travelerId, true);
                }

            } else if (hasCurrentBundle && !hasUpdatedBundle) {
                // Scenario 3: Bundle → Normal
                await deleteServiceService.deleteService({ checkoutId, serviceIds: [currentBundleId!] });

                const response = await AddSeat.addSeat({
                    checkoutId,
                    traveller: [{ id: travelerId, seat: [{ flightId, seat: seatNumber }] }]
                });

                updateStoreWithAddSeatResponse(response?.data, flightId, travelerId, false);

            } else if (hasCurrentBundle && hasUpdatedBundle && bundleChanged) {
                // Scenario 4: Bundle → Different Bundle
                await deleteServiceService.deleteService({ checkoutId, serviceIds: [currentBundleId!] });

                const response = await AddSeat.addSeat({
                    checkoutId,
                    traveller: [{ id: travelerId, seat: [{ flightId, seat: seatNumber, bundleId: selBundleId }] }]
                });

                updateStoreWithAddSeatResponse(response?.data, flightId, travelerId, true);
            }
            // else: same bundle, no change needed
        }

        clearUpdatedSelectedSeats();
    } catch (error) {
        console.error('❌ Error updating seats:', error);
        const apiErr = error instanceof Error ? (error as Error & { headers?: Record<string, string>; rawResponse?: import('@/common/store/globalStore').ApiRawResponse }) : null;
        const errMsg = apiErr?.message ?? 'Failed to update seat selection. Please try again.';
        setApiError?.(errMsg);
        setShowToaster?.(true);
    } finally {
        setIsLoading?.(false);
    }
}