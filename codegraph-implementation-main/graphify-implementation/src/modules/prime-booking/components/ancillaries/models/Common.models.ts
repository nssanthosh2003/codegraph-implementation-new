import {
  AncillaryState,
  Service,
  ServiceCatalogue,
  AncillaryFilters,
  ServicesMap,
  Passenger,
  BoundSegment,
  FlightDetailsToLevelMap,
  FlightDetailsMap,
  Bundle
} from "./service-catalogue.model";
import type { OrderMetadata } from "@/shared/services/postOrderService/api.services.models";
import type { CombinedPassengerData } from "../../passengers-details";

interface AncillaryStore {
  ancillaryInitialState: AncillaryState;
  setInitialAncillaryInitialStateFilters: (filters: AncillaryFilters) => void;
  editAncillaryFromSummary: (filters: AncillaryFilters) => void;
  deleteAncillaryFromSummary: (needToDelete: Service[]) => void;
  deleteServiceAndUpdateState: (services: Service[]) => Promise<void>;
  serviceCatalogue: ServiceCatalogue;
  isLoading: boolean;
  error: string | null;
  hasInitialized: boolean;
  // initializeServiceCatalogueFromAPI: (serviceCatalogue: ServiceCatalogue) => void;
  initializeServiceCatalogueOnCheckoutIdChange: (
    checkoutId: string,
  ) => Promise<void>;
  syncPassengers: (passengers: CombinedPassengerData[]) => void;
  initializeManageOrderServiceCatalogue: (orderId: string, lastName: string, orderMeta?: OrderMetadata) => Promise<void>;
  setManageOrderFlightDetailsToLevelMap: (map: FlightDetailsToLevelMap) => void;
  resetServiceCatalogue: () => void;
  storedServices: Array<Service>;
  addedBundles: Array<Bundle>;
  setStoredServices: (services: Array<Service>) => void;
  checkoutId: string;
  orderId: string;
  flightDataLabelMapping: BoundSegment[];
  showAncillaryComponent: boolean;
  suppressAutoInitialization: boolean;
  noServicesFlag: boolean;
  createCartData: (services: Service[]) => ServicesMap;
  inEditMode: boolean;
  setInEditMode: (editMode: boolean) => void;
  setSuppressAutoInitialization: (suppress: boolean) => void;
  passengers: Passenger[];
  segments: BoundSegment[];
  flightDetailsMap: FlightDetailsMap;
  flightDetailsToLevelMap: FlightDetailsToLevelMap;
}

export type { AncillaryStore };
