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
    selectedpassenger?: string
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

        const normalToBundleSeatGroups = new Map<string, Array<{ travelerId: string; seatNumber: string; bundleId: string }>>();

        seatSelections.forEach((sel) => {
            const currentSeat = CurrentFlightData[0]?.seat.find((seat: any) => seat.travelerId === sel.travelerId);

            if (!currentSeat?.seatID || currentSeat.bundleId || !sel.bundleId) {
                return;
            }

            const existingGroup = normalToBundleSeatGroups.get(currentSeat.seatID) || [];
            existingGroup.push({
                travelerId: sel.travelerId,
                seatNumber: sel.seatNumber,
                bundleId: sel.bundleId,
            });
            normalToBundleSeatGroups.set(currentSeat.seatID, existingGroup);
        });

        const handledNormalToBundleTravelerIds = new Set(
            Array.from(normalToBundleSeatGroups.values()).flatMap((group) => group.map((selection) => selection.travelerId))
        );

        const normalSeatUpdates = seatSelections.reduce<Array<{ id: string; flightId: string; seatSelections: { seatNumber: string; travelerId: string } }>>((updates, sel) => {
            const currentSeat = CurrentFlightData[0]?.seat.find((s: any) => s.travelerId === sel.travelerId);
            const currentBundleId = currentSeat?.bundleId;

            if (currentBundleId || sel.bundleId) {
                return updates;
            }

            if (!currentSeat?.seatID) {
                setApiError?.('Seat ID not found. Please try again.');
                setShowToaster?.(true);
                throw new Error('Seat ID not found. Please try again.');
            }

            updates.push({
                id: currentSeat.seatID,
                flightId,
                seatSelections: {
                    seatNumber: sel.seatNumber,
                    travelerId: sel.travelerId,
                }
            });

            return updates;
        }, []);

        if (normalSeatUpdates.length > 0) {
            const Response = await UpdateSeatService.updateSeatDetails({
                checkoutId,
                seats: normalSeatUpdates,
            });
            const responseData = Response?.data as unknown;
            const responseFlightSeats = (Array.isArray(responseData) ? responseData : [])
                .filter((flightSeat: any) => flightSeat.flightId === flightId)
                .flatMap((flightSeat: any) =>
                    (flightSeat.seat || []).map((seat: any) => ({
                        seatId: flightSeat.seatId,
                        seat,
                    }))
                );

            if (Response?.data && responseFlightSeats.length > 0) {
                const existingSeats = getConfirmedSeatsByFlightId(flightId)?.[0]?.seat || [];
                const mergedSeats = [...existingSeats];

                normalSeatUpdates.forEach(({ id, seatSelections }) => {
                    const responseSeatEntry = responseFlightSeats.find(
                        ({ seat }: any) => seat.travelerId === seatSelections.travelerId
                    );
                    const responseSeat = responseSeatEntry?.seat;

                    if (!responseSeat) {
                        return;
                    }

                    const passengerDetails = getSelectedSeatByPassenger(seatSelections.travelerId, flightId);
                    const updatedSeatData = {
                        seatID: responseSeatEntry?.seatId || id,
                        seatNumber: responseSeat.seatNumber,
                        travelerId: responseSeat.travelerId,
                        price: passengerDetails?.seatData?.[0]?.traveler?.[0]?.prices?.[0]?.total,
                        currencyCode: passengerDetails?.seatData?.[0]?.traveler?.[0]?.prices?.[0]?.currencyCode,
                        seatCharacteristics: responseSeat.seatCharacteristics?.map((sc: any) => sc.code) || [],
                        isExempted: responseSeat.isExempted,
                        isChargeable: responseSeat.isChargeable,
                    };
                    const idx = mergedSeats.findIndex((s: any) => s.travelerId === seatSelections.travelerId);
                    if (idx >= 0) {
                        mergedSeats[idx] = updatedSeatData;
                    } else {
                        mergedSeats.push(updatedSeatData);
                    }
                });

                const passengerDetails = getSelectedSeatByPassenger(normalSeatUpdates[0].seatSelections.travelerId, flightId);
                updateConfirmedSeat({
                    flightID: flightId,
                    noSelection: false,
                    operationAirline: passengerDetails?.operationAirline,
                    seat: mergedSeats
                });
                sortConfirmedSeats();
            }
        }

        for (const [seatID, groupedSelections] of normalToBundleSeatGroups.entries()) {
            const latestFlightData = getConfirmedSeatsByFlightId(flightId);
            const currentFlightSeats = latestFlightData?.[0]?.seat || [];
            const groupedTravelerIds = new Set(groupedSelections.map((selection) => selection.travelerId));

            const seatsToReAdd = currentFlightSeats.filter(
                (seat: any) => seat.seatID === seatID && !groupedTravelerIds.has(seat.travelerId)
            );

            await DeleteSeatService.deleteSeatMap({ checkoutId, seatIds: [seatID] });

            const travellerData = [
                ...seatsToReAdd.map((seat: any) => ({
                    id: seat.travelerId,
                    seat: [{
                        flightId,
                        seat: seat.seatNumber,
                        ...(seat.bundleId ? { bundleId: seat.bundleId } : {}),
                    }]
                })),
                ...groupedSelections.map((selection) => ({
                    id: selection.travelerId,
                    seat: [{ flightId, seat: selection.seatNumber, bundleId: selection.bundleId }]
                }))
            ];

            const response = await AddSeat.addSeat({ checkoutId, traveller: travellerData });

            if (response?.data?.seats) {
                seatsToReAdd.forEach((seat: any) => {
                    updateStoreWithAddSeatResponse(response.data, flightId, seat.travelerId, !!seat.bundleId);
                });
                groupedSelections.forEach((selection) => {
                    updateStoreWithAddSeatResponse(response.data, flightId, selection.travelerId, true);
                });
            }
        }

        for (const sel of seatSelections) {
            const { travelerId, seatNumber, bundleId: selBundleId } = sel;

            if (handledNormalToBundleTravelerIds.has(travelerId)) {
                continue;
            }

            const latestFlightData = getConfirmedSeatsByFlightId(flightId);

            // Find current seat data per passenger
            const currentSeat = latestFlightData?.[0]?.seat.find((s: any) => s.travelerId === travelerId);
            const seatID = currentSeat?.seatID;
            const currentBundleId = currentSeat?.bundleId;

            const hasCurrentBundle = !!currentBundleId;
            const hasUpdatedBundle = !!selBundleId;
            const bundleChanged = currentBundleId !== selBundleId;

            if (!hasCurrentBundle && !hasUpdatedBundle) {
                continue;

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