"use client";
import { InputField } from "@nevioservicecenter/design-system";
import { useMemo, useState } from "react";
import * as styles from "./AncillaryHeaders.css";
import * as T from "../../Ancillary.types";
import { useAncillaryStore } from "../../store/ancillary.store";
import { useGlobalStore } from "@/common/store/store/globalStore";
import {
  checkServiceAvailabilityForTheFlight,
  getScopedCategoriesForFilters,
  getZeroedNumbers,
} from "../../utils/ancillaryHeaders.utils";
import {
  AncillaryFilters,
  BoundSegment,
  Option,
  Passenger,
} from "../../models/service-catalogue.model";
import { PassengerDropdown } from "../common/PassengerCheckboxDropdown/PassengerDropdown";
import { BoundSegmentDropdown } from "../common/BoundSegmentCheckboxDropdown/BoundSegmentDropdown";
import { ComponentVisibilityWrapper } from "../../../visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { BookingStep } from "@/common/store/store/globalStore";


export default function AncillaryHeaders({
  filters,
  dispatch,
  serviceOptions,
  serviceLevel,
  passengerOptions,
  flightOptions,
}: T.AncillaryHeaderProps) {
  const { passengers, flightDetailsToLevelMap, serviceCatalogue } =
    useAncillaryStore();
  const servicePaxAvailability=serviceCatalogue.serviceTypePassengerAvailabilityMap;
  const selectedServices = filters.serviceType;
  const passengerData = useMemo(()=>{
    if (selectedServices=="Seats" || !selectedServices) return passengers;
    const eligiblePassengers=servicePaxAvailability[selectedServices];
    console.log(eligiblePassengers);
    return passengers.filter((pax)=>eligiblePassengers.includes(pax.id));
  },[selectedServices,servicePaxAvailability]);

  const selectedPassengers: Passenger[] = filters.passengers ?? [];

  const updateFilters = (nextFilters: Partial<AncillaryFilters>) => {
    const mergedFilters = {
      ...filters,
      ...nextFilters,
    };

    const nextCategories = getScopedCategoriesForFilters(
      serviceCatalogue.serviceTypeCategoryMap,
      {
        serviceType: mergedFilters.serviceType,
        flightDetails: mergedFilters.flightDetails,
      },
      serviceLevel,
    );

    dispatch({
      type: "UPDATE_FILTERS",
      payload: {
        ...nextFilters,
        serviceCategory: nextCategories[0] ?? "",
      },
    });
  };

  const baseSegmentOptions = useMemo(
    () =>
      flightDetailsToLevelMap[serviceLevel]?.length
        ? flightDetailsToLevelMap[serviceLevel]
        : flightOptions ?? [],
    [flightDetailsToLevelMap, flightOptions, serviceLevel],
  );

  const segmentOptions = useMemo(() => {
    const uniqueByScope = new Map<string, BoundSegment>();

    baseSegmentOptions.forEach((segment) => {
      const key = `${String(segment.flightId)}__${String(segment.boundIndex)}`;
      if (!uniqueByScope.has(key)) {
        uniqueByScope.set(key, segment);
      }
    });

    return Array.from(uniqueByScope.values());
  }, [baseSegmentOptions]);

  const activeStep = useGlobalStore((state) => state.activeStep);
  const isManageOrderFeature = activeStep === BookingStep.ManageOrder;
  const permissionFeatureUIID = isManageOrderFeature
    ? UI_KEY_Translation.features.manageOrder
    : UI_KEY_Translation.features.createOrder;
  const isOrderConfirmation = activeStep === BookingStep.OrderConfirmation && !isManageOrderFeature;
  const getAncillaryComponentUIID = (
    createOrderKey: keyof typeof UI_KEY_Translation.components,
    orderConfirmationKey: keyof typeof UI_KEY_Translation.components,
    manageOrderKey: keyof typeof UI_KEY_Translation.components,
  ) => UI_KEY_Translation.components[
    isManageOrderFeature
      ? manageOrderKey
      : isOrderConfirmation
        ? orderConfirmationKey
        : createOrderKey
  ];

  const serviceAvailabilityArray: boolean[] = segmentOptions.map((option) =>
    selectedServices != "Seats" && selectedServices != "Bundles"
      ? checkServiceAvailabilityForTheFlight(
          selectedServices ?? "Seats",
          serviceLevel,
          option,
          serviceCatalogue.serviceAvailabilityMap,
        )
      : true,
  );

  const selectedSegments =
    selectedServices == "Seats" || selectedServices != "Bundles"
      ? filters.flightDetails
      : filters.flightDetails.filter((flight) =>
          checkServiceAvailabilityForTheFlight(
            selectedServices ?? "Seats",
            serviceLevel,
            flight,
            serviceCatalogue.serviceAvailabilityMap,
          ),
        );

  let seatOption = {
    value: "Seats",
    label: "Seats",
  } as Option;
  return (
    <>
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitle}>
            Services
            <span className={styles.count}>
              {" "}
              ({getZeroedNumbers(serviceOptions.length + 1)})
            </span>
          </div>
        </div>
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={permissionFeatureUIID}
          componentUI_ID={getAncillaryComponentUIID(
            "servicesDropdownSeatsAndServices",
            "orderConfirmationServicesDropdown",
            "manageOrderServicesDropdown",
          )}
          defaultVisible={true}
          defaultEnable={true}
        >
          <InputField
            label=""
            onChange={(value) => {
              updateFilters({ serviceType: value });
            }}
            optionKey="label"
            options={[seatOption, ...serviceOptions]}
            placeholder="Select services..."
            type="dropdown"
            value={selectedServices}
            disableSort={true}
          />
        </ComponentVisibilityWrapper>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitle}>
            Passenger{" "}
            <span className={styles.count}>
              {getZeroedNumbers(selectedPassengers.length)}/
              {getZeroedNumbers(passengerData.length)}
            </span>
          </div>
          <div className={styles.selectAllContainer}>
            <label className={styles.checkboxLabel}>Select all</label>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={selectedPassengers.length == passengerData.length}
              onChange={(e) => {
                if (e.target.checked) {
                  dispatch({
                    type: "UPDATE_FILTERS",
                    payload: { passengers: passengerData },
                  });
                } else {
                  dispatch({
                    type: "UPDATE_FILTERS",
                    payload: { passengers: [passengerData[0]] },
                  });
                }
              }}
            />
          </div>
        </div>
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={permissionFeatureUIID}
          componentUI_ID={getAncillaryComponentUIID(
            "passengerDropdownSeatsAndServices",
            "orderConfirmationPassengersDropdown",
            "manageOrderPassengersDropdown",
          )}
          defaultVisible={true}
          defaultEnable={true}
        >
          <PassengerDropdown
            className=""
            label=""
            options={passengerData}
            value={selectedPassengers}
            placeholder=""
            onChange={(value) =>
              dispatch({
                type: "UPDATE_FILTERS",
                payload: {
                  passengers: value,
                },
              })
            }
          />
        </ComponentVisibilityWrapper>
      </div>

      <div className={`${styles.section} ${styles.noBorderRight}`}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitle}>
            {serviceLevel}{" "}
            <span className={styles.count}>
              {getZeroedNumbers(selectedSegments.length)}/
              {getZeroedNumbers(segmentOptions.length)}
            </span>
          </div>
          <div className={styles.selectAllContainer}>
            <label className={styles.checkboxLabel}>Select all</label>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={
                selectedSegments.length ==
                segmentOptions.filter(
                  (_, index) => serviceAvailabilityArray[index],
                ).length
              }
              onChange={(e) => {
                let validOptions = segmentOptions.filter(
                  (_, index) => serviceAvailabilityArray[index],
                );
                if (e.target.checked) {
                  updateFilters({ flightDetails: validOptions });
                } else {
                  updateFilters({ flightDetails: [validOptions[0]] });
                }
              }}
            />
          </div>
        </div>
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={permissionFeatureUIID}
          componentUI_ID={getAncillaryComponentUIID(
            "boundDropdownSeatsAndServices",
            "orderConfirmationBoundDropdown",
            "manageOrderBoundDropdown",
          )}
          defaultVisible={true}
          defaultEnable={true}
        >
          <BoundSegmentDropdown
            label=""
            value={selectedSegments}
            options={segmentOptions}
            level={serviceLevel}
            onChange={(value) => {
              updateFilters({ flightDetails: value });
            }}
            serviceAvailabilityArray={serviceAvailabilityArray}
          />
        </ComponentVisibilityWrapper>
      </div>
    </>
  );
}
