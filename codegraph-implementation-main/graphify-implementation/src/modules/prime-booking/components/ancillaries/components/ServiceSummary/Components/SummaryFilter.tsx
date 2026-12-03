import { useState, useEffect, useMemo, useRef } from "react";
import * as styles from "./SummaryFilter.css";
import type { DisplayRow } from "../utils/summaryUtils";
import { FilterDropdown, Button} from "@nevioservicecenter/design-system";
import { BookingStep, useGlobalStore as useBookingGlobalStore } from "@/common/store/store/globalStore";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper";
import { useGlobalStore as useLegacyGlobalStore } from "@/common/store/globalStore";
interface SummaryFilterProps {
  rows: DisplayRow[];
  showActions?: boolean;
  onFilteredRowsChange: (rows: DisplayRow[]) => void;
  /** When set, pre-populates the type filter (e.g. from a cart tile click) */
  externalTypeFilter?: string | null;
}

function normalizeTypeFilter(value: string): string {
  return value.toLowerCase() === "seats" ? "Seat" : value;
}

function isSeatTypeFilter(value?: string | null): boolean {
  return value?.toLowerCase() === "seat" || value?.toLowerCase() === "seats";
}

export default function SummaryFilter({
  rows,
  showActions,
  onFilteredRowsChange,
  externalTypeFilter,
}: SummaryFilterProps) {
  const [name, setName] = useState("");
  const [service, setService] = useState<string[]>([]);
  const [type, setType] = useState("");
  const [boundSegment, setBoundSegment] = useState("");
  const [flight, setFlight] = useState("");
  const skipExternalTypeSyncRef = useRef(false);

  // When the external filter changes (e.g. cart tile clicked), sync the type filter
  useEffect(() => {
    if (skipExternalTypeSyncRef.current) {
      skipExternalTypeSyncRef.current = false;
      return;
    }

    if (externalTypeFilter) {
      if (isSeatTypeFilter(externalTypeFilter)) {
        const seatType = rows.find((r) => r.rowType === "seat")?.type ?? "";
        setType(seatType);
      } else {
        setType(normalizeTypeFilter(externalTypeFilter));
      }
    } else {
      setType("");
    }
    setService([]);
  }, [externalTypeFilter, rows]);

  const nameOptions = useMemo(
    () => [...new Set(rows.map((r) => r.passengerName).filter(Boolean))].sort(),
    [rows],
  );
  const serviceOptions = useMemo(() => {
    const filteredRows = type ? rows.filter((r) => r.type === type) : rows;
    return [...new Set(filteredRows.map((r) => r.serviceName.trim()).filter(Boolean))].sort();
  }, [rows, type]);
  const typeOptions = useMemo(
    () => [...new Set(rows.map((r) => r.type).filter(Boolean))].sort(),
    [rows],
  );
  const boundSegmentOptions = useMemo(
    () => [...new Set(rows.map((r) => r.boundSegment).filter(Boolean))].sort(),
    [rows],
  );
  const flightOptions = useMemo(
    () => [...new Set(rows.map((r) => r.flight).filter(Boolean))].sort(),
    [rows],
  );

  const filteredRows = useMemo(
    () =>
      rows.filter((row) => {
        if (name && row.passengerName !== name) return false;
        if (service.length > 0 && !service.includes(row.serviceName.trim())) return false;
        if (type && row.type !== type) return false;
        if (boundSegment && row.boundSegment !== boundSegment) return false;
        if (flight && row.flight !== flight) return false;
        return true;
      }),
    [rows, name, service, type, externalTypeFilter, boundSegment, flight],
  );
  const activeStep = useBookingGlobalStore((state) => state.activeStep);
  const isManageOrderFeature = activeStep === BookingStep.ManageOrder;
  const permissionFeatureUIID = isManageOrderFeature
    ? UI_KEY_Translation.features.manageOrder
    : UI_KEY_Translation.features.createOrder;
  const isOrderConfirmation = activeStep === BookingStep.OrderConfirmation && !isManageOrderFeature;
  const getServiceSummaryComponentUIID = (
    createOrderKey: keyof typeof UI_KEY_Translation.components,
    manageOrderKey: keyof typeof UI_KEY_Translation.components,
    orderConfirmationKey: keyof typeof UI_KEY_Translation.components,
  ) => UI_KEY_Translation.components[
    isManageOrderFeature
      ? manageOrderKey
      : isOrderConfirmation
        ? orderConfirmationKey
        : createOrderKey
  ];
  const hasActiveFilters = Boolean(name || service.length || type || boundSegment || flight);
  useEffect(() => {
    onFilteredRowsChange(filteredRows);
  }, [filteredRows]);

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={permissionFeatureUIID}
      componentUI_ID={
        getServiceSummaryComponentUIID("serviceSummarySeatsAndServices", "manageOrderServiceSummarySeatsAndServices", "orderConfirmationServiceSummary")
      }
      defaultVisible={true}
      defaultEnable={true}
    >
      <tr className={styles.filterRow}>
        {/* Name */}
        <th className={styles.SummaryTypeSelect}>
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={permissionFeatureUIID}
            componentUI_ID={
              getServiceSummaryComponentUIID("nameDropdownServiceSummary", "manageOrderNameDropdownServiceSummary", "orderConfirmationNameDropdownServiceSummary")
            }
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              value={name}
              label="Name"
              placeholder=""
              options={[
                { value: "", label: "All Passenger" },
                ...nameOptions.map((v) => ({ value: v, label: v })),
              ]}
              onChange={(val) => setName(val as string)}
            />
          </ComponentVisibilityWrapper>
        </th>

        {/* Service — multi-select */}
        <th className={styles.SummaryTypeSelect}>
          <ComponentVisibilityWrapper
            type="component"
              featureUI_ID={permissionFeatureUIID}
            componentUI_ID={
              getServiceSummaryComponentUIID("servicesDropdownServiceSummary", "manageOrderServicesDropdownServiceSummary", "orderConfirmationServicesDropdownServiceSummary")
            }
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              value={service}
              label="Service"
              placeholder=""
              truncateLabel
              timeFilterVariant={true}
              multiple={true}
              options={[
                { value: "", label: "All Service" },
                ...serviceOptions.map((v) => ({ value: v, label: v })),
              ]}
              onChange={(val) => setService(val as string[])}
            />
          </ComponentVisibilityWrapper>
        </th>

        {/* Type */}
        <th className={styles.SummaryTypeSelect}>
          <ComponentVisibilityWrapper
            type="component"
              featureUI_ID={permissionFeatureUIID}
            componentUI_ID={
              getServiceSummaryComponentUIID("codeDropdownServiceSummary", "manageOrderCodeDropdownServiceSummary", "orderConfirmationCodeDropdownServiceSummary")
            }
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              value={type}
              label="Type"
              placeholder=""
              options={[
                { value: "", label: "All Type" },
                ...typeOptions.map((v) => ({ value: v, label: v })),
              ]}
              onChange={(val) => {
                setType(val as string);
                setService([]);
                if (externalTypeFilter) {
                  skipExternalTypeSyncRef.current = true;
                }
                useLegacyGlobalStore.getState().setCartSummaryFilterType(null);
              }}
            />
          </ComponentVisibilityWrapper>
        </th>

        {/* Bound/Segment */}
        <th className={styles.SummaryTypeSelect}>
          <ComponentVisibilityWrapper
            type="component"
              featureUI_ID={permissionFeatureUIID}
            componentUI_ID={
              getServiceSummaryComponentUIID("boundSegmentDropdownServiceSummary", "manageOrderBoundSegmentDropdownServiceSummary", "orderConfirmationBoundSegmentDropdownServiceSummary")
            }
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              value={boundSegment}
              label="Bound/Segment"
              placeholder=""
              options={[
                { value: "", label: "All Bound/Segment" },
                ...boundSegmentOptions.map((v) => ({ value: v, label: v })),
              ]}
              onChange={(val) => setBoundSegment(val as string)}
            />
          </ComponentVisibilityWrapper>
        </th>

        {/* Flight */}
        <th className={styles.SummaryTypeSelect}>
          <ComponentVisibilityWrapper
            type="component"
              featureUI_ID={permissionFeatureUIID}
            componentUI_ID={
              getServiceSummaryComponentUIID("flightDropdownServiceSummary", "manageOrderFlightDropdownServiceSummary", "orderConfirmationFlightDropdownServiceSummary")
            }
            defaultVisible={true}
            defaultEnable={true}
          >
            <FilterDropdown
              value={flight}
              label="Flight"
              placeholder=""
              options={[
                { value: "", label: "All Flight" },
                ...flightOptions.map((v) => ({ value: v, label: v })),
              ]}
              onChange={(val) => setFlight(val as string)}
            />
          </ComponentVisibilityWrapper>
        </th>

        {/* Price — no filter */}
        <th className={styles.filterTh} />

        {/* Clear filters */}
        <th className={styles.clearFilterTh}>
          <Button
            variant="teritary"
            disabled={!hasActiveFilters}
            onClick={() => {
              setName("");
              setService([]);
              setType("");
              setBoundSegment("");
              setFlight("");
              useLegacyGlobalStore.getState().setCartSummaryFilterType(null);
            }}
            testId="clear-filters-btn"
          >
            Clear Filters
          </Button>
        </th>


        {/* Action — no filter */}
        {showActions && <th className={styles.filterTh} />}
      </tr>
    </ComponentVisibilityWrapper>
  );
}


