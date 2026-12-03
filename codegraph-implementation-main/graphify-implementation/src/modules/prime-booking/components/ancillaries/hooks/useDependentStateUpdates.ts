import { Dispatch, useEffect, useRef } from "react";
import { Action } from "../Ancillary.types";
import { useAncillaryStore } from "../store/ancillary.store";
import {
  checkServiceAvailabilityForTheFlight,
  getScopedCategoriesForFilters,
} from "../utils/ancillaryHeaders.utils";
import { AncillaryFilters, BundleDisplayOption } from "../models/service-catalogue.model";
type useDependentStateUpdatesProps = {
  serviceType: string;
  dispatch: Dispatch<Action>;
  enabled?: boolean;
  /**
   * When true (manage-order), skip the very first dispatch for the seeded service type so that
   * the specific flight pre-selected via initialFilters is preserved. The hook fires normally
   * once the user actively changes the service-type dropdown.
   */
  skipInitialRun?: boolean;
  bundles?: BundleDisplayOption[];
  filters?: AncillaryFilters;
  level?: string;
};
export function useDependentStateUpdates({
  serviceType,
  dispatch,
  enabled = true,
  skipInitialRun = false,
  bundles,
  filters,
  level: currentLevel
}: useDependentStateUpdatesProps) {
  const { serviceCatalogue, flightDetailsToLevelMap, inEditMode } = useAncillaryStore();

  // Tracks the service type seen on the first call that has real data (manage-order only).
  const initialServiceTypeRef = useRef<string | null>(null);
  // Flips to true once the user has manually switched away from the initial service type.
  const userHasChangedRef = useRef(false);

  const bundleAddedStates = bundles?.map(b => `${b.code}:${b.isAdded}`).join(",");

  useEffect(() => {
    if (!enabled) return;
    if (serviceType == undefined || serviceType == "") return;
    if (!serviceCatalogue?.serviceTypeLevelMap || !flightDetailsToLevelMap) return;
    let level = serviceCatalogue.serviceTypeLevelMap[serviceType];
    if (level === currentLevel) return;
    if (!level) return;
    let flightDetails = flightDetailsToLevelMap[level];
    if (!flightDetails) return;

    if (skipInitialRun && !userHasChangedRef.current) {
      if (initialServiceTypeRef.current === null) {
        // First call with real data — record and set serviceLevel so the segment dropdown
        // options populate (segmentOptions = flightDetailsToLevelMap[serviceLevel] in
        // AncillaryHeaders), but omit flightDetails to preserve the pre-selected segment
        // from initialFilters.
        initialServiceTypeRef.current = serviceType;
        dispatch({
          type: "UPDATE_SERVICE_LEVEL",
          payload: { serviceLevel: level, filters: {} },
        });
        return;
      }
      if (serviceType === initialServiceTypeRef.current) {
        // catalogue/map updated but service type unchanged — still skip
        return;
      }
      // User actively changed the dropdown — allow all future dispatches
      userHasChangedRef.current = true;
    }

    let validFlightSelections =
      serviceType == "Seats"
        ? flightDetails
        : flightDetails.filter((flight) =>
          checkServiceAvailabilityForTheFlight(
            serviceType,
            level,
            flight,
            serviceCatalogue.serviceAvailabilityMap,
          ),
        );
    const scopedCategories = getScopedCategoriesForFilters(
      serviceCatalogue.serviceTypeCategoryMap,
      {
        serviceType,
        flightDetails: validFlightSelections,
      },
      level,
    );
    dispatch({
      type: "UPDATE_SERVICE_LEVEL",
      payload: {
        serviceLevel: level,
        filters: {
          flightDetails: validFlightSelections.slice(0, 1),
          serviceCategory: scopedCategories[0] ?? "",
        },
      },
    });
  }, [serviceType, inEditMode, enabled, serviceCatalogue, flightDetailsToLevelMap, skipInitialRun]);

  useEffect(() => {
    if (serviceType != "Service Combo" || !bundles) return;

    const validBundle = bundles?.find(b => b.code === filters?.serviceBundle?.code) ?? bundles[0];

    dispatch({
      type: "UPDATE_FILTERS",
      payload: { serviceBundle: validBundle },
    })
  }, [serviceType, dispatch, filters?.serviceBundle?.code, filters?.flightDetails, filters?.passengers, bundleAddedStates]);
}
