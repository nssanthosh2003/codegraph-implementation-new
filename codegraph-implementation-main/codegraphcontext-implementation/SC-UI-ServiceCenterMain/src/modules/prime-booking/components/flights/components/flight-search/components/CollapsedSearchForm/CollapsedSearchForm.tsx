import { Button, Icon } from "@nevioservicecenter/design-system";
import { useI18n } from "@/common/contexts/i18n-context";
import { useGlobalStore } from "@/common/store/globalStore";
import { useFlightResultStore } from "@/modules/prime-booking/components/flight-result/stores/store";
import { useCartStore } from "@/modules/prime-booking/components/cart/stores/cartStore";
import { formatCollapsedText } from "../../utils";
import { CollapsedSearchFormProps } from "../../models/flight-search.model";
import * as styles from "./CollapsedSearchForm.css";
import { useGlobalStore as useNewGlobalStore, useUiLocked,BookingStep } from "@/common/store/store/globalStore";
import { useCommonPassengerData } from "@/common/hooks/passenger.hooks";

export function CollapsedSearchForm({
  flightSearch,
  additionalPassengers,
  secondBoundData,
  setSearchMode,
  setSearchFormCollapsed,
  resetForm,
}: CollapsedSearchFormProps) {
  const { getHomeLabel } = useI18n();

  const {
    startNewSearch,
    startModifySearch,
    resetFiltersToDefault,
    clearCart,
    setCartOpen,
    setSelectedFareCardFromCart,
  } = useGlobalStore();

  const { reset: resetFlightResultStore } = useFlightResultStore();
  const { resetCartState } = useCartStore();
  const { clearPassengers, clearConfirmedSeat, clearFlightData, handleNewSearchClick } =
    useNewGlobalStore.getState();
  const uiLocked = useUiLocked();

  const { setPassengerComposerDisabled, updateLatestPassengerServiceResponseStatus,setSalesforceAutoFillPassengerId } = useCommonPassengerData();

  const handleNewSearch = () => {
    startNewSearch();
    // clearPassengers()
    handleNewSearchClick();
    setPassengerComposerDisabled(false);
    updateLatestPassengerServiceResponseStatus(false);
    setSalesforceAutoFillPassengerId(null);
    // clearConfirmedSeat()
    // clearFlightData()
  };

  const handleModifySearch = () => {
    startModifySearch();
    // Call handleModifySearchClick from new global store to clear connections
    const { handleModifySearchClick } = useNewGlobalStore.getState();
    handleModifySearchClick();

    // clearPassengers()
    updateLatestPassengerServiceResponseStatus(false);
    setPassengerComposerDisabled(false);
    setSalesforceAutoFillPassengerId(null);
    // clearConfirmedSeat()
    // clearFlightData()

    resetFiltersToDefault();
    setSearchFormCollapsed(false);
    setSearchMode("modify");
    resetFlightResultStore();
    resetCartState();
    clearCart();
    useNewGlobalStore.getState().setActiveStep(BookingStep.Flights);
    setCartOpen(false);
    setSelectedFareCardFromCart(null); // Clear fare card highlighting
  };

  const collapsedData = formatCollapsedText(
    flightSearch,
    additionalPassengers,
    secondBoundData,
  );

  if (!collapsedData) return null;
  const routeIconPath = collapsedData.isRoundTrip
    ? "/icons/sync_alt_24dp_28A745_FILL0_wght400_GRAD0_opsz24.svg"
    : "/icons/arrow_right_alt_24dp_28A745_FILL0_wght400_GRAD0_opsz24.svg";
  const secondaryDate = collapsedData.isMulticity
    ? collapsedData.secondTripDate
    : collapsedData.returnDate;

  return (
    <div className={styles.collapsedHeader}>
      <div>
        <span data-testid="search-info">
          <span className={styles.fromToText}>
            <span className={styles.routeCode}>{collapsedData.from}</span>
            <img
              src={routeIconPath}
              alt={collapsedData.isRoundTrip ? "Round trip" : "One way"}
              className={styles.routeIcon}
            />
            <span className={styles.routeCode}>{collapsedData.to}</span>
            {collapsedData.isMulticity &&
              collapsedData.secondFrom &&
              collapsedData.secondTo && (
                <>
                  <span className={styles.legDivider}>|</span>
                  <span className={styles.routeCode}>{collapsedData.secondFrom}</span>
                  <img
                    src="/icons/arrow_right_alt_24dp_28A745_FILL0_wght400_GRAD0_opsz24.svg"
                    alt="Multi-city second leg"
                    className={styles.routeIcon}
                  />
                  <span className={styles.routeCode}>{collapsedData.secondTo}</span>
                </>
              )}
          </span>
          <span className={styles.datePassengerText}>
            <span
              className="inline-block mr-1"
              style={{
                width: "4px",
                height: "4px",
                backgroundColor: "#DADADA",
                borderRadius: "8px",
                opacity: 1,
                verticalAlign: "middle",
                marginLeft: "4px",
              }}
            ></span>
            {collapsedData.tripDate}
            {secondaryDate && (
              <span className={styles.dividerLine}>-</span>
            )}
            {secondaryDate}
            <span
              className="inline-block mr-1"
              style={{
                width: "4px",
                height: "4px",
                backgroundColor: "#DADADA",
                borderRadius: "8px",
                opacity: 1,
                verticalAlign: "middle",
                marginLeft: "4px",
              }}
            ></span>
            {collapsedData.passengerList}
          </span>
        </span>
      </div>
      <div className={styles.searchButton}>
        <Button
          variant="underlined"
          onClick={handleNewSearch}
          disabled={uiLocked}
          testId="new-search-button"
        >
          {getHomeLabel("new_search", "New Search")}
        </Button>
        <Button
          variant="underlined"
          onClick={handleModifySearch}
          disabled={uiLocked}
          testId="modify-search-button"
        >
          {getHomeLabel("modify", "Modify")}
        </Button>
      </div>
    </div>
  );
}
