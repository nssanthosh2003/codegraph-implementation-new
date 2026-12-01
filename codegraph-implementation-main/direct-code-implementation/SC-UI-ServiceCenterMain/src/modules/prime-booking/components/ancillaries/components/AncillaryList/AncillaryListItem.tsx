import { Icon, InputField } from "@nevioservicecenter/design-system";
import { themeVars } from "@nevioservicecenter/design-system/theme";
import { AncillaryListItemProps } from "../../Ancillary.types";
import * as styles from "./AncillaryList.css";
import { useMemo, useState } from "react";
import { useAncillaryStore } from "../../store/ancillary.store";
import { degroupDisplayServices } from "../../utils/ancillary.utils";
import { calculateUnitCapping } from "../../utils/ancillaryCapping.utils";
import { Service } from "../../models/service-catalogue.model";
import { resolveCascadeServicesToRemove } from "../../utils/ancillaryList.utils";
import { Counter } from "../common/Counter/Counter";
import PriceDisplay from "../common/PriceDisplay/PriceDisplay";
import MultiSelectionTable from "../MultiSelectionTable/MultiSelectionTable";

// Helper function to get the correct unit text for service types
const getUnitText = (serviceType: string | undefined): string => {
  if (!serviceType) return "";
  const lowerType = serviceType.toLowerCase();
  if (lowerType === "baggage") return "per bag";
  return `per ${lowerType}`;
};

