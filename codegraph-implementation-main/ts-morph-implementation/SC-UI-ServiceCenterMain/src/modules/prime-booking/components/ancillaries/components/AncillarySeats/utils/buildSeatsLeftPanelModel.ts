import { formatCurrency } from "@/common/lib/currency-formatting";
import { SeatsLeftPanelModel, SeatBundlePassenger, SeatBundle } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/SeatLeftPanel.types";
import { Passenger, ServiceRegistrySource } from "../../../models/service-catalogue.model";
import { PassengerData } from "@/common/models/passenger.models";
import { checkServiceInRegistry } from "../../../utils/serviceRegistry.utils";

type SelectedSeatByPassenger = Record<
  string,
  {
    seatNumber: string;
    passengerId: string;
    bundleId?: string;
  }
>;

interface SeatPrice {
  total?: number;
  currencyCode?: string;
}

interface SeatTraveler {
  id?: string;
  packServiceIds?: Array<string | null>;
  prices?: SeatPrice[];
}

interface SeatItem {
  seatNumber?: string;
  travelers?: SeatTraveler[];
}

interface BundlePrice {
  total?: number;
  currencyCode?: string;
  discount?: {
    originalTotal: number;
  }
}

interface BundleService {
  id?: string;
  descriptions?: Array<{ type?: string; content?: string }>;
  packDetails?: any;
  prices?: {
    totalPrices?: BundlePrice[];
  };
}

interface SeatMapDeck {
  seats?: Array<SeatItem | null> | null;
}

interface SeatMapDataModel {
  seatmaps?: Array<{ decks?: Array<SeatMapDeck | null> | null } | null> | null;
  services?: Record<string, BundleService> | null;
}

function normalizeMinorUnitAmount(amount?: number): number {
  if (!amount) {
    return 0;
  }

  return amount >= 1000 ? amount / 100 : amount;
}

function toTitleCase(str: string): string {
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getBundleData(service: BundleService, bundleId: string) {
  const label = toTitleCase(service.packDetails?.subServiceIds?.[0]?.SKUs?.name);
  const type = toTitleCase(service.packDetails?.subServiceIds?.[0]?.SKUs?.unitType);
  const code = service.packDetails?.subServiceIds?.[0]?.descriptions?.find(desc=>desc?.type==="shortText").content;
  return {label, type, code};
}

function mapBundles(
  packServiceIds: string[],
  serviceMap: Record<string, BundleService>,
  flightId: string,
  passengerId: string,
): SeatBundle[] {
  return packServiceIds.map((bundleId) => {
    const service = serviceMap[bundleId] || {};
    const totalPrice = service.prices?.totalPrices?.[0]?.total || 0;
    const originalTotal = service.prices?.totalPrices?.[0]?.discount?.originalTotal;
    const currencyCode = service.prices?.totalPrices?.[0]?.currencyCode || '';
    const bundleData = getBundleData(service, bundleId);
    const conflicts = checkServiceInRegistry({
      code: bundleData.code,
      serviceType: bundleData.type,
      boundIndex: 0,
      flightId,
      passengerId
    })?.filter(conflict=>
      conflict?.source && conflict.source!=ServiceRegistrySource.seatCombo
    );
    console.log('conflicts',conflicts)
    const normalizedConflicts = conflicts?.length ? conflicts : undefined;
    return {
      seatBundleId: bundleId,
      ...bundleData,
      value: bundleId,
      price: formatCurrency(totalPrice, currencyCode),
      originalTotal: originalTotal ? formatCurrency(originalTotal, currencyCode) : undefined,
      conflicts: normalizedConflicts
    };
  });
}

function getSeatForPassenger(
  seats: SeatItem[],
  seatNumber: string,
  passengerId: string
): { traveler: SeatTraveler; seatNumber: string } | null {
  const selectedSeat = seats.find((seat) => seat.seatNumber === seatNumber);
  if (!selectedSeat?.travelers?.length) {
    return null;
  }

  const traveler = selectedSeat.travelers.find(
    (seatTraveler) => seatTraveler.id === passengerId
  );
  if (!traveler) {
    return null;
  }

  return {
    traveler,
    seatNumber,
  };
}

export function buildSeatsLeftPanelModel({
  routeLabel,
  flightId,
  selectedSeatsByPassenger,
  passengers,
  seatMapData,
  cartPassengers
}: {
  routeLabel: string;
  flightId: string;
  selectedSeatsByPassenger: SelectedSeatByPassenger;
  passengers: Passenger[];
  seatMapData: SeatMapDataModel | null | undefined;
  cartPassengers: PassengerData[]
}): SeatsLeftPanelModel | undefined {
  if (!seatMapData?.seatmaps?.length) {
    return undefined;
  }

  const seats = (seatMapData.seatmaps[0]?.decks?.[0]?.seats || []).filter(
    (seat): seat is SeatItem => Boolean(seat)
  );
  const serviceMap = seatMapData.services || {};

  const passengerEntries = Object.values(selectedSeatsByPassenger);
  if (!passengerEntries.length) {
    return undefined;
  }

  const panelPassengers = passengerEntries
    .map<SeatBundlePassenger | null>((selectedPassengerSeat) => {
      const seatData = getSeatForPassenger(
        seats,
        selectedPassengerSeat.seatNumber,
        selectedPassengerSeat.passengerId,
      );

      if (!seatData) {
        return null;
      }

      const passenger = passengers.find(
        (item) => item.id === selectedPassengerSeat.passengerId
      );
      if(!passenger){
        return null;
      }
      const passengerIndex =
        passengers.findIndex((item) => item.id === selectedPassengerSeat.passengerId) + 1;

      const packServiceIds = (seatData.traveler.packServiceIds || []).filter(
        (bundleId): bundleId is string => Boolean(bundleId)
      );

      // if(packServiceIds.length<1){
      //   return null;
      // }

      const seatPrice = formatCurrency(
        seatData.traveler.prices?.[0]?.total || 0,
        seatData.traveler.prices?.[0]?.currencyCode || ''
      );
      const ffc = cartPassengers.find(p=>p.id===selectedPassengerSeat.passengerId)?.personalDetails
      return {
        fullName: `${passenger?.firstName || ""} ${passenger?.lastName || ""}`.trim(),
        passengerId: selectedPassengerSeat.passengerId,
        seatNumber: selectedPassengerSeat.seatNumber,
        passengerType: passenger?.type || "ADT",
        passengerIndex: Math.max(passengerIndex, 1),
        seatPrice,
        selectedBundle: selectedPassengerSeat.bundleId,
        availableBundles: mapBundles(packServiceIds, serviceMap, flightId, selectedPassengerSeat.passengerId),
        frequentFlyerNo: ffc?.loyaltyProgram && ffc?.memberId ? `${ffc.loyaltyProgram}${ffc.memberId}` : undefined
      };
    })
    .filter((item): item is SeatBundlePassenger => item !== null);

  if (!panelPassengers.length) {
    return undefined;
  }

  return {
    routeLabel,
    flightId,
    seatsWithBundlesCount: panelPassengers.filter(
      (passenger) => passenger.availableBundles.length > 0
    ).length,
    totalSelectedSeatsCount: panelPassengers.length,
    passengers: panelPassengers,
  };
}