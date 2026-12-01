import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json"
import { BookingStep } from "@/common/store/store/globalStore";
import { LoadingSpinner } from "@/common/components/ui/loading-spinner";
import { NoSeatSelection } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/noseatselection";
import { Legend } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/legend";
import { UseSeatMappingStore } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore";
import { useI18n } from "@/common/contexts/i18n-context";
import * as styles from "./seatmapping.css"
import { useMemo, useRef, useState, useEffect } from "react";
import { handleSeatLeave as handleSeatLeaveutils } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatToolTip";
import { SeatMapService } from "@/shared/services/seatMap/seatMapService";
import { PostSeatmapService } from "@/shared/services/postSeatmap";
import { isExitRowPosition, getWingAreaRowStyle, getColumnLabelForPosition, findFacilityByCoordinates, findSeatByCoordinates, getFacilityIcon, getCurrencySymbol, transformSeatData, getDynamicColumnLabelsForVisibleArea, hasSeatsInColumnForRowRange } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatMappingUtils";
import { useScrollHandling } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatScrollHandling';
import { getDesignSystemSeatType } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTypesutils";
import { SeatTooltip } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/SeatTooltip";
import { getNextPax } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatSuggesstion";
import { handleSeatClick, getSeatText, getPassengerInitials, checkSeatAvailabilityForPassenger } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleSeatSelection';
import { Seat, SelectedSeat, Icon, Button, Toaster } from "@nevioservicecenter/design-system"
import { Flightsegments } from "../types/segmentTab.types"
import { HoverSeatData } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatTooltip.types'
import { handleSeatHover } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatHoverUtils";
import { HandleAddSeat } from "../utils/handleAddseatUtils";
import { useGlobalStore, usePassengers } from "@/common/store/store/globalStore"
import { HandleUpdateSeat } from "../utils/handleUpdateSeatUtils";
import { useAncillaryStore } from "@/modules/prime-booking/components/ancillaries/store/ancillary.store";
import { passengerTypeCode } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/constantValues"
import { Passenger } from "../../../models/service-catalogue.model";
import { SeatsLeftPanel } from "./SeatsLeftPanel/SeatsLeftPanel";
import { useSeatsLeftPanelData } from "../../../hooks/useSeatsLeftPanelData";
import ComboConflictPopup from "../../ComboConflictPopup/ComboConflictPopup";
export interface SeatMapProps {
    selectedFlight: Flightsegments | null,
    flight: Flightsegments[],
    passenger: Passenger[],
    completePassengers: Passenger[],
    initialSelectedPassengerId?: string | null,
    usePostSeatMap?: boolean,
}



