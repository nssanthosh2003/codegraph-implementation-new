import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { useIsManageOrderFlow } from "@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow";
import { LoadingSpinner } from "@/common/components/ui/loading-spinner";
import { NoSeatSelection } from "@/modules/prime-booking/components/order-confirmation/components/seats/components/noseatselection";
import { useI18n } from "@/common/contexts/i18n-context";
import * as styles from "./seatmapping.css"
import { useMemo, useRef, useState, useEffect } from "react";
import {
    isExitRowPosition,
    getWingAreaRowStyle,
    findFacilityByCoordinates,
    findSeatByCoordinates,
    getFacilityIcon,
    getCurrencySymbol,
    getDynamicColumnLabelsForVisibleArea,
    hasSeatsInColumnForRowRange,
} from "@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatMappingUtils";
import { useScrollHandling } from "@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatScrollHandling";
import { getDesignSystemSeatType } from "@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatTypesutils";
import { SeatTooltip } from "@/modules/prime-booking/components/order-confirmation/components/seats/components/SeatTooltip";
import { createseatHighlights } from "@/modules/prime-booking/components/order-confirmation/components/seats/utils/seatsuggestions";
import {
    handleSeatClick,
    getSeatText,
    getPassengerInitials,
    checkSeatAvailabilityForPassenger,
} from "@/modules/prime-booking/components/order-confirmation/components/seats/utils/seatselection";
import { Seat, SelectedSeat, Icon, Toaster } from "@nevioservicecenter/design-system";
import { handleSeatHover,handleSeatLeaveutils } from "@/modules/prime-booking/components/order-confirmation/components/seats/utils/seatHoverUtils";
import { passengerTypeCode } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/constantValues";
import { PostSeatmapService } from "@/shared/services/postSeatmap/postSeatmapService";
import { useManageOrderStore } from "@/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore";
import { useGlobalStore } from "@/common/store/store/globalStore";
import { Flight,Passenger,HoverSeatData} from "@/modules/prime-booking/components/order-confirmation/components/seats/models/postseat.type";

export interface SingleFlightSeatMapProps {
    currentFlight: Flight;
    selectedpassenger: string;
    passengers: Passenger[];
}

