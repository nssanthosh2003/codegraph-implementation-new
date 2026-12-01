import ComboConflictPopup from "@/modules/prime-booking/components/ancillaries/components/ComboConflictPopup/ComboConflictPopup";
import {
  ServiceRegistrySource,
  type ServiceRegistryItem,
} from "@/modules/prime-booking/components/ancillaries/models/service-catalogue.model";

const mockSeatComboOne = {
  flightID: "FLIGHT-001",
  seat: [
    {
      seatID: "SEAT-1A",
      seatNumber: "1A",
      travelerId: "PAX-001",
      price: 25,
      currencyCode: "USD",
      seatCharacteristics: ["WINDOW", "EXTRA_LEGROOM"],
      isExempted: false,
      isChargeable: true,
      bundleId: "BUNDLE-001",
      bundleType: "seat-wifi",
      bundleName: "Seat + Wifi Combo",
      bundleCode: "SWC-001",
    },
  ],
  noSelection: false,
  operationAirline: "XY",
};

const mockSeatComboTwo = {
  flightID: "FLIGHT-002",
  seat: [
    {
      seatID: "SEAT-2C",
      seatNumber: "2C",
      travelerId: "PAX-001",
      price: 18,
      currencyCode: "USD",
      seatCharacteristics: ["AISLE"],
      isExempted: false,
      isChargeable: true,
      bundleId: "BUNDLE-002",
      bundleType: "seat-wifi",
      bundleName: "Seat + Wifi Combo",
      bundleCode: "SWC-002",
    },
  ],
  noSelection: false,
  operationAirline: "XY",
};

const mockSeatComboThree = {
  flightID: "FLIGHT-003",
  seat: [
    {
      seatID: "SEAT-3D",
      seatNumber: "3D",
      travelerId: "PAX-002",
      price: 20,
      currencyCode: "USD",
      seatCharacteristics: ["AISLE", "EXTRA_LEGROOM"],
      isExempted: false,
      isChargeable: true,
      bundleId: "BUNDLE-003",
      bundleType: "seat-wifi",
      bundleName: "Seat + Wifi Combo",
      bundleCode: "SWC-003",
    },
  ],
  noSelection: false,
  operationAirline: "XY",
};

const mockSeatComboFour = {
  flightID: "FLIGHT-004",
  seat: [
    {
      seatID: "SEAT-4A",
      seatNumber: "4A",
      travelerId: "PAX-003",
      price: 22,
      currencyCode: "USD",
      seatCharacteristics: ["WINDOW"],
      isExempted: false,
      isChargeable: true,
      bundleId: "BUNDLE-004",
      bundleType: "seat-wifi",
      bundleName: "Seat + Wifi Combo",
      bundleCode: "SWC-004",
    },
  ],
  noSelection: false,
  operationAirline: "XY",
};

const mockServiceRegistryItems: ServiceRegistryItem[] = [
  {
    source: ServiceRegistrySource.seatCombo,
    seatCombo: mockSeatComboOne,
  },
  {
    source: ServiceRegistrySource.seatCombo,
    seatCombo: mockSeatComboTwo,
  },
  {
    source: ServiceRegistrySource.seatCombo,
    seatCombo: mockSeatComboThree,
  },
  {
    source: ServiceRegistrySource.seatCombo,
    seatCombo: mockSeatComboFour,
  },
];

export default function ConflictPopupPage() {
  return <ComboConflictPopup serviceRegistryitems={mockServiceRegistryItems} />;
}