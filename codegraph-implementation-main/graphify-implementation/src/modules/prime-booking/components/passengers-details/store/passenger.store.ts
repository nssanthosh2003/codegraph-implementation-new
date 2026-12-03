
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { CombinedPassengerData } from '../models/PassengerDetails.models'
import type { PassengerStore, OneShotCartPassenger } from '../models/Passengerscommon.model'
import { passengerConfig } from '../config/Passenger.config.impl'
import { dynamicPassengerConfig } from "../config/DynamicPassengers.config.impl";
import { passengerConfig as pc } from '../config/DemoPassenger.config.impl'
import passengerConfigData from './passenger.config.json'
import { AddPassengerResponse, Passenger } from '@/shared/services/passengers/api.models'
import { PassengerTypes, Country, FrequentFlyerPrograms, PassengerTypeConfig } from "@/shared/services/searchPanel"
import { useGlobalStore } from "@/common/store/store/globalStore";
import { initializePassengerHelper, replaceOldIdsToNew, replacePassengerIdsToStoredPassengers, sortOneShotCartInitialPassengerInformation } from "../utils/PassengerStore.utils";
import { Maybe, Passengers } from '@/shared/services/one-shot-cart/api.models'

// Initial store state
const initialState = {
    checkoutId: "",
    passengers: [] as CombinedPassengerData[],
    initialLoyaltyData: [],
    latestPassengerServiceResponseStatus: false,
    latestPassengerServiceResponse: {} as AddPassengerResponse,
    oneShotCartPassengers: [] as OneShotCartPassenger[],
    isPassengerComposerDisabled: false,
    salesforceAutoFillPassengerId: null as string | null
}

type FrequentFlyerWithIdentifiers = {
    id?: string | null;
    tid?: string | null;
    companyCode?: string | null;
    cardNumber?: string | null;
};

