import { AdditionalPassengerData, FlightSearchFormData } from "../models/flight-search.model";
import { getAvailablePassengerTypes, getAvailableDiscountCodes, getAvailablePromocodes, getAvailableLoyaltyPrograms } from "./flight-search-data-utils";
import { useI18n } from "@/common/contexts/i18n-context";

const ADULT_CODE = "ADT";
const INF_CODE = "INF"; // lap infant - excluded from 9-pax cap, capped by adult count

const resolveCode = (guestType: string, passengerTypes: any[]): string =>
  passengerTypes.find((p: any) => p.name === guestType)?.code ?? "";

const isLapInfant = (code: string) => code === INF_CODE;

export const validatePassenger = (
  guestType: string,
  searchPanelData: any,
  flightSearch: FlightSearchFormData,
  additionalPassengers: AdditionalPassengerData[],
) => {
  const { getHomeLabel } = useI18n();
  if (!searchPanelData?.passengertypes) return [];

  const passengerTypes = getAvailablePassengerTypes(searchPanelData);
  const adultType = passengerTypes.find((p: any) => p.code === ADULT_CODE);
  if (!adultType) return [];

  const totalAdults =
    (resolveCode(flightSearch.guestType, passengerTypes) === ADULT_CODE ? flightSearch.count : 0) +
    additionalPassengers
      .filter((p) => resolveCode(p.guestType, passengerTypes) === ADULT_CODE)
      .reduce((sum, p) => sum + p.count, 0);

  return [
    {
      condition: resolveCode(guestType, passengerTypes) !== ADULT_CODE && totalAdults === 0,
      message: getHomeLabel("adult_required_error", "At least one adult is required"),
    },
  ];
};

export const validatePassengerCount = (
  count: number,
  guestType: string,
  searchPanelData: any,
  flightSearch: FlightSearchFormData,
  additionalPassengers: AdditionalPassengerData[],
) => {
  const { getHomeLabel } = useI18n();
  if (!searchPanelData?.passengertypes) return [];

  const passengerTypes = getAvailablePassengerTypes(searchPanelData);
  const adultType = passengerTypes.find((p: any) => p.code === ADULT_CODE);
  const infantType = passengerTypes.find((p: any) => p.code === "INS");

  if (!adultType || !infantType) return [];

  const guestCode = resolveCode(guestType, passengerTypes);

  const totalAdults =
    (resolveCode(flightSearch.guestType, passengerTypes) === ADULT_CODE ? flightSearch.count : 0) +
    additionalPassengers
      .filter((p) => resolveCode(p.guestType, passengerTypes) === ADULT_CODE)
      .reduce((sum, p) => sum + p.count, 0);
  const totalCapped =
    flightSearch.count +
    additionalPassengers
      .filter((p) => !isLapInfant(resolveCode(p.guestType, passengerTypes)))
      .reduce((sum, p) => sum + p.count, 0);
  const totalLapInfants =
    (isLapInfant(resolveCode(flightSearch.guestType, passengerTypes)) ? flightSearch.count : 0) +
    additionalPassengers
      .filter((p) => isLapInfant(resolveCode(p.guestType, passengerTypes)))
      .reduce((sum, p) => sum + p.count, 0);

  return [
    {
      condition: !isLapInfant(guestCode) && totalCapped > 9,
      message: getHomeLabel("maximum_passenger_error", "A maximum of 9 passengers are allowed"),
    },
    {
      condition: guestCode === INF_CODE && totalLapInfants > totalAdults,
      message: `Each ${adultType.name?.toLowerCase()} can take only one ${infantType.name?.toLowerCase()}`,
    },
  ];
};

export const getPassengerCount = (
  searchPanelData: any,
  type: string,
  flightSearchCount: number,
  flightSearchGuestType: string,
  additionalPassengers: AdditionalPassengerData[],
  currentPassengerIndex?: number,
  isMainPassenger?: boolean,
) => {
  if (!searchPanelData?.passengertypes) return 0;

  const passengerTypes = getAvailablePassengerTypes(searchPanelData);
  const typeCode = resolveCode(type, passengerTypes);
  const mainCode = resolveCode(flightSearchGuestType, passengerTypes);

  let totalCapped =
    flightSearchCount +
    additionalPassengers
      .filter((p) => !isLapInfant(resolveCode(p.guestType, passengerTypes)))
      .reduce((sum, p) => sum + p.count, 0);

  if (isMainPassenger && !isLapInfant(mainCode)) {
    totalCapped -= flightSearchCount;
  }

  if (typeof currentPassengerIndex === "number") {
    const currentPassenger = additionalPassengers[currentPassengerIndex];
    if (currentPassenger && !isLapInfant(resolveCode(currentPassenger.guestType, passengerTypes))) {
      totalCapped -= currentPassenger.count;
    }
  }

  if (isLapInfant(typeCode)) {
    let totalAdults =
      (mainCode === ADULT_CODE ? flightSearchCount : 0) +
      additionalPassengers
        .filter((p) => resolveCode(p.guestType, passengerTypes) === ADULT_CODE)
        .reduce((sum, p) => sum + p.count, 0);

    if (isMainPassenger && mainCode === ADULT_CODE) {
      totalAdults -= flightSearchCount;
    }

    if (typeof currentPassengerIndex === "number") {
      const currentPassenger = additionalPassengers[currentPassengerIndex];
      if (currentPassenger && resolveCode(currentPassenger.guestType, passengerTypes) === ADULT_CODE) {
        totalAdults -= currentPassenger.count;
      }
    }

    return totalAdults;
  }

  const remainingCapacity = 9 - totalCapped;
  const apiEntry = passengerTypes.find((pt: any) => pt.name === type);
  const maxFromAPI = apiEntry?.count ?? 9;

  return Math.min(maxFromAPI, remainingCapacity);
};

