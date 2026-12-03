import { useFlightSearchStore } from "../components/flight-search/stores/store";
import { getAvailablePassengerTypes } from "../components/flight-search/utils";
import type { PassengerLoyaltyData } from "../../passengers-details/models/Passengerscommon.model";

const PASSENGER_TYPE_ORDER: Record<string, number> = {
  ADT: 1,
  CHD: 2,
  INF: 3,
  C15: 4,
  INS: 5,
};

export function buildSortedPassengerLoyaltyFromSearch(): PassengerLoyaltyData[] {
  const { flightSearch, additionalPassengers, searchPanelData } = useFlightSearchStore.getState();
  const passengerTypes = getAvailablePassengerTypes(searchPanelData);

  const getCode = (guestType: string) =>
    passengerTypes.find((t: any) => t.name === guestType)?.code || "ADT";

  const buildLoyaltyPassengers = (
    count: number,
    typeCode: string,
    loyaltyProgram?: string,
    memberId?: string,
  ): Array<PassengerLoyaltyData & { typeCode: string }> => [
    { loyaltyProgram: loyaltyProgram || "", memberId: memberId || "", typeCode },
    ...Array(count - 1).fill({ loyaltyProgram: "", memberId: "", typeCode }),
  ];

  const loyaltyList: Array<PassengerLoyaltyData & { typeCode: string }> = [
    ...buildLoyaltyPassengers(
      flightSearch.count,
      getCode(flightSearch.guestType),
      flightSearch.loyaltyProgram,
      flightSearch.memberId,
    ),
    ...additionalPassengers.flatMap((p) =>
      buildLoyaltyPassengers(p.count, getCode(p.guestType), p.loyaltyProgram, p.memberId),
    ),
  ];

  return loyaltyList
    .sort((a, b) => (PASSENGER_TYPE_ORDER[a.typeCode] || 9) - (PASSENGER_TYPE_ORDER[b.typeCode] || 9))
    .map(({ loyaltyProgram, memberId }) => ({ loyaltyProgram, memberId }));
}

export function buildLoyaltyByPassengerTypeFromSearch(): Record<string, PassengerLoyaltyData> {
  const { flightSearch, additionalPassengers, searchPanelData } = useFlightSearchStore.getState();
  const passengerTypes = getAvailablePassengerTypes(searchPanelData);

  const loyaltyByType: Record<string, PassengerLoyaltyData> = {};
  const allPassengers = [
    {
      guestType: flightSearch.guestType,
      loyaltyProgram: flightSearch.loyaltyProgram,
      memberId: flightSearch.memberId,
    },
    ...additionalPassengers.map((p) => ({
      guestType: p.guestType,
      loyaltyProgram: p.loyaltyProgram,
      memberId: p.memberId,
    })),
  ];

  allPassengers.forEach((p) => {
    const typeCode = passengerTypes.find((t: any) => t.name === p.guestType)?.code;
    if (typeCode && (p.loyaltyProgram || p.memberId)) {
      loyaltyByType[typeCode] = {
        loyaltyProgram: p.loyaltyProgram || "",
        memberId: p.memberId || "",
      };
    }
  });

  return loyaltyByType;
}