export function SeatMaps(SeatMapProps: SeatMapProps) {
    const { selectedFlight, flight, passenger, completePassengers, initialSelectedPassengerId, usePostSeatMap = false } = SeatMapProps;
    const activeStep = useGlobalStore((state) => state.activeStep);
    const bookingStep = useGlobalStore((state) => state.bookingStep);
    const isManageOrderFlow = activeStep === BookingStep.ManageOrder;
    const permissionFeatureUIID = isManageOrderFlow
        ? UI_KEY_Translation.features.manageOrder
        : UI_KEY_Translation.features.createOrder;
    const isOrderConfirmationFlow = bookingStep === "order-confirmation" && !isManageOrderFlow;
    const clearSeatsComponentUIID = isManageOrderFlow
        ? UI_KEY_Translation.components.manageOrderClearSeatsButton
        : isOrderConfirmationFlow
            ? UI_KEY_Translation.components.orderConfirmationClearSeatsButton
            : UI_KEY_Translation.components.clearSeatsBtn;
    const addServicesComponentUIID = isManageOrderFlow
        ? UI_KEY_Translation.components.manageOrderAddServicesButton
        : isOrderConfirmationFlow
            ? UI_KEY_Translation.components.orderConfirmationAddServicesButton
            : UI_KEY_Translation.components.addServicesBtn;
    const previousFlightComponentUIID = isManageOrderFlow
        ? UI_KEY_Translation.components.manageOrderPreviousButton
        : isOrderConfirmationFlow
            ? UI_KEY_Translation.components.orderConfirmationPreviousButton
            : UI_KEY_Translation.components.previousBtnSeatsAndServices;
    const nextFlightComponentUIID = isManageOrderFlow
        ? UI_KEY_Translation.components.manageOrderNextFlightButton
        : isOrderConfirmationFlow
            ? UI_KEY_Translation.components.orderConfirmationNextFlightButton
            : UI_KEY_Translation.components.nextFlightBtnSeatsAndServices;
    
    const { SeatMappingData, error, getSelectedSeatByPassenger, getSelectedSeatsByFlight, setError, setSeatMapData, removeSelectedSeatByFlight, UpdatedSelectedSeat, SelectedSeats } = UseSeatMappingStore();
    const { getHomeLabel } = useI18n();
    const paxDetails = passenger.filter((pax) => pax.type !== passengerTypeCode.infant)
    const [selectedPassenger, setSelectedPassenger] = useState<string>(initialSelectedPassengerId || paxDetails[0]?.id || '');
    const {fromConflictScreen,conflictFromLabel,conflictSourceScenario,resetServiceConflictScenario}=UseSeatMappingStore();
    const {navigateToOtherServices}=useAncillaryStore();
    useEffect(() => {
        if (paxDetails.length === 0) {
            return;
        }

        if (initialSelectedPassengerId && paxDetails.some(pax => pax.id === initialSelectedPassengerId) && selectedPassenger !== initialSelectedPassengerId) {
            setSelectedPassenger(initialSelectedPassengerId);
            return;
        }

        const isCurrentPassengerStillSelected = paxDetails.some(pax => pax.id === selectedPassenger);
        if (!isCurrentPassengerStillSelected && paxDetails.length > 0) {
            setSelectedPassenger(paxDetails[0].id);
        }
    }, [initialSelectedPassengerId, paxDetails, selectedPassenger]);

    const { flightDataLabelMapping } = useAncillaryStore();
    const retrieveOrderDetails = useGlobalStore((state) => state.retrieveOrderDetails);
    const { checkoutId, UpdateSeatFlightId, getConfirmedSeatsByFlightId, ConfirmedSeats, setConfirmedSeats, appendConfirmedSeat, updateConfirmedSeat } = useGlobalStore.getState();
    const orderId = retrieveOrderDetails?.response?.id || retrieveOrderDetails?.id || '';
    const seatContainerRef = useRef<HTMLDivElement>(null);
    const isInternalNavigationRef = useRef(false);
    const [Loading, SetLoading] = useState(false);
    const [NextLoading, SetNextLoading] = useState(false);
    const [PrevLoading, SetPrevLoading] = useState(false);
    const [addSeatDisable, SetAddSeatDisable] = useState(false);
    const [AddLoading, SetAddLoading] = useState(false);
    const [hasFetchedSeatMap, setHasFetchedSeatMap] = useState(false);
    const [HoveredSeat, setHoveredSeat] = useState<{ data: HoverSeatData | null }>(null)
    const [showToaster, setShowToaster] = useState<boolean>(false);
    const [apiError, setApiError] = useState<string>('');
    const [lastSubmittedSeatSignature, setLastSubmittedSeatSignature] = useState<string>('');
    const [currentFlightIndex, setCurrentFlightIndex] = useState<number>(0);
    const [currentFlight, setCurrentFlight] = useState<Flightsegments | null>(null);
    const [LastSegment, SetLastSegment] = useState(true);
    const [resolving, setResolving] = useState(false);
    const validFlights = useMemo(() => {
        return flight?.flatMap(f => f.flightId === '*' ? [] : [f]) || [];
    }, [flight]);
    const previousFlightIdsRef = useRef<Set<string>>(new Set());

    // Only this effect ever sets currentFlight, so a segment change triggers exactly one seat-map fetch
    useEffect(() => {
        if (validFlights && validFlights.length > 0) {
            const previousFlightIds = previousFlightIdsRef.current;
            const newlyAddedFlight = validFlights.find((f) => !previousFlightIds.has(f.flightId));
            const isFirstRun = previousFlightIds.size === 0;

            if (newlyAddedFlight && !isFirstRun) {
                // Jump to the segment the user just checked in the dropdown, fetching its seat map
                isInternalNavigationRef.current = true;
                setCurrentFlightIndex(validFlights.indexOf(newlyAddedFlight));
            } else if (isFirstRun || currentFlightIndex >= validFlights.length) {
                setCurrentFlightIndex(0);
            }
            previousFlightIdsRef.current = new Set(validFlights.map((f) => f.flightId));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [validFlights]);

    useEffect(() => {
        if (validFlights && validFlights[currentFlightIndex]) {
            setCurrentFlight(validFlights[currentFlightIndex]);
            SetLastSegment(currentFlightIndex === validFlights.length - 1);
        }
    }, [currentFlightIndex, validFlights]);

    useEffect(() => {
        if (UpdateSeatFlightId) {
            const matchedIndex = validFlights.findIndex(
                (flightSegment) => flightSegment.flightId === UpdateSeatFlightId
            );

            if (matchedIndex !== -1) {
                setCurrentFlightIndex(matchedIndex);
                setCurrentFlight(validFlights[matchedIndex]);
            }
        }
    }, [UpdateSeatFlightId, validFlights]);

    // Update current flight only when selectedFlight prop truly changes (external change),
    // ignoring re-renders where flightId is unchanged but validFlights/currentFlightIndex churned
    // (e.g. our own jump-to-newly-selected-segment), which would otherwise revert that jump.
    const previousSelectedFlightIdRef = useRef<string | undefined>(selectedFlight?.flightId);
    useEffect(() => {
        if (previousSelectedFlightIdRef.current === selectedFlight?.flightId) {
            return;
        }
        previousSelectedFlightIdRef.current = selectedFlight?.flightId;

        if (isInternalNavigationRef.current) {
            isInternalNavigationRef.current = false;
            return;
        }
        if (selectedFlight?.flightId && validFlights.length > 0) {
            const matchedIndex = validFlights.findIndex(f => f.flightId === selectedFlight.flightId);
            if (matchedIndex !== -1 && matchedIndex !== currentFlightIndex) {
                setCurrentFlightIndex(matchedIndex);
            }
        }
    }, [selectedFlight?.flightId, validFlights, currentFlightIndex]);
    let lastName: string|null = null;
    if (retrieveOrderDetails){
        lastName = retrieveOrderDetails.response.passengers[0].identityDetails.lastName
    }
  
    useEffect(() => {
        const fetchSeatMapData = async () => {
            if (currentFlight?.flightId) {
                try {
                    SetLoading(true);
                    setHasFetchedSeatMap(false);
                    setError("");
                    let SeatMapResponse;

                    if (usePostSeatMap) {
                        if (!orderId) {
                            SetLoading(false);
                            return;
                        }

                        SeatMapResponse = await PostSeatmapService.fetchSeatMapByOrderId(orderId, currentFlight.flightId, lastName);
                        if (SeatMapResponse) {
                        setSeatMapData(SeatMapResponse);
                        SetLoading(false);

                    }
                    } else {
                        if (!checkoutId) {
                            SetLoading(false);
                            return;
                        }

                        SeatMapResponse = await SeatMapService.fetchSeatMap(checkoutId, currentFlight.flightId);
                    }
                    if (SeatMapResponse) {
                        setSeatMapData(SeatMapResponse);
                    }
                }
                catch (error) {
                    setError(error);
                    const noSelectionEntry = { flightID: currentFlight.flightId, seat: [], noSelection: true, operationAirline: currentFlight?.operatingAirline };
                    const existingForFlight = useGlobalStore.getState().getConfirmedSeatsByFlightId(currentFlight.flightId);
                    if (existingForFlight.length === 0) {
                        appendConfirmedSeat(noSelectionEntry);
                    }
                    console.error('Failed to fetch seat map:', error);
                } finally {
                    setHasFetchedSeatMap(true);
                    SetLoading(false);
                    SetNextLoading(false);
                    SetPrevLoading(false);
                    console.error('Failed to fetch seat map:', error);
                }
            }
        };

        fetchSeatMapData();
    }, [currentFlight, checkoutId, orderId, usePostSeatMap]);
    const SeatMap = SeatMappingData?.data?.seatmaps
    const dimensions = SeatMap?.[0]?.decks?.[0]?.deckDimensions
    const Seats = SeatMap?.[0]?.decks?.[0]?.seats;
    const currencyCode = Seats?.[0]?.travelers?.[0]?.prices?.[0]?.currencyCode
    const Facilities = SeatMap?.[0]?.decks?.[0]?.facilities;
    const gridLength = dimensions?.length
    const gridWidth = dimensions?.width
    const startwings = dimensions?.startWingsX
    const endwings = dimensions?.endWingsX
    const exitRowsX = dimensions?.exitRowsX || []

    const handleSeatLeave = () => {
        handleSeatLeaveutils(setHoveredSeat);
    };

    const { currentVisibleRow, visibleRowRange } = useScrollHandling({
        dimensions,
        Seats,
        Facilities,
        seatContainerRef
    });

    const dynamicColumnLabels = useMemo(() => {
        if (!Seats || !gridWidth || !visibleRowRange) return [];
        return getDynamicColumnLabelsForVisibleArea(
            gridWidth,
            visibleRowRange.startRow,
            visibleRowRange.endRow,
            Seats,
            Facilities
        );
    }, [gridWidth, visibleRowRange, Seats, Facilities]);
    const handleToasterClose = () => {
        setShowToaster(false);
        setApiError('');
    };

    const handleCancelFlight = (setApiError: (error: string) => void, setShowToaster: (show: boolean) => void) => {
        try {
            if (currentFlight?.flightId) {
                removeSelectedSeatByFlight(currentFlight.flightId);
                console.log(`Removed selected seats for flight: ${currentFlight.flightId}`);
            }
        } catch (error) {
            setApiError(
                error instanceof Error
                    ? error.message
                    : 'Failed to cancel flight selection. Please try again.'
            );
            setShowToaster(true);
        }
    };

    const handlePreviousFlight = (setApiError: (error: string) => void, setShowToaster: (show: boolean) => void) => {
        try {
            if (currentFlightIndex > 0) {
                isInternalNavigationRef.current = true;
                const newIndex = currentFlightIndex - 1;
                setCurrentFlightIndex(newIndex);
                SetPrevLoading(true);
            }
        } catch (error) {
            SetPrevLoading(false);
            setApiError(
                error instanceof Error
                    ? error.message
                    : 'Failed to navigate to previous flight. Please try again.'
            );
            setShowToaster(true);
        }
    };
    const cartPassengers = usePassengers()
    const seatsLeftPanelData = useSeatsLeftPanelData({
        flightDetails: flight[currentFlightIndex],
        passengers: passenger,
        cartPassengers
    });

    const handleNextFlight = (setApiError: (error: string) => void, setShowToaster: (show: boolean) => void) => {
        try {
            const conflicts = seatsLeftPanelData?.passengers.map(pass=>pass.availableBundles.find(bundle=>pass.selectedBundle == bundle.seatBundleId)?.conflicts).flat().filter(c=>c!=undefined)
            if(conflicts?.length){
                setResolving(true);
            }
            else if (currentFlightIndex < validFlights.length - 1) {
                isInternalNavigationRef.current = true;
                const newIndex = currentFlightIndex + 1;
                setCurrentFlightIndex(newIndex);
                SetNextLoading(true);
            }
        } catch (error) {
            SetNextLoading(false);
            setApiError(
                error instanceof Error
                    ? error.message
                    : 'Failed to navigate to next flight. Please try again.'
            );
            setShowToaster(true);
        }
    };

    const handleUpdateSeat = () => {
         if (usePostSeatMap) {
            handleUpdateLocalSeat();
            return;
        }

        const conflicts = seatsLeftPanelData?.passengers.map((pass) => pass.availableBundles.find((bundle) => pass.selectedBundle == bundle.seatBundleId)?.conflicts).flat().filter((c) => c != undefined);

        if (conflicts?.length) {
            setResolving(true);
            return;
        }
        HandleUpdateSeat(currentFlight?.flightId!, SetAddLoading, setApiError, setShowToaster);
    }

    const ConformSeatByFlight = getConfirmedSeatsByFlightId(currentFlight?.flightId);

    const hasAnySeatsSelected = useMemo(() => {
        if (!currentFlight?.flightId) {
            return false;
        }

        return Object.keys(getSelectedSeatsByFlight(currentFlight.flightId)).length > 0;
    }, [currentFlight?.flightId, getSelectedSeatsByFlight, SelectedSeats]);

    const selectedSeatSignature = useMemo(() => {
        if (!currentFlight?.flightId) {
            return '';
        }

        const selectedSeatsByPassenger = getSelectedSeatsByFlight(currentFlight.flightId);
        const normalizedEntries = Object.entries(selectedSeatsByPassenger)
            .map(([passengerId, seatData]) => `${passengerId}:${seatData.seatNumber}`)
            .sort();

        return normalizedEntries.join('|');
    }, [currentFlight?.flightId, getSelectedSeatsByFlight, SelectedSeats]);

    useEffect(() => {
        if (addSeatDisable && hasAnySeatsSelected && selectedSeatSignature !== lastSubmittedSeatSignature) {
            SetAddSeatDisable(false);
        }
    }, [addSeatDisable, hasAnySeatsSelected, selectedSeatSignature, lastSubmittedSeatSignature]);

    const handleAddServiceClick = () => {
        const conflicts = seatsLeftPanelData?.passengers.map(pass=>pass.availableBundles.find(bundle=>pass.selectedBundle == bundle.seatBundleId)?.conflicts).flat().filter(c=>c!=undefined)
        if(conflicts?.length){
            setResolving(true);
        }
        else{
            setLastSubmittedSeatSignature(selectedSeatSignature);
            HandleAddSeat(SetAddLoading, SetAddSeatDisable, setApiError, setShowToaster, usePostSeatMap);
        }
        
    };

    // In manage-order, editing a locally-added seat must remove the old pending entry
    // for the flight and then stage the new selection (no checkoutId available).
    const handleUpdateLocalSeat = () => {
        if (currentFlight?.flightId) {
            const flightId = currentFlight.flightId;
            const { removePendingSeats, ConfirmedSeats, setConfirmedSeats, setUpdateSeatFlightId } = useGlobalStore.getState();
            // Remove old pending seat for this flight
            removePendingSeats([flightId]);
            // Clear the ConfirmedSeats entry for this flight so HandleAddSeat's
            // flightsToProcess logic doesn't skip it (it skips flights with seat.length > 0)
            setConfirmedSeats(ConfirmedSeats.Seat.filter((s) => s.flightID !== flightId));
            // Reset UpdateSeatFlightId so the button reverts from "Update Service" to "Add Service"
            setUpdateSeatFlightId(null);
        }
        handleAddServiceClick();
    };

    const canProceedOnLastSegment = LastSegment && error;
    return (
        <>
            <SeatsLeftPanel seatBundles={seatsLeftPanelData} />
            <ComponentVisibilityWrapper
                type="component"
                featureUI_ID={permissionFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["seatMap"]}
                defaultVisible={true}
                defaultEnable={true}
            >
                <div className={styles.seatMapOuter}>
                    <div className={styles.seatMapContainer}>
                        {!selectedFlight ? (
                            <div className={styles.noFlightSelection}>Please select a flight.</div>
                            ) :
                            <div className={styles.seatGridVertical}>

                                        {Loading || (!SeatMap?.length && !hasFetchedSeatMap && !error) ? (
                                            <div style={{ paddingTop: "100px" }}>
                                                <LoadingSpinner
                                                    size="lg"
                                                    text={getHomeLabel("loading", "Loading seat...")}
                                                />
                                            </div>
                                        ) : error || (!SeatMap?.length && hasFetchedSeatMap) ? (
                                            <NoSeatSelection
                                                operatingName={currentFlight?.operatingAirline}
                                            />
                                        ) : (
                                            <>
                                                <div className={styles.legendWrapper}>
                                                    <Legend />
                                                </div>
                                                <div className={styles.flightLabelRow}>
                                                    <div className={styles.flightLabel}>{currentFlight?.origin} - {currentFlight?.destination}</div>
                                                    <div className={styles.clearSeatsButtonWrapper}>
                                                        <ComponentVisibilityWrapper
                                                            type="component"
                                                            featureUI_ID={permissionFeatureUIID}
                                                            componentUI_ID={clearSeatsComponentUIID}
                                                            defaultVisible={true}
                                                            defaultEnable={true}
                                                        >
                                                            <Button
                                                                variant="secondary"
                                                                size="small"
                                                                testId="Clear All Seats"
                                                                disabled={!hasAnySeatsSelected}
                                                                onClick={() => handleCancelFlight(setApiError, setShowToaster)}
                                                            >
                                                                <Icon variant="clearseats" size="small" color="blue" />
                                                                Clear All Seats
                                                            </Button>
                                                        </ComponentVisibilityWrapper>
                                                    </div>
                                                </div>
                                                <div className={styles.seatMapWithLabel}>
                                                    <div
                                                        className={styles.seatContainerVertical}
                                                        ref={seatContainerRef}
                                                        role="application"
                                                        aria-label="Interactive seat map - use arrow keys to navigate seats"
                                                    >
                                                        <div className={styles.columnNumberContainerVertical}>
                                                            <div className={styles.columnNumberLeftSpacer}></div>
                                                            <div className={styles.columnNumberSpacerVertical}>
                                                                {Array.from({ length: gridWidth }, (_, y) => {
                                                                    const columnLabel = dynamicColumnLabels[y] || '';
                                                                    const hasSeatsInVisibleRange = hasSeatsInColumnForRowRange(
                                                                        y,
                                                                        visibleRowRange.startRow,
                                                                        visibleRowRange.endRow,
                                                                        Seats
                                                                    );

                                                                    return (
                                                                        <div key={y} className={styles.seatColumnVertical}>
                                                                            <div className={styles.columnLabelVertical}>
                                                                                {hasSeatsInVisibleRange ? columnLabel : ''}
                                                                            </div>
                                                                        </div>
                                                                    )
                                                                })}
                                                            </div>
                                                            <div className={styles.columnNumberRightSpacer}></div>
                                                        </div>
                                                        {Array.from({ length: gridLength }, (_, x) => {
                                                            const xCoordinate = x + 1;
                                                            const SeatatX = Seats?.find((seat: any) => seat.coordinates?.x === xCoordinate)
                                                            const RowNumber = SeatatX?.seatNumber ? SeatatX.seatNumber.match(/\d+/)?.[0] : null;
                                                            const HasSeatsInRow = Seats?.some((seat: any) => seat.coordinates?.x === xCoordinate)
                                                            return (
                                                                <div key={xCoordinate}>
                                                                    {isExitRowPosition(xCoordinate, exitRowsX) && (
                                                                        <div className={styles.exitRowSpacing}>
                                                                            <div>
                                                                                <Icon variant="leftarrow" size="large" />
                                                                            </div>
                                                                            <div className={styles.emergencyexit}>Emergency Exit</div>
                                                                            <div>
                                                                                <Icon variant="rightarrow" size="large" />
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                <div className={getWingAreaRowStyle({
                                                                    x: xCoordinate,
                                                                    startWings: startwings,
                                                                    endWings: endwings,
                                                                    baseRowClass: styles.seatRowVertical,
                                                                    wingClasses: {
                                                                        wingAreaRow: styles.wingAreaRow,
                                                                        wingAreaRowFirst: styles.wingAreaRowFirst,
                                                                        wingAreaRowLast: styles.wingAreaRowLast,
                                                                        wingAreaRowFirstAndLast: styles.wingAreaRowFirstAndLast
                                                                    }
                                                                })}>
                                                                    <div className={styles.leftRowNumberVertical}>{HasSeatsInRow ? RowNumber : ''}</div>
                                                                    <div className={styles.seatsVertical}>
                                                                        {Array.from({ length: gridWidth }, (_, y) => {
                                                                            const yCoordinate = y
                                                                            const seatAtCoords = findSeatByCoordinates(Seats, xCoordinate, yCoordinate)
                                                                            const facility = findFacilityByCoordinates(Facilities, xCoordinate, yCoordinate)
                                                                            if (facility) {
                                                                                return (
                                                                                    <div key={`${xCoordinate}-${yCoordinate}`} className={styles.facilityWrapper}>
                                                                                        <div className={styles.facilityIcon}>
                                                                                            <Icon
                                                                                                variant={getFacilityIcon(facility.code)}
                                                                                                size="large"
                                                                                            />
                                                                                        </div>
                                                                                    </div>
                                                                                )
                                                                            }

                                                                            if (seatAtCoords) {
                                                                                const SeatID = seatAtCoords.seatNumber
                                                                                const ActiveTraveler = seatAtCoords.travelers?.find(traveler => traveler.id === selectedPassenger)
                                                                                const isBundled = ActiveTraveler ? Boolean(ActiveTraveler.packServiceIds?.length > 0) : false;
                                                                                const selectedSeatForPassenger = getSelectedSeatByPassenger(selectedPassenger, currentFlight?.flightId)

                                                                                const { available, occupiedBy } = checkSeatAvailabilityForPassenger(SeatID, currentFlight?.flightId, selectedPassenger);
                                                                                const isOccupiedByOther = !available && occupiedBy;

                                                                                const tooltipPassengerId = isOccupiedByOther
                                                                                    ? occupiedBy!
                                                                                    : selectedPassenger;
                                                                                const selectedSeatForTooltipPassenger = getSelectedSeatByPassenger(
                                                                                    tooltipPassengerId,
                                                                                    currentFlight?.flightId,
                                                                                );
                                                                                const selectedSeatDataForTooltip = selectedSeatForTooltipPassenger?.seatData?.find(
                                                                                    (seatData: any) => seatData.seatnumber === SeatID,
                                                                                );
                                                                                const tooltipTraveler =
                                                                                    selectedSeatDataForTooltip?.traveler?.[0] ??
                                                                                    seatAtCoords.travelers?.find((traveler) => traveler.id === tooltipPassengerId);
                                                                                const SeatDataByPassenger = {
                                                                                    ...seatAtCoords,
                                                                                    travelers: tooltipTraveler ? [tooltipTraveler] : [],
                                                                                };
                                                                                const seatType = getDesignSystemSeatType(SeatDataByPassenger)
                                                                                const showCurrencySymbol = seatType === 'paid' ? true : false
                                                                                const currencySymbol = getCurrencySymbol(currencyCode);

                                                                                // Use completePassengers for seat text to avoid NaN when all passengers are deselected
                                                                                let SelectedSeatText = getSeatText(selectedPassenger, completePassengers, showCurrencySymbol, currencySymbol);
                                                                                if (isOccupiedByOther) {
                                                                                    SelectedSeatText = getPassengerInitials(occupiedBy!, completePassengers);
                                                                                }

                                                                                const isSelectedByCurrentPassenger = selectedSeatForPassenger?.seatData[0].seatnumber === SeatID;
                                                                                const shouldShowAsSelected = isSelectedByCurrentPassenger || isOccupiedByOther;
                                                                                const allPassengersDeselected = paxDetails.length === 0;
                                                                                const isCurrentPassengerChecked = paxDetails.some(pax => pax.id === selectedPassenger);
                                                                                const isOccupiedPassengerChecked = occupiedBy ? paxDetails.some(pax => pax.id === occupiedBy) : false;

                                                                                const canInteractWithSeat = allPassengersDeselected
                                                                                    ? false
                                                                                    : (isOccupiedByOther
                                                                                        ? isOccupiedPassengerChecked
                                                                                        : isCurrentPassengerChecked);

                                                                                const shouldDimSeat = !shouldShowAsSelected && !canInteractWithSeat;

                                                                                const onSeatClick = () => {
                                                                                    if (!canInteractWithSeat) {

                                                                                        return;
                                                                                    }
                                                                                    if (isOccupiedByOther && occupiedBy && isOccupiedPassengerChecked) {
                                                                                        setSelectedPassenger(occupiedBy);
                                                                                    }
                                                                                    const isSelected = handleSeatClick(Seats, SeatID, currentFlight, isOccupiedByOther ? occupiedBy! : selectedPassenger, paxDetails);

                                                                                    if (isSelected) {
                                                                                        const nextPax = getNextPax(paxDetails, currentFlight?.flightId);
                                                                                        if (nextPax) {
                                                                                            setSelectedPassenger(nextPax.id);
                                                                                        }
                                                                                    } else {
                                                                                        if (isOccupiedByOther && occupiedBy) {
                                                                                            setSelectedPassenger(occupiedBy);
                                                                                        }
                                                                                    }
                                                                                }
                                                                                return (
                                                                                    <ComponentVisibilityWrapper
                                                                                        key={`${xCoordinate}-${yCoordinate}`}
                                                                                        type="field"
                                                                                        featureUI_ID={permissionFeatureUIID}
                                                                                        componentUI_ID={UI_KEY_Translation.components["seatMap"]}
                                                                                        fieldUI_ID={UI_KEY_Translation.fields["seatMapSeatSelect"]}
                                                                                        defaultVisible={true}
                                                                                        defaultEnable={true}
                                                                                    >
                                                                                        <div className={styles.seatWrapper}>
                                                                                            <div
                                                                                                style={{
                                                                                                    position: 'relative',
                                                                                                    opacity: shouldDimSeat ? 0.4 : 1,
                                                                                                    pointerEvents: canInteractWithSeat ? 'auto' : 'none',
                                                                                                    cursor: canInteractWithSeat ? 'pointer' : 'not-allowed'
                                                                                                }}
                                                                                                onMouseEnter={(e) => {
                                                                                                    if (canInteractWithSeat) {
                                                                                                        handleSeatHover({
                                                                                                            seatID: SeatID,
                                                                                                            event: e,
                                                                                                            seat: SeatDataByPassenger,
                                                                                                            Dimension: dimensions,
                                                                                                            setHoveredSeat: setHoveredSeat
                                                                                                        });
                                                                                                    }
                                                                                                }}
                                                                                                onMouseLeave={canInteractWithSeat ? handleSeatLeave : undefined}
                                                                                            >
                                                                                                {shouldShowAsSelected ? (
                                                                                                    <SelectedSeat
                                                                                                        onClick={onSeatClick}
                                                                                                        seatText={SelectedSeatText}
                                                                                                        testId={`seat${SeatID}`}
                                                                                                        aria-label={`${isOccupiedByOther ? 'Occupied' : 'Selected'} seat ${SeatID}, ${isOccupiedByOther ? `by ${SelectedSeatText}` : ''} ${seatType} class`}
                                                                                                        role="button"
                                                                                                        tabIndex={0}
                                                                                                        isBundled={isBundled}
                                                                                                    />
                                                                                                ) : (
                                                                                                    <Seat
                                                                                                        type={seatType}
                                                                                                        onClick={onSeatClick}
                                                                                                        seatText={currencySymbol}
                                                                                                        testId={`seat${SeatID}`}
                                                                                                        aria-label={`Seat ${SeatID}, ${seatType} class, ${currencySymbol}`}
                                                                                                        role="button"
                                                                                                        tabIndex={0}
                                                                                                        isBundled={isBundled}
                                                                                                    />
                                                                                                )}
                                                                                            </div>
                                                                                        </div>
                                                                                    </ComponentVisibilityWrapper>
                                                                                )
                                                                            }

                                                                            return (
                                                                                <div key={`${xCoordinate}-${yCoordinate}`} className={styles.seatEmpty}></div>
                                                                            )
                                                                        })}
                                                                        </div>
                                                                        <div className={styles.rightRowNumberVertical}>{HasSeatsInRow ? RowNumber : ''}</div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                </div>
                                            </>
                                        )}
                            </div>
                        }
                    </div>
                </div>
                <div className={styles.buttonContainer}>
                    {fromConflictScreen && Object.keys(UpdatedSelectedSeat).length === 0 && <Button
                            variant="teritary"
                            size="medium"
                            onClick={() => {
                                resetServiceConflictScenario();
                                navigateToOtherServices(conflictSourceScenario!)
                            }}
                    >
                        Back to {conflictFromLabel}
                    </Button>}
                    <ComponentVisibilityWrapper
                        type="component"
                        featureUI_ID={permissionFeatureUIID}
                        componentUI_ID={previousFlightComponentUIID}
                        defaultVisible={true}
                        defaultEnable={true}
                    >
                        <Button
                            variant="secondary"
                            size="medium"
                            testId="Previous Flight"
                            disabled={currentFlightIndex === 0}
                            onClick={() => handlePreviousFlight(setApiError, setShowToaster)}
                        >
                            Previous Flight
                        </Button>
                    </ComponentVisibilityWrapper>
                    {UpdateSeatFlightId !== null && ConformSeatByFlight?.[0]?.seat.length > 0 ? (
                        <Button
                            variant="primary"
                            size="medium"
                            testId="UpdateSeat"
                            loading={AddLoading}
                            disabled={Object.keys(UpdatedSelectedSeat).length === 0}
                            onClick={handleUpdateSeat}
                        >
                            Update Service
                        </Button>
                    ) : (!LastSegment && ConformSeatByFlight.length > 0 && ConformSeatByFlight?.[0]?.noSelection === true) ? (
                        <ComponentVisibilityWrapper
                            type="component"
                            featureUI_ID={permissionFeatureUIID}
                            componentUI_ID={nextFlightComponentUIID}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                            <Button
                                variant="primary"
                                size="medium"
                                testId="Next Flight"
                                onClick={() => handleNextFlight(setApiError, setShowToaster)}
                            >
                                Next Flight
                            </Button>
                        </ComponentVisibilityWrapper>
                    ) : (usePostSeatMap && !LastSegment && validFlights.length > 1) ? (
                        <ComponentVisibilityWrapper
                            type="component"
                            featureUI_ID={permissionFeatureUIID}
                            componentUI_ID={nextFlightComponentUIID}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                            <Button
                                variant="primary"
                                size="medium"
                                testId="Next Flight"
                                onClick={() => handleNextFlight(setApiError, setShowToaster)}
                            >
                                Next Flight
                            </Button>
                        </ComponentVisibilityWrapper>
                    ) : LastSegment || (ConformSeatByFlight?.[0]?.noSelection === false && ConformSeatByFlight?.[0]?.seat.length === 0) || (ConformSeatByFlight.length === 0 && ConfirmedSeats.Seat.length !== 0 && ConfirmedSeats.Seat.some(seat => seat.noSelection !== true)) ? (
                        <ComponentVisibilityWrapper
                            type="component"
                            featureUI_ID={permissionFeatureUIID}
                            componentUI_ID={addServicesComponentUIID}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                            <Button
                                variant="primary"
                                size="medium"
                                testId="Add Seats"
                                loading={AddLoading}
                                disabled={(!hasAnySeatsSelected && !canProceedOnLastSegment) || addSeatDisable}
                                onClick={handleAddServiceClick}
                            >
                                Add Service
                            </Button>
                        </ComponentVisibilityWrapper>
                    ) : (
                        <ComponentVisibilityWrapper
                            type="component"
                            featureUI_ID={permissionFeatureUIID}
                            componentUI_ID={nextFlightComponentUIID}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                            <Button
                                variant="primary"
                                size="medium"
                                testId="Next Flight"
                                onClick={() => handleNextFlight(setApiError, setShowToaster)}
                            >
                                Next Flight
                            </Button>
                        </ComponentVisibilityWrapper>
                    )}
                </div>
                {HoveredSeat && (
                    <SeatTooltip {...HoveredSeat} />
                )}
                {resolving && (
                    <ComboConflictPopup 
                        serviceRegistryitems={seatsLeftPanelData?.passengers.map(pass=>pass.availableBundles.find(bundle=>pass.selectedBundle == bundle.seatBundleId)?.conflicts).flat().filter(c=>c!=undefined)!}
                        onClose={()=>setResolving(false)}
                    />
                )}
                <Toaster
                    variant="error"
                    content={apiError || ''}
                    position="top-right"
                    timer={5000}
                    showToaster={showToaster}
                    onClose={handleToasterClose}
                />
            </ComponentVisibilityWrapper>
        </>
    )
}
