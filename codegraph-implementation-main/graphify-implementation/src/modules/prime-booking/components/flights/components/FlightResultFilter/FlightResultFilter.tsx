import React, { useState } from "react";
import {
  FilterDropdown,
  Button,
} from "@nevioservicecenter/design-system";
import * as styles from "./flightResultFilter.css";
import { Connection } from "../../models/FlightResultLists/flightData.models";
import {
  mapFiltersModelToUI,
  hasSelectedFilters,
  generateDynamicPriceRanges,
  extractFareTypesByCabinSelection,
} from "../../utils/filter-operations";
import { getCabinColumns } from "../../utils";
import {
  getCabinHighlightInfo,
  getStopFilterInfo,
} from "../../utils/flightFilter";

import { handleConnectionButtonClick } from "../../utils/connection-state-manager";
import { useGlobalStore } from "@/common/store/globalStore";
import { ComponentVisibilityWrapper } from "../../../visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils";
import { useFlightResultsStore } from "../../store";
import { useUiLocked } from "@/common/store/store/globalStore";

interface FlightResultFilterProps {
  connections: Connection[];
  activeConnectionIndex: number;
  flightUpdate: number;
  onConnectionChange: (index: number) => void;
  onFilterChange: (filters: any) => void;
  onCabinHighlight?: (highlightInfo: any[]) => void;
  onStopFilter?: (stopFilterInfo: any[]) => void;
  onTimeWindowFilter?: (timeWindow: string[]) => void;
  onArrivalTimeFilter?: (arrivalTime: string[]) => void;
  onDurationFilter?: (duration: string) => void;
  onFareTypeFliter?: (fareType: string[]) => void;
  onPriceRangeFilter?: (priceRange: string) => void; // Add price range filter prop
  // New props for collapsible flights section
  isFlightsEnabled?: boolean;
  collapsibleSections?: any;
  toggleSection?: (section: string) => void;
  isSearchFormCollapsed?: boolean;
  isSearching?: boolean;
  cartItems?: any[];
}

