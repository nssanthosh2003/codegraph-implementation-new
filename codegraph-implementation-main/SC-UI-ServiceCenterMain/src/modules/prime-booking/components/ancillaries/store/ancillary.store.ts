import { create } from "zustand";
import { AncillaryStore } from "../models/Common.models";
import { immer } from "zustand/middleware/immer";
import {
  AncillaryFilters,
  AncillaryState,
  BoundLevelInfo,
  FlightDetailsToLevelMap,
  SegmentData,
  Service,
  ServiceCatalogue,
  ServicesMap,
} from "../models/service-catalogue.model";
import { getServicesCatalogue, getServicesCatalogueByOrderId } from "../service/ancillary.get.service";
import { removeServicesCatalogue } from "../service/ancillary.remove.service";
import type { OrderMetadata } from "@/shared/services/postOrderService/api.services.models";
import {
  useGlobalStore as useNewGlobalStore,
  BookingStep,
} from "@/common/store/store/globalStore";
import { mapPassengerDTO, mapSegmentDTO } from "../utils/dtoMapper";

const initialData = {
  serviceCatalogue: {} as ServiceCatalogue,
  isLoading: false,
  error: null as string | null,
  hasInitialized: false,
  checkoutId: "",
  orderId: "",
  storedServices: [],
  addedBundles: [],
  flightDataLabelMapping: [],
  isEditMode: false,
  ancillaryInitialState: {
    filters: {
      serviceType: "",
      passengers: [],
      flightDetails: [],
      serviceCategory: "",
      serviceBundle: undefined
    },
    selectedServices: [],
    serviceLevel: "",
  } as AncillaryState,
  showAncillaryComponent: true,
  suppressAutoInitialization: false,
  noServicesFlag: true,
  inEditMode: false,
  passengers: [],
  segments: [],
  flightDetailsToLevelMap: {},
  flightDetailsMap: {},
};

