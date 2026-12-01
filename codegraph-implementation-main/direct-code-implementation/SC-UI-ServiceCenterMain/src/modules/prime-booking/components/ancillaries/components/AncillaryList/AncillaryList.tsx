import { AncillaryListProps } from "../../Ancillary.types";
import { NoServicesMessage } from "../NoServicesMessage/NoServicesMessage";
import * as styles from "./AncillaryList.css";
import { useMemo } from "react";
import { useAncillaryStore } from "../../store/ancillary.store";
import { isServiceBlockedByDependency } from "../../utils/ancillaryList.utils";
import { AncillaryListItem } from "./AncillaryListItem";
import { useGlobalStore } from "@/common/store/store/globalStore";
import { getServiceLockStatus } from "../../utils/serviceLockUtils";
import { useIsManageOrderFlow } from "../../hooks/useManageOrderFlow";

export default function AncillaryList({ 
  serviceOptions, 
  dispatch, 
  selectedServices, 
  serviceType,
  serviceCategory,
  className,
  serviceConflictMap
}: AncillaryListProps) {
  const { serviceCatalogue, storedServices, inEditMode } = useAncillaryStore();
  const pendingAdditionServices = useGlobalStore((s) => s.pendingAdditionServices);
  const isManageOrderFlow = useIsManageOrderFlow();

  // Calculate which services are blocked by dependencies
  const blockedMap = useMemo(() => {
    const result = new Map<string, boolean>();
    serviceOptions.forEach((opt) => {
      result.set(
        opt.code,
        isServiceBlockedByDependency(
          serviceOptions,
          opt.code,
          serviceType,
          selectedServices,
        )
      );
    });
    return result;
  }, [serviceOptions, selectedServices, serviceType]);

  // Calculate which services are locked (stored services OR locally pending additions OR capping-locked)
  const lockedMap = useMemo(() => {
    const result = new Map<string, boolean>();
    const inventory = serviceCatalogue?.serviceInventory ?? [];

    // Summary edit flow must allow replacing existing options.
    // Locking persisted selections would keep alternatives disabled due to unit capping.
    if (inEditMode) {
      serviceOptions.forEach((opt) => {
        result.set(opt.code, false);
      });
      return result;
    }

    serviceOptions.forEach((opt) => {
      const isLocked = getServiceLockStatus({
        serviceOption: opt,
        inventory,
        storedServices,
        pendingAdditionServices,
        isManageOrder: isManageOrderFlow,
      });

      if (isLocked) {
        result.set(opt.code, true);
        return;
      }

      // Only persisted order services are locked.
      // Local selections (including newly added ones) remain editable and deselectable,
      // even when they are currently selected and the cap is reached.
      result.set(opt.code, false);
    });

    return result;
  }, [
    serviceOptions,
    selectedServices,
    serviceType,
    serviceCatalogue,
    storedServices,
    pendingAdditionServices,
    inEditMode,
  ]);

return (
    <div className={className}>
      {serviceOptions.length === 0 ? (
        <NoServicesMessage />
      ) : (
        <>
          <div className={styles.ancillaryListHeader}>
            <span>{serviceType} |</span>{" "}
            <span className={styles.bold}>{serviceCategory}</span>
          </div>
          {serviceOptions.map((serviceOption, index) => (
            <AncillaryListItem
              key={`Service${index}-${serviceOption.applicablePassengers[0]}${serviceOption.applicableSegments[0]}${serviceOption.applicableBounds}`}
              serviceOption={serviceOption}
              dispatch={dispatch}
              selectedServices={selectedServices}
              isBlockedByDependency={
                blockedMap.get(serviceOption.code) ?? false
              }
              isLocked={lockedMap.get(serviceOption.code) ?? false}
              serviceConflictMap={serviceConflictMap}
            />
          ))}
        </>
      )}
    </div>
  );
}
