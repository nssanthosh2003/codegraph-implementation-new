import { usePassengerStore, usePassengers, useLatestPassengerServiceResponse, useLatestPassengerServiceResponseStatus,usePassengerDisabledFlag,useResetPassenger, useUpdateLatestPassengerServiceResponseStatus, useSetSalesforceAutoFillPassengerId } from "@/modules/prime-booking/components/passengers-details";

/**
 * Common passenger hooks for cross-domain usage
 * These hooks provide a stable API for passenger data interactions
 */

export const useCommonPassengerData = () => {
    const passengers = usePassengers();
    const latestPassengerResponse = useLatestPassengerServiceResponse();
    const latestPassengerResponseStatus = useLatestPassengerServiceResponseStatus();
    const resetPassengers = useResetPassenger();
    const isPassengersDisabled = usePassengerDisabledFlag();
        const updateLatestPassengerServiceResponseStatus = useUpdateLatestPassengerServiceResponseStatus();


     const setPassengerComposerDisabled = usePassengerStore(state => state.setPassengerComposerDisabled);
    const setSalesforceAutoFillPassengerId = useSetSalesforceAutoFillPassengerId();

    return {
        passengers,
        latestPassengerResponse,
        latestPassengerResponseStatus,
        setPassengerComposerDisabled,
        setSalesforceAutoFillPassengerId,
        resetPassengers,
        updateLatestPassengerServiceResponseStatus
    }
};

export const usePassengerInitializer = () => {
    const { initializePassengersFromAPI, initializePassengerConfig } = usePassengerStore();
    return { initializePassengersFromAPI, initializePassengerConfig };
};