// Create Zustand store
const usePassengerStore = create<PassengerStore>()(
    immer((set, get) => ({
        ...initialState,



        replacingPassengerIds: (apiPassengers: Maybe<Array<Maybe<Passengers>>>, checkoutId: string) => {
            const { setPassengers } = useGlobalStore.getState();

            set((draft) => {
                // Replace passenger IDs in stored passengers with those from API

                draft.passengers = replaceOldIdsToNew(draft.passengers, apiPassengers);
                draft.checkoutId = checkoutId;
                draft.oneShotCartPassengers = (apiPassengers ?? []).filter(
                    (p): p is NonNullable<typeof p> => p !== null
                ) as OneShotCartPassenger[];
                setPassengers(draft.passengers);
            })
        },


        initializePassengersFromAPI: (
            apiPassengers: OneShotCartPassenger[],
            checkoutId: string,
            loyaltyData
        ) => {
            set((draft) => {
                if (draft.passengers.length > 0) {
                    // Preserve existing form data on re-init and only replace passenger ids.
                    const sortedApiPassengers = sortOneShotCartInitialPassengerInformation(apiPassengers);
                    draft.passengers = replacePassengerIdsToStoredPassengers(draft.passengers, sortedApiPassengers);
                } else {
                    // First time initialization: apply per-passenger loyalty prefill.
                    draft.passengers = initializePassengerHelper(apiPassengers, loyaltyData);
                    draft.initialLoyaltyData = loyaltyData ?? [];
                }

                draft.checkoutId = checkoutId;
                draft.oneShotCartPassengers = apiPassengers;
            })
        },

        updateContactIds: (storePassengers: CombinedPassengerData[], apiPassengers: Passenger[]) => {
            set((draft) => {
                draft.passengers.forEach(localPassenger => {
                    const apiPassenger = apiPassengers.find(apiP => apiP.id === localPassenger.id);
                    if (!apiPassenger) return;

                    const formPassenger = storePassengers.find(sp => sp.id === localPassenger.id);
                    if (formPassenger) {
                        // Base this draft passenger on fresh reducer/form snapshot first,
                        // then enrich with API-returned ids.
                        localPassenger.contact = (formPassenger.contact || []).map((contact) => ({
                            ...contact,
                            mobileNumber: {
                                ...contact.mobileNumber
                            },
                            email: {
                                ...contact.email
                            }
                        }));
                        localPassenger.personalDetails = {
                            ...localPassenger.personalDetails,
                            ...formPassenger.personalDetails
                        };
                    }

                    if (Array.isArray(localPassenger.contact)) {
                        localPassenger.contact = localPassenger.contact.map((localContact) => {
                            const updatedMobile = {
                                ...localContact.mobileNumber
                            };
                            const updatedEmail = {
                                ...localContact.email
                            };

                            if (localContact.mobileNumber && apiPassenger?.contactDetails?.mobile) {
                                const apiMobile = apiPassenger.contactDetails.mobile.find(apiM => apiM.tid === localContact.mobileNumber.tid);
                                if (apiMobile?.id) updatedMobile.id = apiMobile.id;
                            }
                            if (localContact.email && apiPassenger?.contactDetails?.email) {
                                const apiEmail = apiPassenger.contactDetails.email.find(apiE => apiE.tid === localContact.email.tid);
                                if (apiEmail?.id) updatedEmail.id = apiEmail.id;
                            }

                            return {
                                ...localContact,
                                mobileNumber: updatedMobile,
                                email: updatedEmail
                            };
                        });
                    }

                    // Use storePassengers (= passengersForApi, the fresh form data) for loyalty matching.
                    // The Zustand draft.passengers may have stale/empty loyaltyProgram because user's
                    // typed data lives in local reducer until unmount.
                    const formPersonalDetails = formPassenger?.personalDetails;
                    const personalDetails = localPassenger.personalDetails;

                    const apiFrequentFlyers = (apiPassenger.frequentFlyer ?? []) as FrequentFlyerWithIdentifiers[];
                    if (apiFrequentFlyers.length === 0) {
                        // API explicitly returned no frequent flyer records for this passenger
                        // (e.g. patch delete success), so clear locally cached identifiers.
                        personalDetails.frequentFlyerId = '';
                        personalDetails.frequentFlyerTid = '';
                        return;
                    }

                    if (!formPersonalDetails?.loyaltyProgram?.trim() || !formPersonalDetails?.memberId?.trim()) return;

                    let matchedFrequentFlyer: FrequentFlyerWithIdentifiers | undefined;

                    if (formPersonalDetails.frequentFlyerTid) {
                        matchedFrequentFlyer = apiFrequentFlyers.find(ff => ff?.tid === formPersonalDetails.frequentFlyerTid);
                    }
                    if (!matchedFrequentFlyer) {
                        matchedFrequentFlyer = apiFrequentFlyers.find(
                            ff => ff?.companyCode === formPersonalDetails.loyaltyProgram && ff?.cardNumber === formPersonalDetails.memberId
                        );
                    }
                    if (!matchedFrequentFlyer && apiFrequentFlyers.length === 1) {
                        matchedFrequentFlyer = apiFrequentFlyers[0];
                    }

                    if (matchedFrequentFlyer?.id) personalDetails.frequentFlyerId = matchedFrequentFlyer.id;
                    if (matchedFrequentFlyer?.tid) personalDetails.frequentFlyerTid = matchedFrequentFlyer.tid;
                });
            });
        },

        // Update passengers data (replaces entire array)
        updatePassengers: (passengerData: CombinedPassengerData[]) => {
            set((draft) => {
                // Replace the entire passengers array with incoming parameter
                draft.passengers = passengerData
            })
        },

        resetPassenger: () => {
            set((draft) => {
                draft.passengers = initializePassengerHelper(
                    draft.oneShotCartPassengers,
                    draft.initialLoyaltyData
                );
                draft.isPassengerComposerDisabled = false;
            })
        },

        clearPassengerInformation: () => {
            set((draft) => {
                draft.passengers = [];
                draft.initialLoyaltyData = [];
                // draft.initialLoyaltyData = [];
                draft.oneShotCartPassengers = [];
                draft.checkoutId = "";
                draft.isPassengerComposerDisabled = false;
                draft.latestPassengerServiceResponseStatus = false;
            })
        },

        getPassengers: () => {
            return get().passengers;
        },

        updateLatestPassengerServiceResponseStatus: (status: boolean) => {
            set((draft) => {
                draft.latestPassengerServiceResponseStatus = status;
            })
        },

        updateLatestPassengerServiceResponse: (response: AddPassengerResponse) => {
            set((draft) => {
                draft.latestPassengerServiceResponse = response;
            })
        },

        setPassengerComposerDisabled: (disabled: boolean) =>
            set((draft) => {
                draft.isPassengerComposerDisabled = disabled;
            }),

        setSalesforceAutoFillPassengerId: (passengerId: string | null) => set((draft) => {
            draft.salesforceAutoFillPassengerId = passengerId;
        }),

        // Initialize passenger configuration
        // initializePassengerConfig: (passengerTypes: Array<PassengerTypes>, countryData?: Array<Country>, frequentFlyerPrograms?: Array<FrequentFlyerPrograms>) => {
        //     // passengerConfig.setFieldConfig(passengerTypes, countryData);
        //     pc.setFieldConfig(passengerConfigData.passengerTypes, countryData, frequentFlyerPrograms);

        initializePassengerConfig: (
            passengerTypes: Array<PassengerTypes>,
            countryData?: Array<Country>,
            frequentFlyerPrograms?: Array<FrequentFlyerPrograms>
        ) => {
            pc.setFieldConfig(
                passengerConfigData.passengerTypes,
                countryData,
                frequentFlyerPrograms
            );
        },
         initializeDynamicPassengerConfig: (passengerConfig: Array<PassengerTypeConfig>, countryData?: Array<Country>, frequentFlyerPrograms?: Array<FrequentFlyerPrograms>) => {
            dynamicPassengerConfig.setFieldConfig(passengerConfig, countryData, frequentFlyerPrograms);
        }
    }))
);