export const isFormValid = (
  flightSearch: FlightSearchFormData,
  additionalPassengers: AdditionalPassengerData[],
  searchPanelData: any,
  isFlightSearchFormValid: (formData: any, countries: any) => boolean,
  requiredPassengerFields?: {
    loyaltyProgram: boolean
    memberId: boolean
  },
) => {
  const hasRequiredFields =
    flightSearch.from &&
    flightSearch.to &&
    flightSearch.departureDate &&
    flightSearch.classTypes?.length > 0 &&
    flightSearch.classTypes?.length <= 3;

  const passengerTypes = getAvailablePassengerTypes(searchPanelData);

  const totalAdults =
    (resolveCode(flightSearch.guestType, passengerTypes) === ADULT_CODE ? flightSearch.count : 0) +
    additionalPassengers
      .filter((p) => resolveCode(p.guestType, passengerTypes) === ADULT_CODE)
      .reduce((sum, p) => sum + p.count, 0);
  const totalCapped =
    flightSearch.count +
    additionalPassengers
      .filter((p) => !isLapInfant(resolveCode(p.guestType, passengerTypes)))
      .reduce((sum, p) => sum + p.count, 0);
  const totalLapInfants =
    (isLapInfant(resolveCode(flightSearch.guestType, passengerTypes)) ? flightSearch.count : 0) +
    additionalPassengers
      .filter((p) => isLapInfant(resolveCode(p.guestType, passengerTypes)))
      .reduce((sum, p) => sum + p.count, 0);

  const passengerCountValid =
    totalAdults > 0 &&
    totalCapped <= 9 &&
    totalLapInfants <= totalAdults;

  const mainLoyaltyRequired = requiredPassengerFields
    ? (requiredPassengerFields.loyaltyProgram && !flightSearch.loyaltyProgram) ||
      (requiredPassengerFields.memberId && !flightSearch.memberId)
    : (flightSearch.loyaltyProgram && !flightSearch.memberId) ||
      (flightSearch.memberId && !flightSearch.loyaltyProgram);

  const additionalLoyaltyRequired = requiredPassengerFields
    ? additionalPassengers.some(
        (passenger) =>
          (requiredPassengerFields.loyaltyProgram && !passenger.loyaltyProgram) ||
          (requiredPassengerFields.memberId && !passenger.memberId),
      )
    : additionalPassengers.some(
        (passenger) =>
          (passenger.loyaltyProgram && !passenger.memberId) ||
          (passenger.memberId && !passenger.loyaltyProgram),
      );

  const mainLoyaltyProgramInvalid =
    !!flightSearch.loyaltyProgram &&
    !getAvailableLoyaltyPrograms(searchPanelData)
      .map((loy: any) => loy.code)
      .includes(flightSearch.loyaltyProgram);

  const additionalLoyaltyProgramInvalid = additionalPassengers.some(
    (passenger) =>
      !!passenger.loyaltyProgram &&
      !getAvailableLoyaltyPrograms(searchPanelData)
        .map((loy: any) => loy.code)
        .includes(passenger.loyaltyProgram),
  );

  const mainDiscountCodeInvalid =
    !!flightSearch.discountCode &&
    !getAvailableDiscountCodes(searchPanelData, flightSearch.guestType)
      .map((dis: any) => dis.code)
      .includes(flightSearch.discountCode);

  const additionalDiscountCodeInvalid = additionalPassengers.some(
    (passenger) =>
      !!passenger.discountCode &&
      !getAvailableDiscountCodes(searchPanelData, passenger.guestType)
        .map((dis: any) => dis.code)
        .includes(passenger.discountCode),
  );

  if (
    mainLoyaltyRequired ||
    additionalLoyaltyRequired ||
    mainLoyaltyProgramInvalid ||
    additionalLoyaltyProgramInvalid ||
    mainDiscountCodeInvalid ||
    additionalDiscountCodeInvalid ||
    !passengerCountValid
  ) {
    return false;
  }

  if (flightSearch.isRoundTrip) {
    if (!hasRequiredFields || !flightSearch.returnDate) return false;
  } else {
    if (!hasRequiredFields) return false;
  }

  if (searchPanelData?.countries) {
    const formData = {
      from: flightSearch.from,
      to: flightSearch.to,
      departureDate: flightSearch.departureDate,
      returnDate: flightSearch.returnDate,
      isRoundTrip: flightSearch.isRoundTrip,
      classTypes: flightSearch.classTypes,
    };

    return isFlightSearchFormValid(formData, searchPanelData.countries);
  }

  return true;
};