export function FlightResultFilter({
  connections,
  activeConnectionIndex,
  flightUpdate,
  onConnectionChange,
  onFilterChange,
  onCabinHighlight,
  onStopFilter,
  onTimeWindowFilter,
  onArrivalTimeFilter,
  onDurationFilter,
  onFareTypeFliter,
  onPriceRangeFilter,
  isFlightsEnabled = true,
  collapsibleSections = { flights: true },
  toggleSection = () => {},
  isSearchFormCollapsed = true,
  isSearching = false,
  cartItems = [],
}: FlightResultFilterProps) {
  const currentFeatureUIID = useCurrentFeatureUIID();
  const previousActiveConnectionIndexRef = React.useRef<number | null>(null);

  const {
    flightUpdateIndex,
    clearFlightResultTrigger,
    setActiveConnectionIndex,
    setFlightUpdateIndex,
  } = useGlobalStore();
  const {
    expandedColumn,
    setExpandedRow,
    setExpandedColumn,
  } = useFlightResultsStore();
  const isUiLocked = useUiLocked();

  // If flightUpdateIndex is set and valid, switch to that connection
  React.useEffect(() => {

    if (
      flightUpdate !== null &&
      flightUpdate >= 0 &&
      flightUpdate < connections.length &&
      flightUpdate !== activeConnectionIndex
    ) {
      onConnectionChange(flightUpdate);
      setActiveConnectionIndex(flightUpdate);
    }
    if (
      flightUpdateIndex !== null &&
      flightUpdateIndex >= 0 &&
      flightUpdateIndex < connections.length
    ) {
      if (flightUpdateIndex !== activeConnectionIndex) {
        onConnectionChange(flightUpdateIndex);
      }
      // Reset flightUpdateIndex after handling
      setFlightUpdateIndex(null);
    }
  }, [
    flightUpdate,
    flightUpdateIndex,
    connections.length,
  ]);
  const [selectedFilters, setSelectedFilters] = useState({
    cabin: [] as string[],
    stop: "",
    price: "",
    timeWindow: "",
    arrivalTime: "",
    duration: "",
    fareType: "",
  });
  const activeConnection = connections[activeConnectionIndex];
  const filters = activeConnection?.filters;
  const hasFiltersSelected =
    selectedFilters.cabin.length > 0 ||
    selectedFilters.timeWindow.length > 0 ||
    selectedFilters.arrivalTime.length > 0 ||
    hasSelectedFilters({
      stop: selectedFilters.stop,
      price: selectedFilters.price,
      duration: selectedFilters.duration,
      fareType: selectedFilters.fareType,
    });
  const getEmptyFilters = () => ({
    cabin: [] as string[],
    stop: "",
    price: "",
    timeWindow: "",
    arrivalTime: "",
    duration: "",
    fareType: "",
  });

  const applyClearAllFilters = () => {
    const clearedFilters = getEmptyFilters();
    setSelectedFilters(clearedFilters);
    onFilterChange({ ...clearedFilters, cabin: "" });

    // Clear all specific filter callbacks to ensure FlightResultList reflects changes
    onCabinHighlight?.([]);
    onStopFilter?.([]);
    onTimeWindowFilter?.([]);
    onArrivalTimeFilter?.([]);
    onDurationFilter?.("");
    onFareTypeFliter?.([]);
    onPriceRangeFilter?.("");
  };

  React.useEffect(() => {
    if (previousActiveConnectionIndexRef.current === null) {
      previousActiveConnectionIndexRef.current = activeConnectionIndex;
      return;
    }

    if (previousActiveConnectionIndexRef.current !== activeConnectionIndex) {
      applyClearAllFilters();
    }

    previousActiveConnectionIndexRef.current = activeConnectionIndex;
  }, [activeConnectionIndex]);

  // Generate dynamic price ranges based on current connection data
  const priceOptions = React.useMemo(() => {
    const dynamicRanges = generateDynamicPriceRanges(activeConnection);
    return [{ label: "All Prices", value: "" }, ...dynamicRanges];
  }, [activeConnection]);

  const fareTypeOptions = React.useMemo(() => {
    const cabinFareTypes = extractFareTypesByCabinSelection(
      activeConnection,
      selectedFilters.cabin,
    );

    // Fall back to API-provided fare types if SKU-based extraction yields none.
    const sourceFareTypes =
      cabinFareTypes.length > 0 ? cabinFareTypes : filters?.fareType || [];

    return mapFiltersModelToUI(sourceFareTypes, "fareType");
  }, [activeConnection, selectedFilters.cabin, filters?.fareType]);

  React.useEffect(() => {
    if (activeConnection?.refresh) {
      applyClearAllFilters();
    }
  }, [activeConnection?.refresh, activeConnectionIndex]);

  React.useEffect(() => {
    if (clearFlightResultTrigger > 0) {
      applyClearAllFilters();
    }
  }, [clearFlightResultTrigger]);

  React.useEffect(() => {
    if (!selectedFilters.fareType) {
      return;
    }

    const isSelectedFareTypeAvailable = fareTypeOptions.some(
      (option) => option.value === selectedFilters.fareType,
    );

    if (isSelectedFareTypeAvailable) {
      return;
    }

    const updatedFilters = { ...selectedFilters, fareType: "" };
    setSelectedFilters(updatedFilters);
    onFareTypeFliter?.([]);
    onFilterChange({
      ...updatedFilters,
      cabin: Array.isArray(updatedFilters.cabin)
        ? updatedFilters.cabin.join(",")
        : updatedFilters.cabin,
    });
  }, [fareTypeOptions, selectedFilters, onFareTypeFliter, onFilterChange]);

  const handleFilterChange = (filterType: string, value: string | string[]) => {
    let processedValue: any = value;
    if (filterType === "price") {
      onPriceRangeFilter?.(
        Array.isArray(processedValue)
          ? processedValue[0] || ""
          : processedValue,
      );
    } else if (filterType === "cabin") {
      processedValue = value;
      const cabinString = Array.isArray(value) ? value.join(",") : value;
      const highlightInfo = getCabinHighlightInfo(
        activeConnection,
        cabinString,
      );
      onCabinHighlight?.(highlightInfo);

      const selectedCabins = Array.isArray(value)
        ? value
        : value
          ? [value]
          : [];

      // Collapse an expanded farecard only when the selected cabin filters
      // no longer include the currently expanded cabin column.
      if (expandedColumn !== null && selectedCabins.length > 0) {
        const cabinColumns = activeConnection
          ? getCabinColumns(activeConnection)
          : [];
        const expandedCabin = cabinColumns[expandedColumn];

        if (expandedCabin && !selectedCabins.includes(expandedCabin)) {
          setExpandedRow(null);
          setExpandedColumn(null);
        }
      }
    }
    if (filterType === "stop") {
      // For single selection, just use the new value directly
      processedValue = value;

      // Get stop filtering information and notify parent
      const stopFilterInfo = getStopFilterInfo(
        activeConnection,
        processedValue,
      );
      onStopFilter?.(stopFilterInfo);

      // Handle clearing when processedValue is empty ("All Stops" selected)
      if (!processedValue || processedValue.length === 0) {
      }
    }

    if (filterType === "timeWindow") {
      const twArray = Array.isArray(processedValue) ? processedValue : processedValue ? [processedValue] : [];
      onTimeWindowFilter?.(twArray);
    }

    if (filterType === "arrivalTime") {
      const atArray = Array.isArray(processedValue) ? processedValue : processedValue ? [processedValue] : [];
      onArrivalTimeFilter?.(atArray);
    }

    if (filterType === "duration") {
      onDurationFilter?.(processedValue);
    }

    if (filterType === "fareType") {
      const fareTypeArray = Array.isArray(processedValue)
        ? processedValue
        : processedValue ? [processedValue] : [];
      onFareTypeFliter?.(fareTypeArray);
    }

    const newFilters = { ...selectedFilters, [filterType]: processedValue };
    setSelectedFilters(newFilters);
    const filtersForParent = {
      ...newFilters,
      cabin: Array.isArray(newFilters.cabin)
        ? newFilters.cabin.join(",")
        : newFilters.cabin,
    };
    onFilterChange(filtersForParent);
  };

  const handleClearAll = () => {
    applyClearAllFilters();
  };

  const handleConnectionClick = (index: number) => {
    const newActiveIndex = handleConnectionButtonClick(
      connections,
      index,
      activeConnectionIndex,
    );

    if (newActiveIndex === null) {
      return;
    }

    const clearedFilters = getEmptyFilters();
    setSelectedFilters(clearedFilters);
    onFilterChange({ ...clearedFilters, cabin: "" });
    // Clear cabin highlighting when switching connections
    onCabinHighlight?.([]);
    // Clear duration filter when switching connections
    onDurationFilter?.("");
    onConnectionChange(newActiveIndex);
  };

   // const getFlightDirectionLabel = (index: number, total: number): string => {
  //   if (total === 1) return 'Departing Flights'
  //   if (index === 0) return 'Departing Flights'
  //   if (index === 1) return 'Return Flights'
  //   return `Flight ${index + 1}`
  // }

  // Connection bounds now handled by FlightResultLists component
  
  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["flightResultFilters"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div className={styles.filterContainer}>
        <div className={styles.filtersRow}>
          <span className={styles.departingFlightsLabel}>Departing Flights</span>
          <div className={styles.filtersGroup}>
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["cabinFilter"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              label="Cabin"
              multiple={true}
              size="small"
              timeFilterVariant={true}
              onChange={(value) => handleFilterChange("cabin", value)}
              options={mapFiltersModelToUI(filters?.cabin || [], "cabin")}
              value={selectedFilters.cabin}
              disabled={isUiLocked}
            />
          </ComponentVisibilityWrapper>

          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["stopsFilter"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              label="Stops"
              size="small"
              autoWidth
              onChange={(value) => handleFilterChange("stop", value)}
              options={mapFiltersModelToUI(filters?.stop || [], "stop")}
              value={selectedFilters.stop}
              disabled={isUiLocked}
            />
          </ComponentVisibilityWrapper>

          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["priceFilter"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              label="Price"
              size="small"
              autoWidth={true}
              onChange={(value) => handleFilterChange("price", value)}
              options={priceOptions}
              value={selectedFilters.price}
              disabled={isUiLocked}
            />
          </ComponentVisibilityWrapper>

          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["timeWindowFilter"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              label="Departure Time"
              size="small"
              width="7rem"
              timeFilterVariant={true}
              multiple={true}
              onChange={(value) => handleFilterChange("timeWindow", value)}
              options={mapFiltersModelToUI(
                filters?.timeWindow?.departure || [],
                "timeWindow",
              )}
              value={selectedFilters.timeWindow}
              disabled={isUiLocked}
            />
          </ComponentVisibilityWrapper>

          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["timeWindowFilter"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              label="Arrival Time"
              size="small"
              timeFilterVariant
              multiple={true}
              width="6rem"
              onChange={(value) => handleFilterChange("arrivalTime", value)}
              options={mapFiltersModelToUI(
                filters?.timeWindow?.arrival || [],
                "timeWindow",
              )}
              value={selectedFilters.arrivalTime}
              disabled={isUiLocked}
            />
          </ComponentVisibilityWrapper>

          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["durationFilter"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              label="Duration"
              size="small"
              autoWidth={true}
              onChange={(value) => handleFilterChange("duration", value)}
              options={mapFiltersModelToUI(filters?.duration || [], "duration")}
              value={selectedFilters.duration}
              disabled={isUiLocked}
            />
          </ComponentVisibilityWrapper>

          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["fareFamilyFilter"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              label="Fare Family"
              size="small"
              autoWidth={true}
              onChange={(value) => handleFilterChange("fareType", value)}
              options={fareTypeOptions}
              value={selectedFilters.fareType}
              disabled={isUiLocked}
            />
          </ComponentVisibilityWrapper>

          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["clearAllFilterBtn"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <div className={styles.clearAllButton}>
              <Button
                variant="teritary"
                onClick={handleClearAll}
                disabled={isUiLocked}
              >
                Clear All
              </Button>
            </div>
          </ComponentVisibilityWrapper>
          </div>
        </div>
      </div>
    </ComponentVisibilityWrapper>
  );
}