export function SingleFlightSeatMap({ currentFlight, selectedpassenger, passengers }: SingleFlightSeatMapProps) {
    const isManageOrderFlow = useIsManageOrderFlow();
    const permissionFeatureUIID = isManageOrderFlow
        ? UI_KEY_Translation.features.manageOrder
        : UI_KEY_Translation.features.createOrder;
    const { getSelectedSeatByPassenger } = useManageOrderStore();
    const { getHomeLabel } = useI18n();
    const { seatMapResponse, setSeatMapResponse } = useManageOrderStore();
    const retrieveOrderDetails = useGlobalStore((state) => state.retrieveOrderDetails);
    const orderId = retrieveOrderDetails?.response?.id;

    const paxDetails = passengers.filter((pax: Passenger) => pax.passengerType !== passengerTypeCode.infant);

    const seatContainerRef = useRef<HTMLDivElement>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [SuggestionSeat, setSuggestionSeat] = useState<string[]>([]);
    const [HoveredSeat, setHoveredSeat] = useState<{ data: HoverSeatData | null }>(null);
    const [showToaster, setShowToaster] = useState(false);
    const [apiError, setApiError] = useState("");
    const lastName = retrieveOrderDetails.response.passengers[0].identityDetails.lastName
  

    useEffect(() => {
        if (!orderId || !currentFlight?.flightId) {
            return;
        }
        setLoading(true);
        setError(false);
        PostSeatmapService.fetchSeatMapByOrderId(orderId, currentFlight.flightId, lastName)
            .then(setSeatMapResponse)
            .catch((err) => {
                console.error("Failed to fetch seat map:", err);
                setError(true);
            })
            .finally(() => setLoading(false));
    }, [orderId, currentFlight.flightId]);

    const SeatMap = (seatMapResponse as any)?.data?.seatmaps;
    const dimensions = SeatMap?.[0]?.decks?.[0]?.deckDimensions;
    const Seats = SeatMap?.[0]?.decks?.[0]?.seats;
    const currencyCode = Seats?.[0]?.travelers?.[0]?.prices?.[0]?.currencyCode;
    const Facilities = SeatMap?.[0]?.decks?.[0]?.facilities;
    const gridLength = dimensions?.length;
    const gridWidth = dimensions?.width;
    const startwings = dimensions?.startWingsX;
    const endwings = dimensions?.endWingsX;
    const exitRowsX = dimensions?.exitRowsX || [];

    const highlightedSeats = createseatHighlights(currentFlight.flightId, Seats, paxDetails, selectedpassenger ,setSuggestionSeat);
    const handleSeatLeave = () => handleSeatLeaveutils(setHoveredSeat);

    const { visibleRowRange } = useScrollHandling({ dimensions, Seats, Facilities, seatContainerRef });

    const dynamicColumnLabels = useMemo(() => {
        if (!Seats || !gridWidth || !visibleRowRange) return [];
        return getDynamicColumnLabelsForVisibleArea(gridWidth, visibleRowRange.startRow, visibleRowRange.endRow, Seats, Facilities);
    }, [gridWidth, visibleRowRange, Seats, Facilities]);

    return (
        <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={permissionFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["seatMap"]}
            defaultVisible={true}
            defaultEnable={true}
        >
            <div className={styles.seatMapContainer}>
                <div className={styles.seatGridVertical}>
                    {loading ? (
                        <div style={{ paddingTop: "100px" }}>
                            <LoadingSpinner size="lg" text={getHomeLabel("loading", "Loading seat...")} />
                        </div>
                    ) : error ? (
                        <NoSeatSelection operatingName={currentFlight?.operationAirlineName} />
                    ) : (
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
                                        {Array.from({ length: gridWidth ?? 0 }, (_, y) => {
                                            const columnLabel = dynamicColumnLabels[y] || "";
                                            const hasSeatsInVisibleRange = hasSeatsInColumnForRowRange(y, visibleRowRange.startRow, visibleRowRange.endRow, Seats);
                                            return (
                                                <div key={y} className={styles.seatColumnVertical}>
                                                    <div className={styles.columnLabelVertical}>
                                                        {hasSeatsInVisibleRange ? columnLabel : ""}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className={styles.columnNumberRightSpacer}></div>
                                </div>
                                {Array.from({ length: gridLength ?? 0 }, (_, x) => {
                                    const xCoordinate = x + 1;
                                    const SeatatX = Seats?.find((seat: any) => seat.coordinates?.x === xCoordinate);
                                    const RowNumber = SeatatX?.seatNumber ? SeatatX.seatNumber.match(/\d+/)?.[0] : null;
                                    const HasSeatsInRow = Seats?.some((seat: any) => seat.coordinates?.x === xCoordinate);
                                    return (
                                        <div key={xCoordinate}>
                                            {isExitRowPosition(xCoordinate, exitRowsX) && (
                                                <div className={styles.exitRowSpacing}>
                                                    <div><Icon variant="leftarrow" size="large" /></div>
                                                    <div><Icon variant="rightarrow" size="large" /></div>
                                                </div>
                                            )}
                                            <div
                                                className={getWingAreaRowStyle({
                                                    x: xCoordinate,
                                                    startWings: startwings,
                                                    endWings: endwings,
                                                    baseRowClass: styles.seatRowVertical,
                                                    wingClasses: {
                                                        wingAreaRow: styles.wingAreaRow,
                                                        wingAreaRowFirst: styles.wingAreaRowFirst,
                                                        wingAreaRowLast: styles.wingAreaRowLast,
                                                        wingAreaRowFirstAndLast: styles.wingAreaRowFirstAndLast,
                                                    },
                                                })}
                                            >
                                                <div className={styles.leftRowNumberVertical}>{HasSeatsInRow ? RowNumber : ""}</div>
                                                <div className={styles.seatsVertical}>
                                                    {Array.from({ length: gridWidth ?? 0 }, (_, y) => {
                                                        const yCoordinate = y;
                                                        const seatAtCoords = findSeatByCoordinates(Seats, xCoordinate, yCoordinate);
                                                        const facility = findFacilityByCoordinates(Facilities, xCoordinate, yCoordinate);

                                                        if (facility) {
                                                            return (
                                                                <div key={`${xCoordinate}-${yCoordinate}`} className={styles.facilityWrapper}>
                                                                    <div className={styles.facilityIcon}>
                                                                        <Icon variant={getFacilityIcon(facility.code)} size="large" />
                                                                    </div>
                                                                </div>
                                                            );
                                                        }

                                                        if (seatAtCoords) {
                                                            const SeatID = seatAtCoords.seatNumber;
                                                            const ActiveTraveler = seatAtCoords.travelers?.find((traveler: any) => traveler.id === selectedpassenger);
                                                            const SeatDataByPassenger = { ...seatAtCoords, travelers: ActiveTraveler ? [ActiveTraveler] : [] };
                                                            const selectedSeatForPassenger = getSelectedSeatByPassenger(selectedpassenger, currentFlight.flightId);
                                                            const isSuggested = SuggestionSeat.includes(SeatID);
                                                            const seatType = getDesignSystemSeatType(SeatDataByPassenger);
                                                            const shouldHighlight = isSuggested && ["free", "paid", "extraLegRoom", "bassinet"].includes(seatType);
                                                            const showCurrencySymbol = seatType === "paid";
                                                            const currencySymbol = getCurrencySymbol(currencyCode);

                                                            const { available, occupiedBy } = checkSeatAvailabilityForPassenger(SeatID, currentFlight.flightId, selectedpassenger);
                                                            const isOccupiedByOther = !available && occupiedBy;

                                                            let SelectedSeatText = getSeatText(selectedpassenger, paxDetails, showCurrencySymbol, currencySymbol);
                                                            if (isOccupiedByOther) {
                                                                SelectedSeatText = getPassengerInitials(occupiedBy!, paxDetails);
                                                            }

                                                            const isSelectedByCurrentPassenger = selectedSeatForPassenger?.seatData[0].seatnumber === SeatID;
                                                            const shouldShowAsSelected = isSelectedByCurrentPassenger || isOccupiedByOther;

                                                            const onSeatClick = () => {
                                                                const isSelected = handleSeatClick(Seats, SeatID, currentFlight, selectedpassenger, paxDetails, SuggestionSeat);
                                                                isSelected ? highlightedSeats(SeatID) : setSuggestionSeat([]);
                                                            };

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
                                                                            className={shouldHighlight ? styles.suggestedSeat : undefined}
                                                                            style={{ position: "relative" }}
                                                                            onMouseEnter={(e) => handleSeatHover({ seatID: SeatID, event: e, seat: SeatDataByPassenger, Dimension: dimensions, setHoveredSeat })}
                                                                            onMouseLeave={handleSeatLeave}
                                                                        >
                                                                            {shouldShowAsSelected ? (
                                                                                <SelectedSeat
                                                                                    onClick={onSeatClick}
                                                                                    seatText={SelectedSeatText}
                                                                                    testId={`seat${SeatID}`}
                                                                                    aria-label={`${isOccupiedByOther ? "Occupied" : "Selected"} seat ${SeatID}`}
                                                                                    role="button"
                                                                                    tabIndex={0}
                                                                                />
                                                                            ) : (
                                                                                <Seat
                                                                                    type={seatType}
                                                                                    onClick={onSeatClick}
                                                                                    seatText={currencySymbol}
                                                                                    testId={`seat${SeatID}`}
                                                                                    aria-label={`Seat ${SeatID}, ${seatType} class`}
                                                                                    role="button"
                                                                                    tabIndex={0}
                                                                                />
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </ComponentVisibilityWrapper>
                                                            );
                                                        }

                                                        return <div key={`${xCoordinate}-${yCoordinate}`} className={styles.seatEmpty}></div>;
                                                    })}
                                                </div>
                                                <div className={styles.rightRowNumberVertical}>{HasSeatsInRow ? RowNumber : ""}</div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {HoveredSeat && <SeatTooltip {...HoveredSeat} />}
            <Toaster
                variant="error"
                content={apiError || ""}
                position="top-right"
                timer={5000}
                showToaster={showToaster}
                onClose={() => { setShowToaster(false); setApiError(""); }}
            />
        </ComponentVisibilityWrapper>
    );
}
