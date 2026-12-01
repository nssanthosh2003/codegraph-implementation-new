import Image from 'next/image'
import { useI18n } from '@/common/contexts/i18n-context'
import { PassengerForm } from '../PassengerForm/PassengerForm'
import { useCheckoutId, usePassengers, useUpdateLatestPassengerServiceResponse, useUpdateLatestPassengerServiceResponseStatus, useUpdatePassengers, usePassengerDisabledFlag, useSetPassengerComposerDisabled, useSalesforceAutoFillPassengerId, useSetSalesforceAutoFillPassengerId, useUpdateContactIds, usePassengerStore } from '../../store/passenger.store'
import { useSetUiLocked, useUiLocked } from '@/common/store/store/globalStore'
// import { useCheckoutId, usePassengers, useUpdateLatestPassengerServiceResponse, useUpdateLatestPassengerServiceResponseStatus, useUpdatePassengers, usePassengerDisabledFlag, useSalesforceAutoFillPassengerId, useSetSalesforceAutoFillPassengerId, usePassengerStore } from '../../store/passenger.store'
import { initialPassengerErrorInformationFilteredByFieldConfig } from '../../utils/PassengerForm.utils'
import { useState, useEffect, useCallback, useRef } from 'react'
import * as styles from './PassengerFormComposer.css'
import * as navigationStyles from './NavigationTab.css';
import * as continueStyles from './ContinueButtonStyles.css';
import { PassengerFormComposerProps } from '../../models/PassengerFormComposer.models'
import { dynamicPassengerConfig as passengerConfig } from "../../config/DynamicPassengers.config.impl"
// import { passengerConfig } from "../../config/DemoPassenger.config.impl"
import { Button, Toaster } from '@nevioservicecenter/design-system'
import { usePassengerReducer } from '../../hooks/usePassengerReducer'
import { addPassengers } from '../../service/passenger.service'
import {
    getPassengerDisplayName,
    getPassengerShortDisplayName,
    getPassengerTypeAndSequence,
    shouldShowNavigationTabs,
    organizePassengersByType
} from '../../utils/Navigation.utils'
import { useGlobalStore as oldGlobalStore } from '@/common/store/globalStore';
import { BookingStep, useGlobalStore } from "@/common/store/store/globalStore";
import { useIsSecureFlight } from '@/common/store/store/globalStore';
import {
    hasLoyaltyEligibilityChanged,
    buildReconciliationPlan,
    getSeatEntriesForPassenger,
    getServiceEntriesForPassenger,
    executeReconciliation,
} from '../../service/loyaltyReconciliation.service'
import { useInView } from "react-intersection-observer";
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'
import { getPassengerThresholdForInView, mergePassengersWithStoreIds } from '../../utils/PassengerFormComposer.utilts'
import { useSalesforceCustomer } from '@/common/components/CustomerInfo/useSalesforceCustomer'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils'
import UI_KEY_Translation from '@/ui-key-translation.json'

/**
 * PassengerFormComposer - Manages multiple PassengerForm instances
 * Uses Zustand store for global state management and usePassengerReducer for centralized form state
 * Updated to use combined passenger structure and centralized state management
 */
