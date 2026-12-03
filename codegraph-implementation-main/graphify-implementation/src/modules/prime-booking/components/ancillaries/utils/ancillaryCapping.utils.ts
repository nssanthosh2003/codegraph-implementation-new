import {
  ServiceDisplayOption,
  Service,
} from "../models/service-catalogue.model";
import { degroupDisplayServices } from "./ancillary.utils";

type UnitCappingResult = {
  remainingUnits: number;
  isDisabled: boolean;
  upperLimit: number;
};
export function calculateUnitCapping(
  serviceOption: ServiceDisplayOption,
  selectedServices: Service[],
  serviceInventory: Service[],
  type: string,
  level: string,
): UnitCappingResult {
  const baseServices = serviceOption.serviceInventoryIndex.map(
    (i) => serviceInventory[i],
  );

  const selectedMap = new Map<string, number>();

  for (const s of selectedServices) {
    if (s.type !== type) continue;

    let key = "";

    if (level === "Segment") {
      key = `${s.type}_${s.boundIndex}_${s.passengerId}_${s.flightId}`;
    } else {
      key = `${s.type}_${s.boundIndex}_${s.passengerId}`;
    }

    selectedMap.set(key, (selectedMap.get(key) || 0) + s.quantity);
  }

  const remainingByScope: number[] = [];

  for (const s of baseServices) {
    let key = "";

    if (level === "Segment") {
      key = `${s.type}_${s.boundIndex}_${s.passengerId}_${s.flightId}`;
    } else {
      key = `${s.type}_${s.boundIndex}_${s.passengerId}`;
    }

    const total = selectedMap.get(key) || 0;
    const remaining = Math.max(0, serviceOption.unitCapping - total);

    remainingByScope.push(remaining);
  }

  const maxRemaining = Math.max(...remainingByScope, 0);

  let isAtUnitMaxLimit;

  const projectedRemainingByScope = remainingByScope.map(r => r - 1);
  if (serviceOption.hasConflict) {
    isAtUnitMaxLimit = !projectedRemainingByScope.some(r => r >= 0);
  } else {
    isAtUnitMaxLimit = projectedRemainingByScope.some(r => r < 0);
  }



  const upperLimit = Math.min(
    serviceOption.serviceCapping,
    serviceOption.quantity + maxRemaining,
  );

  return {
    remainingUnits: maxRemaining,
    isDisabled: !serviceOption.isSelected && isAtUnitMaxLimit,
    upperLimit,
  };
}