export function AncillaryListItem({
  serviceOption,
  dispatch,
  selectedServices,
  isBlockedByDependency,
  isLocked = false,
  serviceConflictMap
}: AncillaryListItemProps) {
  const { serviceCatalogue } = useAncillaryStore();
  const baseService =
    serviceCatalogue.serviceInventory[serviceOption.serviceInventoryIndex[0]];
  const { type, code } = baseService;
  const level = serviceCatalogue.serviceTypeLevelMap[type];
  const [showTable,setShowTable]=useState<boolean>(true);

  const toggleTable=()=>setShowTable((prevState)=>!prevState);
  
  const currentQuantity = serviceOption.quantity;
  const groupSize = Math.max(1, serviceOption.applicablePassengers.length);

  const serviceCodeKey = serviceOption.code ?? baseService.code ?? baseService.id;
  const quota = serviceOption.quota ?? baseService.quota;
  const isQuotaUnlimited = quota == null || quota === 9;

  const quotaPoolSelections = selectedServices.filter((selected) => {
    const selectedCodeKey = selected.code ?? selected.id;
    if (selectedCodeKey !== serviceCodeKey) {
      return false;
    }

    return (
      selected.flightId === baseService.flightId &&
      selected.boundIndex === baseService.boundIndex
    );
  });

 const totalSelectedByQuotaPool = quotaPoolSelections
        .filter(s=>!serviceOption.applicablePassengers.includes(s.passengerId))
        .reduce((acc, selected) => acc + selected.quantity,0);

  const remainingQuotaForCurrentSelection = isQuotaUnlimited
    ? Number.POSITIVE_INFINITY
    : (quota ?? 0) -
          ((currentQuantity * groupSize) + totalSelectedByQuotaPool);


  const { isDisabled: isDisabledByUnit, upperLimit: unitUpperLimit } = useMemo(() => {
    if (isBlockedByDependency) {
      return { isDisabled: true, upperLimit: 0, remainingUnits: 0 };
    }
    return calculateUnitCapping(
      serviceOption,
      selectedServices,
      serviceCatalogue.serviceInventory,
      type,
      level,
    );
  }, [
    isBlockedByDependency,
    serviceOption,
    selectedServices,
    serviceCatalogue.serviceInventory,
    type,
    level,
  ]);
  const isAtQuotaMaxLimit = remainingQuotaForCurrentSelection < 0 ;
  const isDisabled =
    (!serviceOption.isSelected && (isDisabledByUnit || isAtQuotaMaxLimit)) ||
    serviceOption.serviceCapping < 1;
  const upperLimit = Math.max(
    0,
    Math.min(unitUpperLimit, Math.floor(remainingQuotaForCurrentSelection / groupSize)),
  );
  
  const degroupedServices: Service[] = degroupDisplayServices(
    [serviceOption],
    serviceCatalogue.serviceInventory,
    selectedServices,
  );
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Prevent deselection if service is locked
    if (!e.target.checked && isLocked) {
      e.preventDefault();
      return;
    }
    
    const alreadySelectedServices = selectedServices.reduce<Record<string, number>>(
      (acc, service) => {
        acc[service.id] = service.quantity;
        return acc;
      },
      {},
    );
    const servicesTobeDispatched= degroupedServices.filter(service=>{
      if(!alreadySelectedServices[service.id]){
        return true;
      }
      return alreadySelectedServices[service.id]!==service.quantity
    });
    if (e.target.checked) {
      if (!isDisabled) {
        dispatch({ type: "ADD_SERVICES", payload: servicesTobeDispatched });
      }
    } else {
      const cascadeServices =
        type === "Baggage"
          ? resolveCascadeServicesToRemove(
              serviceOption,
              type,
              code,
              selectedServices,
            )
          : [];
      dispatch({
        type: "REMOVE_SERVICES",
        payload: [...degroupedServices, ...cascadeServices],
      });
    }
  };

  const showPlusMinusButtons = serviceOption.serviceCapping > 1;
  const serviceName = serviceOption.name
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className={styles.ancillaryListItemWrapper}>
      <div className={styles.ancillaryListItemContainer}>
        {showPlusMinusButtons ? (
          <>
            <div>
              <label className={isDisabled || isLocked ? styles.disabledLabel : ""}>
              {serviceName}
            </label>
            </div>
            <div className={styles.quantityControl}>
              <Counter
                size="sm"
                lowerLimit={isLocked ? serviceOption.quantity : 0}
                upperLimit={isLocked ? serviceOption.quantity : upperLimit}
                value={serviceOption.quantity}
                onChange={(value) => {
                  // Prevent any quantity change if service is locked
                  if (isLocked) {
                    return;
                  }

                  const updated = { ...serviceOption, quantity: value };
                  if (value === 0) {
                    dispatch({
                      type: "REMOVE_SERVICES",
                      payload: degroupDisplayServices(
                        [updated],
                        serviceCatalogue.serviceInventory,
                        selectedServices,
                      ),
                    });
                  } else {
                    dispatch({
                      type: "ADD_SERVICES",
                      payload: degroupDisplayServices(
                        [updated],
                        serviceCatalogue.serviceInventory,
                        selectedServices,
                      ),
                    });
                  }
                }}
              />
              <div>{type}(s)</div>
            </div>
          </>
        ) : (
          <>
            <div className={styles.inputField}>
              <div className={styles.checkboxContainer}>
                <input
                  type="checkbox"
                  checked={serviceOption.isSelected}
                  onChange={handleCheckboxChange}
                  disabled={isDisabled || isLocked}
                  title={
                    isLocked
                      ? "This service is locked and cannot be deselected. Maximum quantity already reached."
                      : undefined
                  }
                />
              </div>
              <div>
                <div>
                  <label className={isDisabled || isLocked ? styles.disabledLabel : ""}>
                    {serviceName}
                  </label>
                </div>
                {type === "Meal" && (
                  <div>
                    <button
                      className={styles.ingredientsToggle}
                      disabled={true}
                    >
                      See Ingredients
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div>&nbsp;</div>
          </>
        )}
        <div
          className={`${styles.priceContainer} ${isDisabled ? styles.disabledLabel : ""}`}
        >
          <span className={styles.price}>
            <span>From </span>
            <PriceDisplay {...serviceOption.price} />
          </span>
          <div className={styles.priceSubTitle}>
            per {type.toLowerCase() === "baggage" ? "bag" : type.toLowerCase()}
          </div>
        </div>
      </div>
      {serviceOption.isSelected && 
        <div 
          onClick={()=>toggleTable()} 
          className={styles.toggleTable}>
            {showTable ?
              <><Icon variant="keyboardarrowup" width={20} height={20} color={themeVars.color.body}/>Hide</>
              : <><Icon variant="keyboardarrowdown" width={20} height={20} color={themeVars.color.body}/>Show</>
            } details
        </div>
      }
      {serviceOption.hasConflict ? (
        <div className={styles.conflictMessage}>
          <span style={{ color: "#DF3127" }}>*</span> Service selections or
          quantities differs across the selected passengers/bounds. Updating
          this service will apply the same value to all selected items.
        </div>
      ) : (
        <></>
      )}
      {
        serviceOption.isSelected && showTable &&
        <MultiSelectionTable serviceOption={serviceOption} serviceConflictMap={serviceConflictMap}/>
      }
    </div>
  );
}
