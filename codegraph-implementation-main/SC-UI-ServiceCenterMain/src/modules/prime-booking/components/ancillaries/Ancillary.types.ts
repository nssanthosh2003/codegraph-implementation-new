import { bundles } from "./components/AncillarySeats/components/SeatsLeftPanel/SeatsLeftPanel.css";
import {
  AncillaryFilters,
  AncillaryState,
  BoundSegment,
  Bundle,
  BundleDisplayOption,
  CurrencyDetails,
  Option,
  Passenger,
  Service,
  ServiceDisplayOption,
  ServicePrice,
} from "./models/service-catalogue.model";


export type Action =
  | { type: "UPDATE_FILTERS"; payload: Partial<AncillaryFilters> }
  | { type: "ADD_SERVICES"; payload: Service[] }
  | { type: "ADD_SERVICE"; payload: Service }
  | { type: "REMOVE_SERVICES"; payload: Service[] }
  | { type: "INIT_REDUCER"; payload: AncillaryState }
  | { type: "SET_SELECTED_SERVICES"; payload: Service[] }
  | {
    type: "UPDATE_SERVICE_LEVEL";
    payload: { serviceLevel: string; filters: Partial<AncillaryFilters> };
  }
  | { type: "SET_BUNDLE" };

export type AncillaryHeaderProps = {
  filters: AncillaryFilters;
  dispatch: React.Dispatch<Action>;
  serviceOptions: Option[];
  serviceLevel: string;
  passengerOptions?: Passenger[];
  flightOptions?: BoundSegment[];
};
export type AncillaryLeftPanelProps = {
  selectedCategory: string;
  dispatch: React.Dispatch<Action>;
  panelItems: string[];
  services: Service[];
  currencyDetails: CurrencyDetails;
  serviceType: string;
  currentFlightDetails: BoundSegment;
};
export type PanelItemProps = {
  item: string;
  onClick: (categoryName: string) => void;
  isActive: boolean;
  minPrice: string | undefined;
  currencyCode: string;
  serviceType: string;
  minDiscountedPrice: string | undefined;
};

export type AncillaryListProps = {
  serviceOptions: ServiceDisplayOption[];
  selectedServices: Service[];
  dispatch: React.Dispatch<Action>;
  serviceType: string;
  serviceCategory: string;
  className?: string;
};

export type AncillaryListItemProps = {
  serviceOption: ServiceDisplayOption;
  key: string;
  dispatch: React.Dispatch<Action>;
  selectedServices: Service[];
  isBlockedByDependency: boolean;
  isLocked?: boolean;
};

export type MultiSelectionTableProps = {
  serviceOption: ServiceDisplayOption;
}

export type PaxRowObj = {
  paxObject: Passenger | undefined;
  price: ServicePrice[];
  segments: BoundSegment[];
}
export type ServiceBundleMainProps = {
  groupedBundle: BundleDisplayOption | undefined;
  filters: AncillaryFilters
}

export type ServiceBundleListProps = {
  bundleGroups: BundleDisplayOption[];
  dispatch: React.Dispatch<Action>;
  bundleSelected: BundleDisplayOption | undefined;
}

export type BundleTableProps = {
  paxObject: Passenger | undefined;
  bundles: Bundle[];
  segments: BoundSegment[];
}