const useAncillaryStore = create<AncillaryStore>()(
  immer((set, get) => ({
    ...initialData,

    setInitialAncillaryInitialStateFilters: (filters: AncillaryFilters) => {
      set((draft) => {
        draft.ancillaryInitialState.filters = filters;
      });
    },
    setInEditMode: (editMode: boolean) => {
      set((draft) => {
        draft.inEditMode = editMode;
      });
    },
    setSuppressAutoInitialization: (suppress: boolean) => {
      set((draft) => {
        draft.suppressAutoInitialization = suppress;
      });
    },
    createCartData: (services) => {
      const { serviceCatalogue, flightDataLabelMapping, flightDetailsMap } =
        get();
      const { flightData, retrieveOrderDetails } = useNewGlobalStore.getState();
      const cartData: ServicesMap = {};
      // Initialize cartData with all service types
      serviceCatalogue.serviceTypes.forEach((serviceType) => {
        cartData[serviceType] = [];
      });

      // Create lookup maps for efficient access
      const flightLabelMap = new Map<string, string>();
      flightDataLabelMapping.forEach((flight) => {
        const key = `${flight.boundIndex}-${flight.flightId}`;
        flightLabelMap.set(key, flight.label);
      });

      if (flightData?.length) {
        // ── CREATE ORDER FLOW ─────────────────────────────────────────────────
        // Process each bound using flight data from global store
        flightData.forEach((connection, boundIndex) => {
          const boundKey = String(boundIndex);
          const boundLabel =
            flightLabelMap.get(boundKey) ||
            `${connection.flightSegments[0].departure}-${connection.flightSegments[connection.flightSegments.length - 1].arrival}`;

          // Process each service type for this bound
          serviceCatalogue.serviceTypes.forEach((serviceType) => {
            // Get bound-level services
            let boundServices: Service[] = [];
            let level = serviceCatalogue.serviceTypeLevelMap[serviceType];
            let segmentsData: SegmentData[] = [];
            let segmentServices: Service[] = [];
            if (level === "Bound") {
              boundServices = services.filter(
                (service) =>
                  service.boundIndex === boundIndex &&
                  service.flightId === "*" &&
                  service.type === serviceType,
              );
            } else if (level === "Segment") {
              // Build segments data
              connection.flightSegments.forEach((segment) => {
                let segmentKey = `${boundIndex}-${segment.flightId}`;
                let segmentLabel =
                  flightLabelMap.get(segmentKey) ||
                  `${segment.departure}-${segment.arrival}`;

                segmentServices = services.filter(
                  (service) =>
                    service.boundIndex === boundIndex &&
                    service.flightId === String(segment.flightId) &&
                    (service.type === serviceType ||
                      service.serviceCategory === serviceType),
                );

                segmentsData.push({
                  id: String(segment.flightId),
                  airlineName:
                    flightDetailsMap[String(segment.flightId)]
                      .operatingAirlineCode ?? "",
                  routeLabel: segmentLabel,
                  isServiceAvailable:
                    serviceCatalogue.serviceAvailabilityMap[
                    String(segment.flightId)
                    ]?.[serviceType] ?? false,
                  services: segmentServices,
                } as SegmentData);
              });
            }

            // Create bound level info
            let boundLevelInfo: BoundLevelInfo = {
              routeLabel: boundLabel,
              serviceAvailable:
                serviceCatalogue.serviceAvailabilityMap[String(boundIndex)]?.[
                serviceType
                ] ?? false,
              level: level,
              services: boundServices,
              segments: segmentsData,
            };

            cartData[serviceType].push(boundLevelInfo);
          });
        });
      } else if (retrieveOrderDetails) {
        // ── MANAGE ORDER FLOW ─────────────────────────────────────────────────
        // flightData is null in manage order; use retrieveOrderDetails connections
        const response = (retrieveOrderDetails as any)?.response || retrieveOrderDetails;
        const connections: any[] = response?.connections || [];
        const dataListFlights: any = response?.dataList?.flights || {};

        connections.forEach((connection: any, boundIndex: number) => {
          const flights: any[] = connection.flights || [];

          // Build bound route label from first and last flight in the connection
          const firstFlightData = flights[0] ? dataListFlights[flights[0].id] : null;
          const lastFlightData = flights[flights.length - 1] ? dataListFlights[flights[flights.length - 1].id] : null;
          const boundLabel = firstFlightData && lastFlightData
            ? `${firstFlightData.departure?.locationCode || ''}-${lastFlightData.arrival?.locationCode || ''}`
            : `Bound ${boundIndex + 1}`;

          serviceCatalogue.serviceTypes.forEach((serviceType) => {
            const level = serviceCatalogue.serviceTypeLevelMap[serviceType];
            let boundServices: Service[] = [];
            const segmentsData: SegmentData[] = [];

            if (level === "Bound") {
              boundServices = services.filter(
                (service) =>
                  service.boundIndex === boundIndex &&
                  service.flightId === "*" &&
                  service.type === serviceType,
              );
            } else if (level === "Segment") {
              flights.forEach((flight: any) => {
                const flightId = String(flight.id || '');
                const flightInfo = dataListFlights[flight.id] || {};
                const segmentLabel = `${flightInfo.departure?.locationCode || ''}-${flightInfo.arrival?.locationCode || ''}`;
                const airlineName = flightInfo.marketingAirlineCode || '';

                const segmentServices = services.filter(
                  (service) =>
                    service.boundIndex === boundIndex &&
                    service.flightId === flightId &&
                    (service.type === serviceType ||
                      service.serviceCategory === serviceType),
                );

                segmentsData.push({
                  id: flightId,
                  airlineName,
                  routeLabel: segmentLabel,
                  isServiceAvailable:
                    serviceCatalogue.serviceAvailabilityMap[flightId]?.[serviceType] ?? false,
                  services: segmentServices,
                } as SegmentData);
              });
            }

            const boundLevelInfo: BoundLevelInfo = {
              routeLabel: boundLabel,
              serviceAvailable:
                serviceCatalogue.serviceAvailabilityMap[String(boundIndex)]?.[serviceType] ?? false,
              level,
              services: boundServices,
              segments: segmentsData,
            };

            cartData[serviceType].push(boundLevelInfo);
          });
        });
      }

      return cartData;
    },

    editAncillaryFromSummary: (filters: AncillaryFilters) => {
      set((draft) => {
        draft.ancillaryInitialState.filters = filters
        draft.showAncillaryComponent = true;
        draft.inEditMode = true;
      });
    },
    deleteAncillaryFromSummary: (needToDelete: Service[]) => {
      // Remove from local state immediately
      set((draft) => {
        draft.storedServices = draft.storedServices.filter(
          (e) => needToDelete.findIndex((f) => f.id === e.id) === -1,
        );

        draft.ancillaryInitialState.selectedServices = draft.storedServices;
      });

      const { setSelectedServices, setCartServiceData } =
        useNewGlobalStore.getState();

      const { checkoutId, storedServices, createCartData } = get();

      // Make API call asynchronously
      removeServicesCatalogue(checkoutId, needToDelete)
        .catch((error) => {
          console.error("Failed to remove services from API:", error);
        });

      // Update the global state
      setSelectedServices(storedServices);
      let cartData: ServicesMap = createCartData(storedServices);
      setCartServiceData(cartData);
    },

    deleteServiceAndUpdateState: async (services: Service[]) => {
      const { checkoutId, createCartData } = get();
      const { setSelectedServices, setCartServiceData } =
        useNewGlobalStore.getState();

      removeServicesCatalogue(checkoutId, services)
        .catch((error) => {
          console.error("Failed to remove services from API", error);
        });
      const { storedServices } = get();
      let updatedServices: Service[] = storedServices.filter(
        (e) => services.findIndex((f) => f.id === e.id) === -1,
      );
      set((draft) => {
        draft.storedServices = updatedServices;
        draft.ancillaryInitialState.selectedServices = updatedServices;
        updatedServices = updatedServices;
      });

      // Update the global state
      setSelectedServices(updatedServices);
      let cartData: ServicesMap = createCartData(updatedServices);
      setCartServiceData(cartData);
    },

    setStoredServices: (services: Array<Service>) => {
      set((draft) => {
        draft.storedServices = services;
      });
    },

    initializeServiceCatalogueOnCheckoutIdChange: async (
      checkoutId: string,
    ) => {
      const { passengers, flightData } = useNewGlobalStore.getState();

      if (!passengers?.length || !flightData?.length) return;

      const { boundSegments, flightDetailsToLevelMap, flightDetailsMap } =
        mapSegmentDTO(flightData!);
      const passengersList = mapPassengerDTO(passengers);
      set((draft) => {
        draft.passengers = passengersList;
        draft.segments = boundSegments;
        draft.flightDetailsToLevelMap = flightDetailsToLevelMap;
        draft.flightDetailsMap = flightDetailsMap;
      });
      if (get().isLoading || get().hasInitialized) return;

      set((draft) => {
        draft.isLoading = true;
        draft.error = null;
      });

      try {
        const serviceCatalogue = await getServicesCatalogue(checkoutId);
        set((draft) => {
          draft.serviceCatalogue = serviceCatalogue;
          if (draft.serviceCatalogue.serviceInventory.length !== 0) {
            draft.noServicesFlag = false;
          }
          draft.checkoutId = checkoutId;

          const airlineMap = serviceCatalogue.flightAirlineMap ?? {};
          draft.segments.forEach((segment) => {
            if (segment.flightId !== "*" && airlineMap[segment.flightId]) {
              segment.operatingAirlineCode = airlineMap[segment.flightId].code;
              segment.operatingAirline = airlineMap[segment.flightId].name;
            }
          });
          Object.values(draft.flightDetailsMap).forEach((entry) => {
            if (entry.flightId !== "*" && airlineMap[entry.flightId]) {
              entry.operatingAirlineCode = airlineMap[entry.flightId].code;
              entry.operatingAirline = airlineMap[entry.flightId].name;
            }
          });
          Object.values(draft.flightDetailsToLevelMap).forEach((levelSegments) => {
            levelSegments.forEach((segment) => {
              if (segment.flightId !== "*" && airlineMap[segment.flightId]) {
                segment.operatingAirlineCode = airlineMap[segment.flightId].code;
                segment.operatingAirline = airlineMap[segment.flightId].name;
              }
            });
          });

          const serviceLevel =
            serviceCatalogue.serviceTypeLevelMap["Seats"] ?? "";
          let initState: AncillaryState = {
            filters: {
              serviceType: "Seats",
              passengers: passengersList.slice(0, 1),
              flightDetails: draft.flightDetailsToLevelMap[serviceLevel].slice(0, 1),
              serviceCategory: "",
            } as AncillaryFilters,
            selectedServices: [],
            serviceLevel,
          };

          draft.ancillaryInitialState = initState;
          draft.hasInitialized = true;
          draft.isLoading = false;
          draft.error = null;
        });
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to initialize service catalogue";

        set((draft) => {
          draft.isLoading = false;
          draft.error = errorMessage;
        });

        console.error("Failed to initialize service catalogue:", err);
        throw err;
      }
    },

    syncPassengers: (passengers) => {
      const passengersList = mapPassengerDTO(passengers);
      set((draft) => {
        draft.passengers = passengersList;
        if (draft.hasInitialized) {
          draft.ancillaryInitialState.filters.passengers = passengersList;
        }
      });
    },

    setManageOrderFlightDetailsToLevelMap: (map: FlightDetailsToLevelMap) => {
      set((draft) => {
        draft.flightDetailsToLevelMap = map;
      });
    },

    initializeManageOrderServiceCatalogue: async (orderId: string, lastName: string, orderMeta?: OrderMetadata) => {
      if (!orderId) return;

      set((draft) => {
        draft.isLoading = true;
        draft.error = null;
        draft.orderId = orderId;
      });

      try {
        const serviceCatalogue = await getServicesCatalogueByOrderId(orderId, lastName, orderMeta);
        set((draft) => {
          draft.serviceCatalogue = serviceCatalogue;
          draft.noServicesFlag = serviceCatalogue.serviceInventory.length === 0;
          draft.isLoading = false;
          draft.error = null;
        });
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to initialize manage order service catalogue";
        set((draft) => {
          draft.isLoading = false;
          draft.error = errorMessage;
        });
        console.error("Failed to initialize manage order service catalogue:", err);
      }
    },

    resetServiceCatalogue: () => {
      const { setCartServiceData } = useNewGlobalStore.getState();
      set((draft) => {
        draft.serviceCatalogue = {} as ServiceCatalogue;
        draft.hasInitialized = false;
        draft.error = null;
        draft.isLoading = false;
        draft.checkoutId = ""; // Clear the stored checkout ID
        draft.orderId = ""; // Clear the manage order ID
        draft.noServicesFlag = true; // Reset no services flag
        draft.storedServices = [];
        draft.inEditMode = false;
        setCartServiceData({});
        draft.addedBundles = []
        // Reset initial state
        draft.ancillaryInitialState = {
          filters: {
            serviceType: "",
            passengers: [],
            serviceBundle: undefined,
            flightDetails: [],
            serviceCategory: "",
          },
          selectedServices: [],
          serviceLevel: "",
        };

      });
    },
  })),
);

setTimeout(() => {
  useNewGlobalStore.subscribe(
    (state) => state.passengers,
    (passengers) => {
      if (!passengers?.length) return;
      // Passenger edits happen outside the Seats step, so sync names before the step guard
      if (useAncillaryStore.getState().hasInitialized) {
        useAncillaryStore.getState().syncPassengers(passengers);
      }

      const { activeStep } = useNewGlobalStore.getState();
      if (activeStep !== BookingStep.Seats) return;

      const latestCheckoutId = useNewGlobalStore.getState().checkoutId;
      if (!latestCheckoutId) return;

      const { checkoutId, isLoading, suppressAutoInitialization } = useAncillaryStore.getState();
      if (suppressAutoInitialization || isLoading) return;
      if (checkoutId.trim() === latestCheckoutId.trim()) return;

      useAncillaryStore.getState()
        .initializeServiceCatalogueOnCheckoutIdChange(latestCheckoutId)
        .catch((error) => {
          console.error("❌ [ANCILLARY STORE] Failed to load services catalogue on passengers change:", error);
        });
    }
  );
}, 0);

const useInitialAncillaryState = () =>
  useAncillaryStore((state) => state.ancillaryInitialState);

export { useAncillaryStore, useInitialAncillaryState };