// Initialize config once
// pc.setFieldConfig(passengerConfigData.passengerTypes);

// ✅ Selectors
export const usePassengers = () => usePassengerStore(state => state.passengers);
export const useUpdatePassengers = () => usePassengerStore(state => state.updatePassengers);
export const useResetPassenger = () => usePassengerStore(state => state.resetPassenger);
export const useCheckoutId = () => usePassengerStore(state => state.checkoutId);

export const useLatestPassengerServiceResponseStatus = () =>
    usePassengerStore(state => state.latestPassengerServiceResponseStatus);

export const useUpdateLatestPassengerServiceResponseStatus = () =>
    usePassengerStore(state => state.updateLatestPassengerServiceResponseStatus);

export const useSetPassengerComposerDisabled = () =>
    usePassengerStore(state => state.setPassengerComposerDisabled);

export const useLatestPassengerServiceResponse = () =>
    usePassengerStore(state => state.latestPassengerServiceResponse);

export const useUpdateLatestPassengerServiceResponse = () =>
    usePassengerStore(state => state.updateLatestPassengerServiceResponse);

export const useInitializePassengerConfig = () =>
    usePassengerStore(state => state.initializePassengerConfig);

export const usePassengerDisabledFlag = () =>
    usePassengerStore(state => state.isPassengerComposerDisabled);

export const useSalesforceAutoFillPassengerId = () =>
    usePassengerStore(state => state.salesforceAutoFillPassengerId);

export const useSetSalesforceAutoFillPassengerId = () =>
    usePassengerStore(state => state.setSalesforceAutoFillPassengerId);

export const useClearPassengerInformation = () =>
    usePassengerStore(state => state.clearPassengerInformation);

export const useUpdateContactIds = () =>
    usePassengerStore(state => state.updateContactIds);
export const useSetDynamicPassengerConfig = () => usePassengerStore(state => state.initializeDynamicPassengerConfig) 


// Export main store
export { usePassengerStore, passengerConfig };
