import { Maybe, Passengers } from "@/shared/services/one-shot-cart/api.models";
import { CombinedPassengerData, OneShotCartPassenger, PassengerErrorType } from "../models";
import type { PassengerLoyaltyData } from "../models/Passengerscommon.model";
import { processOneShotCartPassengers } from "./external.utils";

const passengerTypeOrder = {
    "ADT": 1,
    "CHD": 2,
    "INF": 3,
    "C15": 4,
    "INS": 5
};

export { passengerTypeOrder };

const sortOneShotCartInitialPassengerInformation = (apiPassengers: OneShotCartPassenger[]) => {
    return [...apiPassengers].sort((a, b) => {
        const orderA = passengerTypeOrder[a.passengerTypeCode as keyof typeof passengerTypeOrder];
        const orderB = passengerTypeOrder[b.passengerTypeCode as keyof typeof passengerTypeOrder];
        return orderA - orderB;
    });
}

const replacePassengerIdsToStoredPassengers = (passengers: CombinedPassengerData[], sortedApiPassengers: OneShotCartPassenger[]): CombinedPassengerData[] => {
    // Build a map from old passenger id -> new passengerId so INF associationId can be updated
    const oldToNewIdMap = new Map<string, string>();
    sortedApiPassengers.forEach((sortedApiPassenger, index) => {
        const oldId = passengers[index]?.id;
        if (oldId) oldToNewIdMap.set(oldId, sortedApiPassenger.passengerId);
    });

    return sortedApiPassengers.map((sortedApiPassenger, index) => {
        const storedPassenger = passengers[index];
        const updatedAssociationId =
            storedPassenger.passengerType === 'INF' && storedPassenger.personalDetails.associationId
                ? (oldToNewIdMap.get(storedPassenger.personalDetails.associationId) ?? storedPassenger.personalDetails.associationId)
                : storedPassenger.personalDetails.associationId;

        return {
            ...storedPassenger,
            id: sortedApiPassenger.passengerId,
            personalDetails: {
                ...storedPassenger.personalDetails,
                associationId: updatedAssociationId
            },
            _apiData: {
                ...storedPassenger._apiData,
                oldPassengerId: sortedApiPassenger.passengerId,
                passengerTypeCode: sortedApiPassenger.passengerTypeCode
            }
        };
    });
}

const replaceOldIdsToNew = (passengers: CombinedPassengerData[], apiPassengers: Maybe<Array<Maybe<Passengers>>>) => {

    console.log(`Combined passengers: ${JSON.stringify(passengers)}`);

    return passengers.map(passenger => {
        const apiPassenger = apiPassengers?.find(e => e?.oldPassengerId === passenger.id)!;

        // For INF passengers, associationId points to the ADT's (old) passengerId.
        // After reselection the ADT gets a new passengerId, so we must update
        // associationId to the ADT's NEW passengerId so the link is preserved.
        if (passenger.passengerType === 'INF' && passenger.personalDetails.associationId) {
            const adtApiPassenger = apiPassengers?.find(e => e?.oldPassengerId === passenger.personalDetails.associationId);

            if (adtApiPassenger) {
                return {
                    ...passenger,
                    id: apiPassenger.passengerId,
                    personalDetails: {
                        ...passenger.personalDetails,
                        associationId: adtApiPassenger.passengerId
                    },
                    _apiData: {
                        ...apiPassenger,
                        oldPassengerId: apiPassenger.oldPassengerId ?? undefined
                    }
                }
            }
        }

        const newContact = passenger.contact?.map(e => {

            const newEamilWithIds = apiPassenger.contacts?.find(f => f.oldContactId === e.email.id);
            const newPhoneWithIds = apiPassenger.contacts?.find(f => f.oldContactId === e.mobileNumber.id);

            const newEmail = {
                ...e.email,
                id: newEamilWithIds?.contactId ?? e.email.id
            };

            const newPhone = {
                ...e.mobileNumber,
                id: newPhoneWithIds?.contactId ?? e.mobileNumber.id
            };

            return {
                ...e,
                email: newEmail,
                mobileNumber: newPhone
            };
        });

        const oldPaxId = String(apiPassenger?.oldPassengerId);

        const result = {
            ...passenger,
            id: apiPassenger.passengerId,
            contact: newContact ?? passenger.contact,
            _apiData: {
                oldPassengerId: oldPaxId,
                passengerTypeCode: apiPassenger.passengerTypeCode
            }
        }

        console.log(`Replcaed IDS: ${JSON.stringify(result)}`);

        return result;
    })
}

const initializePassengerHelper = (apiPassengers: OneShotCartPassenger[], loyaltyData?: PassengerLoyaltyData[]) => {
    const convertedPassengers = processOneShotCartPassengers(apiPassengers)

    // Sort passengers based on passengerTypeOrder
    const sortedPassengers = convertedPassengers.sort((a, b) => {
        const orderA = passengerTypeOrder[a.passengerType as keyof typeof passengerTypeOrder] || 999
        const orderB = passengerTypeOrder[b.passengerType as keyof typeof passengerTypeOrder] || 999
        return orderA - orderB
    })

    // Assign typeIndex based on position within each passenger type
    const typeIndexCounters: Record<string, number> = {}
    const passengersWithTypeIndex = sortedPassengers.map((passenger, index) => {
        const passengerType = passenger.passengerType || 'UNKNOWN'

        // Initialize counter for this passenger type if not exists
        if (!typeIndexCounters[passengerType]) {
            typeIndexCounters[passengerType] = 0
        }

        // Increment counter and assign typeIndex
        typeIndexCounters[passengerType]++

        // If per-passenger loyalty array is provided, treat it as the only source of truth.
        // Missing entries are treated as blank (no fallback to type-level map) to avoid
        // cross-filling all passengers sharing the same passenger type.
        const loyalty = Array.isArray(loyaltyData)
            ? (loyaltyData[index] ?? { loyaltyProgram: '', memberId: '' })
            : { loyaltyProgram: '', memberId: '' };
        const hasLoyalty = !!(loyalty && (loyalty.loyaltyProgram || loyalty.memberId));
        const personalDetails = hasLoyalty
            ? { ...passenger.personalDetails, loyaltyProgram: loyalty!.loyaltyProgram, memberId: loyalty!.memberId }
            : passenger.personalDetails;

        // When loyalty values are pre-filled, set their error states to FALSE
        const errorInformation = hasLoyalty
            ? {
                ...passenger.errorInformation,
                personalDetails: {
                    ...passenger.errorInformation.personalDetails,
                    loyaltyProgram: PassengerErrorType.FALSE,
                    memberId: PassengerErrorType.FALSE
                }
            }
            : passenger.errorInformation;

        return {
            ...passenger,
            personalDetails,
            errorInformation,
            typeIndex: typeIndexCounters[passengerType]
        }
    })

    // Store the passengers with updated typeIndex
    return passengersWithTypeIndex
}

export {
    initializePassengerHelper,
    sortOneShotCartInitialPassengerInformation,
    replacePassengerIdsToStoredPassengers,
    replaceOldIdsToNew
   
}