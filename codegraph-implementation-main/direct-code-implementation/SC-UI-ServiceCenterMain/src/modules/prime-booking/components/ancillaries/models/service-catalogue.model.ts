import { AddedSeat } from "../components/AncillarySeats/types/seatMapping.types";

export interface ServiceCatalogue {
  serviceInventory: Service[];
  serviceTypes: string[];
  serviceCategories: ServiceCategory[];
  serviceAvailabilityMap: ServiceAvailabilityMap;
  serviceTypePassengerAvailabilityMap: ServiceTypePassengerAvailabilityMap;
  currencyDetails: CurrencyDetails;
  serviceTypeLevelMap: ServiceTypeLevelMap;
  serviceTypeCategoryMap: ServiceTypeCategoryMap;
  flightAirlineMap: Record<string, { code: string; name: string }>;
  clientFactToken?: string;
  system?: string;
  bundles?: Bundle[];
  bundleToServiceMap: BundleToServiceMap
}

export type ServiceTypeLevelMap = Record<string, string>; //Map given below
//{
// "Meal":"Segment",
// "Wifi":"Segment",
// "Baggage":"Bound"
// }

export type ServiceScopeTypeCategoryMap = Record<string, string[]>;
export type ServiceTypeCategoryMap = Record<string, ServiceScopeTypeCategoryMap>;
// {
//   "2940990616": {
//     "Meal": ["Special diet meals"]
//   },
//   "0": {
//     "Baggage": ["Extra Baggage", "Heavy Baggage"]
//   }
// }

export interface ServiceCategory {
  categoryName: string;
  parentType: string;
}

export interface Passenger {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  type: string;
  typeIndex: number;
}

export type SegmentMap = Record<string, BoundSegment>;
export interface BoundSegment {
  flightId: string;
  boundIndex: number;
  origin: string;
  destination: string;
  label: string;
  operatingAirlineCode: string;
  operatingAirline: string;
}

export type ServiceAvailabilityMap = Record<
  string,
  ServiceTypeLevelAvailabilityMap
>; //[segmentId | boundIndex]: {Meal:true,Wifi:false}
export type ServiceTypeLevelAvailabilityMap = Record<string, boolean>; //Meal:false
export type ServiceTypePassengerAvailabilityMap = Record<string, string[]>; //Meal:[pax1,pax2]

export type FlightDetailsToLevelMap = Record<string, BoundSegment[]>;
export type FlightDetailsMap = Record<string, BoundSegment>; //{ [flightId | BoundIndex] : flightObject }

export interface CurrencyDetails {
  name: string;
  code: string;
  decimalPlaces: number;
}
export interface Flight {
  id: string;
  origin: string;
  destination: string;
}

// UI props model
export interface Option {
  label: string;
  value: string;
}

//Ancillary store
export type AncillaryState = {
  filters: AncillaryFilters;
  selectedServices: Service[];
  serviceLevel: string;
};
export type AncillaryFilters = {
  serviceType: string;
  passengers: Passenger[];
  flightDetails: BoundSegment[];
  serviceCategory: string;
  serviceBundle: BundleDisplayOption | undefined;
};

export interface ServiceDiscount {
  discountCode: string | null;
  discountCodes: string[];
  originalTotal: number | null;
  originalBase: number | null;
  originalTotalTaxes: number | null;
}

export interface ServicePrice {
  totalAmount: number;
  baseAmount: number;
  discount: ServiceDiscount | null;
}

//Raw Service inventory (for internal computation)
export interface Service {
  id: string;
  code: string;
  passengerId: string;
  flightId: string;
  boundIndex: number;
  serviceCategory: string;
  name: string;
  unitCapping: number;
  serviceCapping: number;
  oncePerPassengerPerFlight: boolean;
  quantity: number;
  price: ServicePrice;
  quota: number | null;
  type: string;
}

//End of Raw Service inventory (for internal computation)

//Display option model (for UI only) (GroupedData)
export interface ServiceDisplayOption {
  applicablePassengers: string[];
  applicableSegments: string[];
  applicableBounds: string[];

  //internal use
  isSelected: boolean;
  serviceInventoryIndex: number[];
  code: string;
  type: string;

  //input purpose
  quantity: number;

  //display and computation purpose alone
  name: string;
  unitCapping: number;
  serviceCapping: number;
  quota: number | null;
  price: ServicePrice;
  baseBound: number;
  hasConflict: boolean;
}

//Cart Models
export type ServicesMap = Record<string, BoundLevelInfo[]>; //eg:- Meal:[]

export interface BoundLevelInfo {
  routeLabel: string;
  serviceAvailable: boolean;
  level: string;
  services: Service[];
  segments: SegmentData[];
}

export interface SegmentData {
  id: string;
  routeLabel: string;
  airlineName: string;
  isServiceAvailable: boolean;
  services: Service[];
}
//End of Cart models


//start of multi-select models 
export interface MultiselectPaxRow {
  paxName: string;
  paxType: string;
  boundSegment: BoundSegment[];
  price: ServicePrice;
}
//end of multi-select models 

//Service bundle models 
export interface Bundle {
  id: number;
  apiId?: string;
  code: string;
  passengerId: string;
  flightId: string;
  boundIndex: number;
  products: BundleProduct[]
  price: ServicePrice;
}

export interface BundleProduct {
  code: string;
  serviceCategory: string;
  unitType: string;
  name: string;
}

export type BundleToServiceMap = Record<string, PackedServices>;
export interface PackedServices {
  serviceKeys: Set<String>,
  services: Service[]
}
export type CartBundleData = Record<string, Bundle[]>;

export interface BundleDisplayOption {
  id: string,
  bundles: Bundle[],
  code: string,

  associatedBundleIds: Array<number>,
  bundleLookupIndices: Array<number>,

  name: string,
  unitType: string,
  price: ServicePrice,

  isAdded: boolean
}

export enum ServiceRegistrySource {
  service = "service",
  seatCombo = "seatCombo",
  serviceCombo = "serviceCombo"
}

export interface ServiceRegistryItem {
  source: ServiceRegistrySource,
  service?: Service;
  seatCombo?: AddedSeat;
  serviceCombo?: Bundle;
}

export type ServiceRegistry = Record<string, ServiceRegistryItem[]>; //ServiceCode: ServiceRegistryItem[]
export type ServiceRegistryGroup = Record<string, ServiceRegistry>; //BoundIndex_FlightId_PassengerId: ServiceRegistry
export type ServiceRegistryType = Record<string, ServiceRegistryGroup>; //ServiceType: ServiceRegistryGroup
//end of service bundle models..