export function PassengerFormComposer({
    // isSecureFlight = false
}: PassengerFormComposerProps) {
 
    const { getHomeLabel } = useI18n()
    const currentFeatureUIID = useCurrentFeatureUIID()
 
    // Get passenger data and update function from store
 
 
    const storePassengers = usePassengers()
    const checkoutId = useCheckoutId();
    const updatePassengers = useUpdatePassengers()
    const updateLatestPassengerServiceResponse = useUpdateLatestPassengerServiceResponse();
    const updateLatestPassengerServiceResponseStatus = useUpdateLatestPassengerServiceResponseStatus();
    const [showToaster, setShowToaster] = useState<boolean>(false);
    const [apiError, setApiError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [reconciliationFailed, setReconciliationFailed] = useState<boolean>(false);

    // Snapshot loyalty state at mount so reconciliation compares
    // "loyalty when user arrived at this step" vs "loyalty when Continue is clicked".
    // Reading from the global store inside handleContinue is unreliable because
    // the store may already hold the same values as the reducer (stale comparison).
    const loyaltySnapshotRef = useRef<Record<string, { memberId?: string; loyaltyProgram?: string }>>({})
    useEffect(() => {
        const snapshot: Record<string, { memberId?: string; loyaltyProgram?: string }> = {};
        useGlobalStore.getState().passengers.forEach((p) => {
            snapshot[p.id] = {
                memberId: p.personalDetails?.memberId,
                loyaltyProgram: p.personalDetails?.loyaltyProgram,
            };
        });
        loyaltySnapshotRef.current = snapshot;
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // run once on mount only
    const [tabTooltip, setTabTooltip] = useState<{ text: string; x: number; y: number } | null>(null);
    const isSecureFlight = useIsSecureFlight()
    // const isSecureFlight = false
    const isPassengerComposerDisabled = usePassengerDisabledFlag();
    const setPassengerComposerDisabled = useSetPassengerComposerDisabled();
    const setUiLocked = useSetUiLocked();
    const uiLocked = useUiLocked();

    
    const { latestPassengerServiceResponseStatus} = usePassengerStore();
    const updateContactIds = useUpdateContactIds();

    const salesforceDisplayData = useSalesforceCustomer()
    const salesforceAutoFillPassengerId = useSalesforceAutoFillPassengerId()
    const setSalesforceAutoFillPassengerId = useSetSalesforceAutoFillPassengerId()

    const handleSalesforceAutoFillToggle = useCallback((passengerId: string, checked: boolean) => {
        setSalesforceAutoFillPassengerId(checked ? passengerId : null)
    }, [setSalesforceAutoFillPassengerId])

  
 
   
 
    // Centralized passenger state management using usePassengerReducer with integrated associations
    const {
        passengerAssociations,    // Now comes from reducer - always in sync!
 
        updatePersonalDetails,
        updateContactInfo,
        addContactInfo,
        removeContactInfo,
        updateAddressInfo,
        addAddressInfo,
        removeAddressInfo,
        updateTravelDocument,
        addTravelDocument,
        removeTravelDocument,
        resetPassenger,
        updatePersonalError,
        updateContactError,
        updateAddressError,
        updateTravelDocumentError,
 
        updateAssociationSelection,  // New association management
 
        // Primary Contact functions
        setPrimaryContact,
        setContactInfoToggle,
        setDefaultPrimaryContact,

    isAllValid,
    getPassengerTitle, // New computed property
    getPassengerData,
    setSecureFlightForAll,
    syncPassengerApiIds,
    syncPassengersSnapshot,
    clearAllDirty,
  } = usePassengerReducer(
    storePassengers, // Initialize with data from store
    {
      enablePersistence: true,
      autoSave: false,
      storeActions: {
        updatePassengers, // Pass store update function
      },
      passengerConfig, // Pass passengerConfig for dropdown initialization
    },
  );

    const combinedPassengers = getPassengerData();
 
    const scrollRef = useRef<HTMLDivElement>(null);
    const tabsScrollRef = useRef<HTMLDivElement>(null);
    const passengerTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
    const [hasTabOverflow, setHasTabOverflow] = useState(false);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const updateArrowVisibility = useCallback(() => {
        const el = tabsScrollRef.current;
        if (!el) return;
        const hasOverflow = el.scrollWidth > el.clientWidth + 1;

        setHasTabOverflow(hasOverflow);

        if (!hasOverflow) {
            setCanScrollLeft(false);
            setCanScrollRight(false);
            return;
        }

        setCanScrollLeft(el.scrollLeft > 0);
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    }, []);

    const scrollTabs = useCallback((direction: 'left' | 'right') => {
        const el = tabsScrollRef.current;
        if (!el) return;
        const tabs = Array.from(el.children) as HTMLElement[];
        if (tabs.length === 0) return;
        if (direction === 'right') {
            // Find the first tab that is partially or fully hidden on the right
            const containerRight = el.scrollLeft + el.clientWidth;
            const nextTab = tabs.find(tab => tab.offsetLeft + tab.offsetWidth > containerRight + 1);
            if (nextTab) {
                el.scrollTo({ left: nextTab.offsetLeft, behavior: 'smooth' });
            }
        } else {
            // Find the first tab that is partially or fully hidden on the left
            const currentScrollLeft = el.scrollLeft;
            // Iterate from right to left to find the last tab starting before the scroll position
            let targetTab: HTMLElement | undefined;
            for (let i = tabs.length - 1; i >= 0; i--) {
                if (tabs[i].offsetLeft < currentScrollLeft - 1) {
                    targetTab = tabs[i];
                    break;
                }
            }
            if (targetTab) {
                // Scroll so this tab's right edge aligns with the container's right edge
                const targetScrollLeft = targetTab.offsetLeft + targetTab.offsetWidth - el.clientWidth;
                el.scrollTo({ left: Math.max(0, targetScrollLeft), behavior: 'smooth' });
            } else {
                el.scrollTo({ left: 0, behavior: 'smooth' });
            }
        }
    }, []);

    useEffect(() => {
        updateArrowVisibility();
    }, [combinedPassengers.length, updateArrowVisibility]);

    useEffect(() => {
        const el = tabsScrollRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return;

        const observer = new ResizeObserver(() => {
            updateArrowVisibility();
        });

        observer.observe(el);

        return () => {
            observer.disconnect();
        };
    }, [updateArrowVisibility]);
    // Sync isSecureFlight prop to all passengers
    useEffect(() => {
        if (typeof isSecureFlight === 'boolean') {
            setSecureFlightForAll(isSecureFlight);
        }
    }, [isSecureFlight, setSecureFlightForAll]);
 
    // Organize passengers by type using utility function
    const { adults, children, infants, youths, infantsWithSeat } = organizePassengersByType(combinedPassengers)
 
    // Create useInView hooks for each passenger
    const passengerInViewHooks = combinedPassengers.map(passenger => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const formRef = useRef<HTMLDivElement>(null);
        const { ref, inView, entry } = useInView({
            threshold: getPassengerThresholdForInView(passenger.passengerType),
            // rootMargin: '-10% 0px -60% 0px'
        });
        return {
            passengerId: passenger.id,
            ref,
            inView,
            entry,
            formRef
        };
    });

    const activePassengerId = passengerInViewHooks.find(passengerHook => passengerHook.inView)?.passengerId;

    useEffect(() => {
        const activePassengerIds = new Set(combinedPassengers.map(passenger => passenger.id));
        Object.keys(passengerTabRefs.current).forEach((passengerId) => {
            if (!activePassengerIds.has(passengerId)) {
                delete passengerTabRefs.current[passengerId];
            }
        });
    }, [combinedPassengers]);

    useEffect(() => {
        if (!activePassengerId) return;

        const activeTab = passengerTabRefs.current[activePassengerId];

        if (!activeTab || !tabsScrollRef.current) return;

        // Manually scroll the tabs bar so the active tab is visible.
        // We intentionally avoid scrollIntoView() here because it propagates
        // up through the overflow:hidden tabs wrapper all the way to the outer
        // BookingSteps scroll container, which pulls the page back to that
        // passenger's form (the "can't scroll to infant" bug).
        const tabsContainer = tabsScrollRef.current;
        const tabLeft = activeTab.offsetLeft;
        const tabRight = tabLeft + activeTab.offsetWidth;
        const containerScrollLeft = tabsContainer.scrollLeft;
        const containerWidth = tabsContainer.clientWidth;

 
        if (tabLeft < containerScrollLeft) {
            tabsContainer.scrollTo({ left: tabLeft, behavior: 'smooth' });
        } else if (tabRight > containerScrollLeft + containerWidth) {
            tabsContainer.scrollTo({ left: tabRight - containerWidth, behavior: 'smooth' });
        }

        updateArrowVisibility();
    }, [activePassengerId, updateArrowVisibility]);

    // Initialize travel documents when isSecureFlight becomes true
    useEffect(() => {
        if (isSecureFlight && combinedPassengers.length > 0) {
            combinedPassengers.forEach(passenger => {
                // Only add travel document if the passenger has none AND travel documents are actually needed for secure flights
                if (!passenger.travelDocument || passenger.travelDocument.length === 0) {
                    addTravelDocument(passenger.id)
                }
            })
        }
    }, [isSecureFlight]) // Only depend on isSecureFlight to prevent duplication
 
 
 
    // Association management now handled by usePassengerReducer - remove manual functions
    // updateAssociationSelection is now available from the hook

    // Check if all forms are valid
    const areAllFormsValid = isAllValid;



    // Handle toaster close
    const handleToasterClose = () => {
        setShowToaster(false);
        setApiError('');
    };
 
    // Handle continue button click
    const handleContinue = async () => {
        setReconciliationFailed(false);
        setLoading(true);
        setPassengerComposerDisabled(true);
        setUiLocked(true);
 
        // setDefaultPrimaryContact dispatches to the reducer AND returns the
        // updated passengers synchronously, avoiding the stale-closure problem.
        // const passengersForApi = setDefaultPrimaryContact();
        const passengersForApi = combinedPassengers;
        let successResult: Awaited<ReturnType<typeof addPassengers>> | null = null;
        const loyaltyChangedPassengerIds: string[] = [];
 
        try {
            // --- Loyalty reconciliation ---
            const { ConfirmedSeats, cartServiceData, checkoutId: globalCheckoutId } = useGlobalStore.getState();

            for (const currentPassenger of passengersForApi) {
                const snapshotLoyalty = loyaltySnapshotRef.current[currentPassenger.id] ?? {};
                const prevLoyalty = {
                    memberId: snapshotLoyalty.memberId,
                    loyaltyProgram: snapshotLoyalty.loyaltyProgram,
                };
                const currLoyalty = {
                    memberId: currentPassenger.personalDetails?.memberId,
                    loyaltyProgram: currentPassenger.personalDetails?.loyaltyProgram,
                };

                if (!hasLoyaltyEligibilityChanged(prevLoyalty, currLoyalty)) continue;

                // Catalogue pricing is loyalty dependent, so every changed passenger is tracked.
                loyaltyChangedPassengerIds.push(currentPassenger.id);

                const seatEntries = getSeatEntriesForPassenger(ConfirmedSeats.Seat, currentPassenger.id);
                const serviceEntries = getServiceEntriesForPassenger(cartServiceData, currentPassenger.id);

                if (seatEntries.length === 0) continue;

                const plan = buildReconciliationPlan(currentPassenger.id, seatEntries, serviceEntries);

                if (!plan.deleteSeatRequired && !plan.deleteBundleRequired) continue;

                await executeReconciliation(plan, globalCheckoutId!);
            }

            if (loyaltyChangedPassengerIds.length > 0) {
                await useAncillaryStore.getState().removeServicesForPassengers(loyaltyChangedPassengerIds);
            }
            // --- End loyalty reconciliation ---
            const result = await addPassengers(passengersForApi, passengerAssociations, checkoutId, isSecureFlight,latestPassengerServiceResponseStatus);
            successResult = result;
            if (result?.passengers) {
                updateContactIds(passengersForApi, result.passengers)
                // Clear dirty flag so the reducer unmount cleanup skips writing
                // stale local state back to the Zustand store, which would overwrite
                // the contact IDs just set by updateContactIds.
                clearAllDirty()
            } else {
                updatePassengers(passengersForApi); // Update passenger store (local)
            }
            if(result?.warnings){
                const warnings = result.warnings.map(w => w.detail).join(', ');
                useGlobalStore.getState().setPassengerWarning(warnings);
            } else {
                useGlobalStore.getState().setPassengerWarning(null);
            }

            if (result && result.passengers) {
                updateContactIds(passengersForApi, result.passengers);

                // Merge frequentFlyerId/Tid from store (written by updateContactIds) into
                // the full form-data snapshot.  The store draft only holds skeleton data, so
                // we keep passengersForApi as the base and overlay the API-assigned FF IDs.
                const storeStateAfterUpdate = usePassengerStore.getState().passengers;
                const { updatedPassengers, apiIdUpdates } = mergePassengersWithStoreIds(passengersForApi, storeStateAfterUpdate);

                // Sync FF IDs into reducer stateRef synchronously so the unmount-save
                // effect persists them even when navigation happens in the same batch.
                syncPassengerApiIds(apiIdUpdates);
                syncPassengersSnapshot(updatedPassengers);

                updatePassengers(updatedPassengers);
                useGlobalStore.getState().setPassengers(updatedPassengers);
            } else {
                updatePassengers(passengersForApi);
                useGlobalStore.getState().setPassengers(passengersForApi);
            }

            // Update passenger response status first so journey bar enables Seats step
            updateLatestPassengerServiceResponseStatus(true);
            updateLatestPassengerServiceResponse(result);

            // if (loyaltyChanged) {
            //     useAncillaryStore.getState().markCatalogueStale();
            // }

            // Re-baseline so a later edit compares against what was just saved.
            const savedSnapshot: Record<string, { memberId?: string; loyaltyProgram?: string }> = {};
            passengersForApi.forEach((p) => {
                savedSnapshot[p.id] = {
                    memberId: p.personalDetails?.memberId,
                    loyaltyProgram: p.personalDetails?.loyaltyProgram,
                };
            });
            loyaltySnapshotRef.current = savedSnapshot;

             const { collapsibleSections, setPassengerApiComplete, setBookingStep, setCollapsibleSections } = oldGlobalStore.getState();
            setPassengerApiComplete(true);
            setBookingStep('seat');
            setCollapsibleSections({
                ...collapsibleSections,
                guestDetails: false,
                seat: true,
            });

            // Then navigate to Seats step
            useGlobalStore.getState().setActiveStep(BookingStep.Seats);

            useGlobalStore.getState().setPassengers(passengersForApi); // Update global store

            setPassengerComposerDisabled(false);
        }

        catch (error) {
            const apiErr = error instanceof Error ? (error as Error & { headers?: Record<string, string>; rawResponse?: import('@/common/store/globalStore').ApiRawResponse }) : null;
            const errorMessage = apiErr?.message ?? 'Failed to save passenger details. Please try again.';
            setApiError(errorMessage);
            setShowToaster(true);
            if (
                errorMessage.toLowerCase().includes('removal failed') ||
                errorMessage.toLowerCase().includes('seat removal') ||
                errorMessage.toLowerCase().includes('service removal')
            ) {
                setReconciliationFailed(true);
            }
        } finally {
            setPassengerComposerDisabled(false);
            setUiLocked(false);
            setLoading(false);
            
            if (successResult) {
                useGlobalStore.getState().setPassengers(usePassengerStore.getState().passengers);
            }
        }
    }
 
    return (
         <ComponentVisibilityWrapper
                    type="component"
                    featureUI_ID={currentFeatureUIID}
                    componentUI_ID={UI_KEY_Translation.components.passengerDetails}
                    defaultVisible={true}
                    defaultEnable={true}
                >
        <div className={`${styles.scrollableWrapper} ${styles.responsiveScrollableWrapper} ${isPassengerComposerDisabled ? styles.scrollableWhenDisabled : ''}`}>
            
            {tabTooltip && (
                <div
                    className={navigationStyles.fixedTooltip}
                    style={{ left: tabTooltip.x, top: tabTooltip.y }}
                >
                    {tabTooltip.text}
                </div>
            )}
            <Toaster
                variant="error"
                content={apiError || ''}
                position="top-right"
                timer={5000}
                showToaster={showToaster}
                onClose={handleToasterClose}
            />
 
            {/* Navigation Tabs */}
            {shouldShowNavigationTabs(adults, children, infants, youths, infantsWithSeat) && (
                <div className={`${navigationStyles.navigationContainer} ${navigationStyles.responsiveNavigationContainer}`}>
                    <div className={navigationStyles.navigationTabsWrapper}>
                        <div
                            ref={tabsScrollRef}
                            className={`${navigationStyles.navigationTabs} ${navigationStyles.responsiveNavigationTabs}`}
                            onScroll={updateArrowVisibility}
                        >
                            {passengerInViewHooks.map((passengerHook) => {
                                const passenger = combinedPassengers.find(p => p.id === passengerHook.passengerId);
                                if (!passenger) return null;
                                const { type, sequence } = getPassengerTypeAndSequence(passenger, adults, children, infants, youths, infantsWithSeat)
                                const isActive = passengerHook.inView;
                                const fullPassengerName = getPassengerDisplayName(passenger, type, sequence)
                                const shortPassengerName = getPassengerShortDisplayName(passenger, type, sequence)
                                return (
                                    <ComponentVisibilityWrapper
                                        key={passenger.id}
                                        type="component"
                                        featureUI_ID={currentFeatureUIID}
                                        componentUI_ID={UI_KEY_Translation.components.passengerNavigationBtn}
                                        defaultVisible={true}
                                        defaultEnable={true}
                                    >
                                    <button
                                        key={passenger.id}
                                        ref={(element) => {
                                            passengerTabRefs.current[passenger.id] = element;
                                        }}
                                        data-passenger-tab-id={passenger.id}
                                        className={`${navigationStyles.navigationTab} ${navigationStyles.responsiveNavigationTab} ${isActive ? navigationStyles.activeTab : ''}`}
                                        aria-label={`Navigate to ${fullPassengerName}`}
                                        aria-current={isActive ? 'true' : undefined}
                                        onMouseEnter={(e) => {
                                            const rect = e.currentTarget.getBoundingClientRect();
                                            setTabTooltip({
                                                text: fullPassengerName,
                                                x: rect.left + rect.width / 2,
                                                y: rect.bottom + 8
                                            });
                                        }}
                                        onMouseLeave={() => setTabTooltip(null)}
                                        onClick={() => {
                                            if (passengerHook.formRef?.current) {
                                                passengerHook.formRef.current.scrollIntoView({
                                                    behavior: 'smooth',
                                                    block: 'start',
                                                    inline: 'start'
                                                });
                                            }
                                        }}
                                    >
                                        <span className={navigationStyles.navigationTabLabel}>{shortPassengerName}</span>
                                    </button>
                                    </ComponentVisibilityWrapper>
                                )
                            })}
                        </div>
                        {hasTabOverflow && (
                            <div className={navigationStyles.navArrowGroup}>
                                <button
                                    className={`${navigationStyles.navArrowButton} ${!canScrollLeft ? navigationStyles.navArrowButtonDisabled : ''}`}
                                    onClick={() => scrollTabs('left')}
                                    aria-label="Scroll tabs left"
                                    disabled={!canScrollLeft}
                                    // style={{background : 'linear-gradient(to right, #eff0f1bc 10%, #FFFFFF 90%)'}}
                                >
                                    <Image
                                        src="/icons/arrow_back_ios_24dp_28A745_FILL0_wght400_GRAD0_opsz24.svg"
                                        alt=""
                                        width={15}
                                        height={15}
                                    />
                                </button>
                                <button
                                    className={`${navigationStyles.navArrowButton} ${!canScrollRight ? navigationStyles.navArrowButtonDisabled : ''}`}
                                    onClick={() => scrollTabs('right')}
                                    aria-label="Scroll tabs right"
                                    disabled={!canScrollRight}
                                >
                                    <Image
                                        src="/icons/arrow_forward_ios_24dp_28A745_FILL0_wght400_GRAD0_opsz24.svg"
                                        alt=""
                                        width={15}
                                        height={15}
                                    />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
                )}

            <div ref={scrollRef} className={`${styles.scrollableContent} ${styles.responsiveScrollableContent} ${isPassengerComposerDisabled ? styles.scrollableWhenDisabled : ''}`}>
                {/* Passenger Forms */}
                <div className={`${styles.passengerFormsContainer} ${isPassengerComposerDisabled ? styles.disabledWrapper : ''}`}>
                    {combinedPassengers.map((passenger, index) => {
                        // Get field configuration for this passenger type
                        const fieldConfig = passengerConfig.getFieldConfig(passenger.passengerType);
                        if (!fieldConfig) return null;
 
                        // Get current passenger state from reducer
 
                        // Create callback function to get current error information from store
                        const getErrorInformation = () => {
                            // Get current error information from combined passenger data
                            const currentPassengerError = passenger.errorInformation;
 
                            // Filter error information based on field configurations
                            const filteredErrorInformation = initialPassengerErrorInformationFilteredByFieldConfig(
                                {
                                    id: passenger.id,
                                    typeIndex: passenger.typeIndex,
                                    passengerType: passenger.passengerType,
                                    personalDetails: currentPassengerError.personalDetails,
                                    contact: currentPassengerError.contact,
                                    address: currentPassengerError.address,
                                    travelDocument: isSecureFlight ? currentPassengerError.travelDocument : undefined,
                                    resetFlag: false // resetFlag no longer needed for initialization
                                },
                                fieldConfig.fieldConfigs
                            );
 
                            return filteredErrorInformation;
                        };
 
                        // Create grouped reducer props with raw reducer functions
                        const reducerProps = {
                            // State from reducer
                            passengerState: passenger,
                            passengerAssociations,
 
                            // Raw reducer functions - pass directly without wrapping
                            updatePersonalDetails,
                            updateContactInfo,
                            addContactInfo,
                            removeContactInfo,
                            updateAddressInfo,
                            addAddressInfo,
                            removeAddressInfo,
                            updateTravelDocument: isSecureFlight ? updateTravelDocument : undefined,
                            addTravelDocument: isSecureFlight ? addTravelDocument : undefined,
                            removeTravelDocument: isSecureFlight ? removeTravelDocument : undefined,
                            resetPassenger,
 
                            // Error handling functions
                            updatePersonalError,
                            updateContactError,
                            updateAddressError,
                            updateTravelDocumentError: isSecureFlight ? updateTravelDocumentError : undefined,
 
                            // Association handlers from reducer
                            updateAssociationSelection,
 
                            // Primary Contact functions
                            setPrimaryContact,
                            setContactInfoToggle,

                            // Computed functions from reducer
                            getPassengerTitle,
 
                            // Additional props moved into reducerProps
                            getErrorInformation,
                        };
 
                        const passengerHook = passengerInViewHooks.find(hook => hook.passengerId === passenger.id);
 
                        return (
                            <div key={passenger.id}
                                data-passenger-id={passenger.id}
                                ref={passengerHook?.ref}
                            >
                                <PassengerForm
                                    passengerId={passenger.id}
                                    fieldConfigWrapper={fieldConfig}
                                    typeIndex={passenger.typeIndex}
                                    isSecureFlight={isSecureFlight}
                                    isFormLocked={isPassengerComposerDisabled || loading || uiLocked}
                                    reducerProps={reducerProps}
                                    isLast={index === combinedPassengers.length - 1}
                                    formRef={passengerHook?.formRef}
                                    salesforceData={salesforceDisplayData}
                                    isSalesforceAutoFillChecked={salesforceAutoFillPassengerId === passenger.id}
                                    isSalesforceAutoFillDisabled={salesforceAutoFillPassengerId !== null && salesforceAutoFillPassengerId !== passenger.id}
                                    onSalesforceAutoFillToggle={(checked) => handleSalesforceAutoFillToggle(passenger.id, checked)}
                                    
                                    
                                />
                            </div>
                        )
                    })}
                </div>
            </div>
 
            {/* Sticky Continue Button */}
            <div className={`${styles.stickyBottomContainer} ${styles.responsiveStickyBottom}`}>
                <div className={continueStyles.continueButtonContainer}>
                    <ComponentVisibilityWrapper
                        type="component"
                        featureUI_ID={currentFeatureUIID}
                        componentUI_ID={UI_KEY_Translation.components.continueButton}
                        defaultVisible={true}
                        defaultEnable={true}
                    >
                    <Button
                        onClick={handleContinue}
                        disabled={!areAllFormsValid || isPassengerComposerDisabled || uiLocked || reconciliationFailed}
                        size="large"
                        variant='primary'
                        loading={loading}
                        testId="continue-button"
                    >
                        {getHomeLabel("continue", "Continue")}
                    </Button>
                    </ComponentVisibilityWrapper>
                </div>
            </div>
        </div>
        </ComponentVisibilityWrapper>
    )
}