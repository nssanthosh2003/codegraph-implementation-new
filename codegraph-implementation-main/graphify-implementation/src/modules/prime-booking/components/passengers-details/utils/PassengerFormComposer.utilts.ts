import { PassengerAssociation, CombinedPassengerData, ContactInfo } from "../models";

function initializePassengerAssociationItem (passengerId: string): PassengerAssociation {
    return {
        passengerId: passengerId,
        passengerTitle: "",
        isSelected: false,
        selectedBy: ""
    };
}

const typeToThresholdMap: Record<string, number> = {
    "ADT": 0.5,
    "*": 0.85
}

function getPassengerThresholdForInView (typeCode: string) {
    const threshold = typeToThresholdMap[typeCode];
    if (!threshold) {
        return typeToThresholdMap["*"];
    }

    return threshold;
}

type PassengerApiIdUpdate = {
    passengerId: string;
    frequentFlyerId: string;
    frequentFlyerTid: string;
};

function mergeContactsFromStoreByTid(
    formContacts: ContactInfo[] | undefined,
    storeContacts: ContactInfo[] | undefined
): ContactInfo[] {
    return (formContacts || []).map((formContact, index) => {
        const byTid = (storeContacts || []).find((storeContact) =>
            (storeContact.mobileNumber?.tid && storeContact.mobileNumber.tid === formContact.mobileNumber?.tid)
            || (storeContact.email?.tid && storeContact.email.tid === formContact.email?.tid)
        );
        const storeContact = byTid || (storeContacts || [])[index];
        if (!storeContact) return formContact;

        return {
            ...formContact,
            mobileNumber: {
                ...formContact.mobileNumber,
                id: storeContact.mobileNumber?.id || formContact.mobileNumber?.id
            },
            email: {
                ...formContact.email,
                id: storeContact.email?.id || formContact.email?.id
            }
        };
    });
}

function mergePassengersWithStoreIds(
    passengersForApi: CombinedPassengerData[],
    storeStateAfterUpdate: CombinedPassengerData[]
): {
    updatedPassengers: CombinedPassengerData[];
    apiIdUpdates: PassengerApiIdUpdate[];
} {
    const apiIdUpdates: PassengerApiIdUpdate[] = [];

    const updatedPassengers = passengersForApi.map((passenger) => {
        const storePassenger = storeStateAfterUpdate.find((storeP) => storeP.id === passenger.id);
        if (!storePassenger) return passenger;

        const frequentFlyerId = storePassenger.personalDetails.frequentFlyerId || '';
        const frequentFlyerTid = storePassenger.personalDetails.frequentFlyerTid || '';

        apiIdUpdates.push({
            passengerId: passenger.id,
            frequentFlyerId,
            frequentFlyerTid
        });

        return {
            ...passenger,
            contact: mergeContactsFromStoreByTid(passenger.contact, storePassenger.contact),
            personalDetails: {
                ...passenger.personalDetails,
                frequentFlyerId,
                frequentFlyerTid
            }
        };
    });

    return {
        updatedPassengers,
        apiIdUpdates
    };
}

export {
    initializePassengerAssociationItem,
    getPassengerThresholdForInView,
    mergeContactsFromStoreByTid,
    mergePassengersWithStoreIds
};

export type {
    PassengerApiIdUpdate
};