import { SearchDetails } from "@/shared/services/searchPanel";
import {
  AdditionalPassengerData,
  FlightSearchFormData,
} from "../models/flight-search.model";
import {
  FrequentFlyerDetail,
  SearchedPassenger,
  SearchedPassengers,
} from "@/common/store/globalStore";

export const getSearchedPassengers = (
  searchPanelData: SearchDetails,
  primaryPassenger: FlightSearchFormData,
  additionalPassengers: AdditionalPassengerData[],
): SearchedPassengers => {
  function buildSearchedPassengers(
    passengerCount: number,
    passengerTypeName: string,
    passengerType: string,
    discountCode?: string,
    loyaltyProgram?: string,
    memberId?: string,
  ): SearchedPassenger[] {
    function getFrequentFlyer(): FrequentFlyerDetail | undefined {
      if (loyaltyProgram && memberId) {
        return {
          companycode: loyaltyProgram,
          cardNumber: memberId,
        };
      }
      return undefined;
    }

    return Array.from({ length: passengerCount }).map((_) => {
      return {
        name: passengerTypeName,
        type: passengerType,
        discountCode: discountCode,
        frequentFlyer: getFrequentFlyer(),
      } as SearchedPassenger;
    });
  }

  const searchedPassengers: SearchedPassengers = {};

  const resolveCode = (guestType: string) =>
    getAvailablePassengerTypes(searchPanelData).find((pt: any) => pt.name === guestType)?.code;

  // Primary passenger
  const primaryPassengerType = resolveCode(primaryPassenger.guestType);
  searchedPassengers[primaryPassengerType!] = buildSearchedPassengers(
    primaryPassenger.count,
    primaryPassenger.guestType,
    primaryPassengerType!,
    primaryPassenger.discountCode,
    primaryPassenger.loyaltyProgram,
    primaryPassenger.memberId,
  );

  // Additional passengers
  additionalPassengers.forEach((passenger) => {
    const passengerType = resolveCode(passenger.guestType);
    if (searchedPassengers[passengerType!]) {
      searchedPassengers[passengerType!].push(
        ...buildSearchedPassengers(
          passenger.count,
          passenger.guestType,
          passengerType!,
          passenger.discountCode,
          passenger.loyaltyProgram,
          passenger.memberId,
        ),
      );
    } else {
      searchedPassengers[passengerType!] = buildSearchedPassengers(
        passenger.count,
        passenger.guestType,
        passengerType!,
        passenger.discountCode,
        passenger.loyaltyProgram,
        passenger.memberId,
      );
    }
  });

  return searchedPassengers;
};

export const getAvailableFareTypes = (searchPanelData: any) => {
  if (!searchPanelData?.faretype) return [];
  return searchPanelData.faretype.map((fareType: any) => ({
    code: fareType.cffcode,
    name: fareType.farename,
    cffcode: fareType.cffcode,
  }));
};

const PASSENGER_TYPE_ORDER: Record<string, number> = { ADT: 0, CHD: 1, C15: 2, INF: 3, INS: 4 };
const PASSENGER_TYPE_NAME_MAP: Record<string, string> = { C15: 'Child 12-15 (C15)' };

export const getAvailablePassengerTypes = (searchPanelData: any) => {
  if (!searchPanelData?.passengertypes) return [];
  return searchPanelData.passengertypes
    .map((passengerType: any) => ({
      code: passengerType.code,
      // name: PASSENGER_TYPE_NAME_MAP[passengerType.code] ?? passengerType.name,
      name: passengerType.name,
      count: passengerType.count,
    }))
    .sort((a: any, b: any) => {
      const orderA = PASSENGER_TYPE_ORDER[a.code] ?? 99;
      const orderB = PASSENGER_TYPE_ORDER[b.code] ?? 99;
      return orderA - orderB;
    });
};

export const getAvailableDiscountCodes = (
  searchPanelData: any,
  passengerType: string,
) => {
  if (!searchPanelData?.ptcdiscountcodes) return [];
  const passengerCode = getAvailablePassengerTypes(searchPanelData).find(
    (p: any) => p.name === passengerType,
  )?.code;
  const res = searchPanelData.ptcdiscountcodes
    .filter((discount: any) =>
      discount.passengertypes.some((pt: any) => pt.code === passengerCode),
    )
    .map((discount: any) => ({
      code: discount.discountcode,
      name: discount.name,
    }));
  return res;
};

export const getAvailableLoyaltyPrograms = (searchPanelData: any) => {
  if (!searchPanelData?.frequentflyerprograms) return [];
  return searchPanelData.frequentflyerprograms
    .map((program: any) => ({
      code: program.companycode,
      name: program.name,
    }))
    .sort((a: any, b: any) => {
      if (a.code?.trim() === 'AY' || a.name?.toLowerCase().startsWith('finnair')) return -1;
      if (b.code?.trim() === 'AY' || b.name?.toLowerCase().startsWith('finnair')) return 1;
      return a.name.localeCompare(b.name);
    });
};
export const getAvailablePromocodes = (searchPanelData: any) => {
  if (!searchPanelData?.promoCode) return [];
  return searchPanelData.promoCode.map((promo: any) => ({
    code: promo.code,
  }));
};

/**
 * Get available passenger types filtered by 9 non-infant passenger limit
 * Returns only infant types if 9 non-infant passengers are already selected
 */
export const getFilteredPassengerTypes = (
  searchPanelData: any,
  flightSearch: FlightSearchFormData,
  additionalPassengers: AdditionalPassengerData[],
  currentPassengerIndex?: number,
) => {
  const allPassengerTypes = getAvailablePassengerTypes(searchPanelData);
  if (!allPassengerTypes.length) return [];

  const infantCodes = new Set(
    allPassengerTypes
      .filter((p: any) => ['INF', 'INS'].includes(p.code))
      .map((p: any) => p.name),
  );

  // Calculate current non-infant passenger count
  let totalNonInfants = 0;

  if (flightSearch?.guestType && !infantCodes.has(flightSearch.guestType)) {
    totalNonInfants += flightSearch.count || 0;
  }

  if (additionalPassengers?.length) {
    additionalPassengers.forEach((passenger, index) => {
      if (index === currentPassengerIndex) return;
      if (passenger.guestType && !infantCodes.has(passenger.guestType)) {
        totalNonInfants += passenger.count || 0;
      }
    });
  }

  if (totalNonInfants >= 9) {
    return allPassengerTypes.filter((p: any) => infantCodes.has(p.name));
  }

  return allPassengerTypes;
};
