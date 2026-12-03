import { AddedSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types';
import { Service, ServicesMap } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model';
import { DeleteSeatService } from '@/shared/services/deleteSeat/deleteSeat';
import { removeServicesCatalogue } from '@/modules/prime-booking/components/ancillaries/service/ancillary.remove.service';
import { useGlobalStore } from '@/common/store/store/globalStore';
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store';
import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore';
import { handleDeleteBundle } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteBundle';

export interface LoyaltyState {
    memberId?: string;
    loyaltyProgram?: string;
}

export interface ReconciliationPlan {
    passengerId: string;
    seatsToDelete: { seatId: string; flightId: string }[];
    bundlesToDelete: { bundleId: string; flightId: string }[];
    servicesToDelete: Service[];
    deleteSeatRequired: boolean;
    deleteBundleRequired: boolean;
    deleteServiceRequired: boolean;
}

/**
 * Returns true when the passenger's effective loyalty eligibility has changed
 * in a way that invalidates previously priced seat/service items.
 * Triggers on: valid→empty, empty→valid, valid→different valid.
 */
export function hasLoyaltyEligibilityChanged(
    prev: LoyaltyState,
    curr: LoyaltyState,
): boolean {
    const prevFilled = !!(prev.memberId?.trim() && prev.loyaltyProgram?.trim());
    const currFilled = !!(curr.memberId?.trim() && curr.loyaltyProgram?.trim());

    if (!prevFilled && !currFilled) return false;

    if (prevFilled !== currFilled) return true;

    // Both filled — check if value changed
    return (
        prev.memberId?.trim() !== curr.memberId?.trim() ||
        prev.loyaltyProgram?.trim() !== curr.loyaltyProgram?.trim()
    );
}

/**
 * Builds the reconciliation plan for a single passenger.
 * Does NOT call any APIs — pure computation.
 */
export function buildReconciliationPlan(
    passengerId: string,
    passengerSeatEntries: AddedSeat[],
    passengerServiceEntries: Service[],
): ReconciliationPlan {
    const seatsToDelete: { seatId: string; flightId: string }[] = [];
    const bundlesToDelete: { bundleId: string; flightId: string }[] = [];
    const seenSeats = new Set<string>();
    const seenBundles = new Set<string>();

    for (const addedSeat of passengerSeatEntries) {
        for (const seatDetail of addedSeat.seat) {
            if (seatDetail.travelerId !== passengerId) continue;

            // Bundle seats are removed via the service-delete API using bundleId,
            // regardless of whether a seatID is also present on the entry.
            if (seatDetail.bundleId) {
                const key = `${seatDetail.bundleId}__${addedSeat.flightID}`;
                if (!seenBundles.has(key)) {
                    seenBundles.add(key);
                    bundlesToDelete.push({ bundleId: seatDetail.bundleId, flightId: addedSeat.flightID });
                }
                continue;
            }

            if (seatDetail.seatID && seatDetail.seatID !== 'null') {
                const key = `${seatDetail.seatID}__${addedSeat.flightID}`;
                if (!seenSeats.has(key)) {
                    seenSeats.add(key);
                    seatsToDelete.push({ seatId: seatDetail.seatID, flightId: addedSeat.flightID });
                }
            }
        }
    }

    const servicesToDelete = passengerServiceEntries.filter(
        (s) => s.passengerId === passengerId,
    );

    return {
        passengerId,
        seatsToDelete,
        bundlesToDelete,
        servicesToDelete,
        deleteSeatRequired: seatsToDelete.length > 0,
        deleteBundleRequired: bundlesToDelete.length > 0,
        deleteServiceRequired: servicesToDelete.length > 0,
    };
}

/**
 * Extracts seat entries that contain at least one seat for the given passenger.
 */
export function getSeatEntriesForPassenger(
    confirmedSeats: AddedSeat[],
    passengerId: string,
): AddedSeat[] {
    return confirmedSeats.filter((s) =>
        s.seat.some((detail) => detail.travelerId === passengerId),
    );
}

/**
 * Extracts all services belonging to the given passenger from cartServiceData.
 */
export function getServiceEntriesForPassenger(
    cartServiceData: ServicesMap,
    passengerId: string,
): Service[] {
    const result: Service[] = [];
    for (const boundEntries of Object.values(cartServiceData)) {
        for (const bound of boundEntries) {
            for (const svc of bound.services ?? []) {
                if (svc.passengerId === passengerId) result.push(svc);
            }
            for (const segment of bound.segments ?? []) {
                for (const svc of segment.services ?? []) {
                    if (svc.passengerId === passengerId) result.push(svc);
                }
            }
        }
    }
    return result;
}

/**
 * Executes the reconciliation plan: calls Delete Seat and/or Delete Service APIs
 * as required. Throws on any failure so the caller can surface the error.
 */
export async function executeReconciliation(
    plan: ReconciliationPlan,
    checkoutId: string,
): Promise<void> {
    const { removeConfirmedSeatBySeatId } = useGlobalStore.getState();

    const errors: string[] = [];

    if (plan.deleteSeatRequired) {
        for (const { seatId, flightId } of plan.seatsToDelete) {
            try {
                const response = await DeleteSeatService.deleteSeatMap({
                    checkoutId,
                    seatIds: [seatId],
                });
                if (!response.success) {
                    errors.push(`Seat removal failed for seat ${seatId}.`);
                } else {
                    removeConfirmedSeatBySeatId(seatId, flightId);
                    UseSeatMappingStore.getState().removeSelectedSeat(plan.passengerId, flightId);
                }
            } catch {
                errors.push(`Seat removal failed for seat ${seatId}.`);
            }
        }
    }

    if (plan.deleteBundleRequired) {
        try {
            await handleDeleteBundle(plan.bundlesToDelete);
        } catch {
            errors.push('Bundle removal failed for one or more seat bundles.');
        }
    }

    if (plan.deleteServiceRequired) {
        try {
            await removeServicesCatalogue(checkoutId, plan.servicesToDelete);

            // Mirror exactly what deleteServiceAndUpdateState does:
            // 1. Remove from ancillary store's storedServices
            // 2. Sync ancillaryInitialState.selectedServices
            // 3. Rebuild cartServiceData
            // 4. Update globalStore.selectedServices
            const ancillaryStore = useAncillaryStore.getState();
            const { setSelectedServices, setCartServiceData } = useGlobalStore.getState();

            const updatedStoredServices = ancillaryStore.storedServices.filter(
                (s) => !plan.servicesToDelete.some((d) => d.id === s.id),
            );

            useAncillaryStore.setState((draft: any) => {
                draft.storedServices = updatedStoredServices;
                draft.ancillaryInitialState.selectedServices = updatedStoredServices;
            });

            setSelectedServices(updatedStoredServices);
            setCartServiceData(ancillaryStore.createCartData(updatedStoredServices));

            // Also remove from cartServiceData keyed map
            useGlobalStore.getState().removePendingServicesFromCartData(plan.servicesToDelete);
        } catch {
            errors.push('Service removal failed for one or more services.');
        }
    }

    if (errors.length > 0) {
        throw new Error(errors.join(' '));
    }
}
