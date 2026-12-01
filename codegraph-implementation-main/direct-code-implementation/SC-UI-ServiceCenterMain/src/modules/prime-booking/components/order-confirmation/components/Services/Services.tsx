import React, { useState, useMemo, useEffect } from 'react';
import * as styles from './Services.css';
import { Icon, Toaster } from "@nevioservicecenter/design-system"
import { ChevronUp } from 'lucide-react';
import { orderConfirmationUtils } from '../../utils/orderConfirmationUtils';
import type { ServicesProps } from '../../types';
import type { Connection, Passenger } from '../../models/orderConfirmation-model';
import SummaryList from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/SummaryList';
import { mapRetrieveOrderToDisplayRows } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/retrieveOrderSummaryMapper';
import { mapOrderConfirmationToDisplayRows } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/orderConfirmationSummaryMapper';
import { useGlobalStore } from '@/common/store/store/globalStore';
import Ancillary from '@/modules/prime-booking/components/ancillaries/Ancillary';
import { useIsManageOrderFlow } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow';
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store';
import { buildOrderMetadataFromRetrieveOrder } from '@/shared/services/postOrderService/orderMetaMapper';
import { ServicesLoading } from '@/modules/prime-booking/components/ancillaries/components/LoadingScreen/ServicesLoading';
import ServiceSummary from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/ServiceSummary';
import type { BoundSegment, FlightDetailsToLevelMap, Service, Passenger as AncillaryPassenger } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';
import type { Passengers as RetrieveOrderPassenger } from '@/shared/services/order-retrieve/api.models';

const Services: React.FC<ServicesProps> = ({ orderConfirmation, flightId, retrieveOrderDetails: propRetrieveOrderDetails, isManageOrderFlow = false }) => {
  // Get retrieveOrderDetails from global store if not passed as prop
  const storeRetrieveOrderDetails = useGlobalStore((state) => state.retrieveOrderDetails);
  const seatSelectionContext = useGlobalStore((state) => state.orderConfirmationSeatSelection);
  const globalSelectedServices = useGlobalStore((state) => state.selectedServices);
  const retrieveOrderDetails = propRetrieveOrderDetails || storeRetrieveOrderDetails;
  const isManageOrderFlowFromState = useIsManageOrderFlow();
  const effectiveManageOrderFlow = isManageOrderFlow || isManageOrderFlowFromState;

  const { serviceCatalogue, isLoading, error: catalogueError, initializeManageOrderServiceCatalogue, setManageOrderFlightDetailsToLevelMap, setStoredServices } = useAncillaryStore();
  const orderId = orderConfirmation?.orderId || (retrieveOrderDetails as any)?.response?.id || (retrieveOrderDetails as any)?.id || '';
  const lastName = retrieveOrderDetails?.response?.passengers?.[0]?.identityDetails?.lastName ?? '';
  
  // Toaster state for error messages
  const [showToaster, setShowToaster] = useState(false);
  const [toasterMessage, setToasterMessage] = useState('');

  // Show toaster when post order services API fails
  useEffect(() => {
    if (catalogueError && effectiveManageOrderFlow) {
      setToasterMessage(catalogueError);
      setShowToaster(true);
    }
  }, [catalogueError, effectiveManageOrderFlow]);

  // Track if user directly clicked Services tab in manage order flow (vs. clicking +bags/+meals/+extras)
  // When true and no serviceMode is set, auto-select the first service type with pre-selected services
  const [autoSelectedServiceMode, setAutoSelectedServiceMode] = useState<string | null>(null);

  // Load the post-order service catalogue when in manage order flow.
  // This mirrors the create-order flow where the catalogue is auto-loaded via checkout ID subscription.
  useEffect(() => {
    if (!effectiveManageOrderFlow || !orderId) return;
    const orderMeta = buildOrderMetadataFromRetrieveOrder(retrieveOrderDetails);
    initializeManageOrderServiceCatalogue(orderId, lastName, orderMeta);
  }, [effectiveManageOrderFlow, orderId, retrieveOrderDetails]);

  // In manage order flow, when directly clicking Services tab (no serviceMode set),
  // auto-select the first service type that has pre-selected services.
  // This ensures loading screen shows and pre-selection logic triggers.
  useEffect(() => {
    if (!effectiveManageOrderFlow) return;
    if (seatSelectionContext?.serviceMode) {
      // User explicitly selected a service type through buttons
      setAutoSelectedServiceMode(null);
      return;
    }

    // Check if there are pre-selected services
    const servicesData = orderConfirmation?.servicesTab?.services || [];
    if (servicesData.length === 0) {
      setAutoSelectedServiceMode(null);
      return;
    }

    // Auto-select the first service type that has pre-selected services
    const serviceTypes = serviceCatalogue?.serviceTypes || [];
    const normalize = (v: string) => v.toLowerCase().replace(/\s+/g, '');
    
    // Collect all unique service categories from order services
    const serviceCategories = new Set(servicesData.map((s: any) => s.categoryType || ''));
    
    // Find the first service type with pre-selected services (prefer Meal > Baggage > Others)
    for (const serviceType of serviceTypes) {
      if (serviceCategories.has(serviceType)) {
        if (normalize(serviceType) === 'meal' || normalize(serviceType) === 'baggage') {
          setAutoSelectedServiceMode(serviceType);
          return;
        }
      }
    }

    // If no meal or baggage, use the first service type with pre-selected services
    for (const serviceType of serviceTypes) {
      if (serviceCategories.has(serviceType)) {
        setAutoSelectedServiceMode(serviceType);
        return;
      }
    }
  }, [effectiveManageOrderFlow, seatSelectionContext?.serviceMode, orderConfirmation?.servicesTab?.services, serviceCatalogue?.serviceTypes]);

  // Build flightDetailsToLevelMap for manage order from the order's connections.
  // This lets useDependentStateUpdates (in Ancillary) update flightDetails correctly
  // when the user switches service types in the dropdown (e.g. Meals→Baggage).
  // Segment-level services need specific flightIds; Bound-level services need flightId='*'.
  const manageOrderFlightDetailsToLevelMap = useMemo((): FlightDetailsToLevelMap => {
    if (!effectiveManageOrderFlow) return {};
    const segmentFlights: BoundSegment[] = [];
    const boundEntries: BoundSegment[] = [];
    const retrieveConnections: any[] = (retrieveOrderDetails as any)?.connections || [];
    const retrieveDataListFlights: any = (retrieveOrderDetails as any)?.dataList?.flights || {};
    if (retrieveConnections.length > 0) {
      retrieveConnections.forEach((connection: any, boundIndex: number) => {
        boundEntries.push({ flightId: '*', boundIndex, origin: '', destination: '', label: `Bound ${boundIndex + 1}`, operatingAirlineCode: '', operatingAirline: '' });
        (connection.flights || []).forEach((flight: any) => {
          const flightData = retrieveDataListFlights?.[flight.id] || {};
          segmentFlights.push({
            flightId: String(flight.id || ''),
            boundIndex,
            origin: flightData.departure?.locationCode || '',
            destination: flightData.arrival?.locationCode || '',
            label: `${flightData.departure?.locationCode || ''}-${flightData.arrival?.locationCode || ''}`,
            operatingAirlineCode: flightData.marketingAirlineCode || '',
            operatingAirline: flightData.marketingAirlineCode || '',
          });
        });
      });
    } else {
      (orderConfirmation?.overviewTab?.connections || []).forEach((connection: any, boundIndex: number) => {
        boundEntries.push({ flightId: '*', boundIndex, origin: connection.originCode || '', destination: connection.destinationCode || '', label: `${connection.originCode || ''}-${connection.destinationCode || ''}`, operatingAirlineCode: '', operatingAirline: '' });
        (connection.flightTab || []).forEach((segment: any) => {
          segmentFlights.push({
            flightId: String(segment?.flight?.id || ''),
            boundIndex,
            origin: segment.departureAirportCode || '',
            destination: segment.arrivalCode || '',
            label: `${segment.departureAirportCode || ''}-${segment.arrivalCode || ''}`,
            operatingAirlineCode: segment?.flight?.airlineCode || '',
            operatingAirline: segment?.flight?.airlineCode || '',
          });
        });
      });
    }
    return { Segment: segmentFlights, Bound: boundEntries };
  }, [effectiveManageOrderFlow, retrieveOrderDetails, orderConfirmation?.overviewTab?.connections]);

  const catalogueLoaded = (serviceCatalogue?.serviceTypes?.length ?? 0) > 0;

  // Once the catalogue is loaded, push the flight details map to the ancillary store so
  // useDependentStateUpdates can react to service-type changes in the dropdown.
  useEffect(() => {
    if (!effectiveManageOrderFlow || !catalogueLoaded) return;
    if (manageOrderFlightDetailsToLevelMap.Segment?.length || manageOrderFlightDetailsToLevelMap.Bound?.length) {
      setManageOrderFlightDetailsToLevelMap(manageOrderFlightDetailsToLevelMap);
    }
  }, [effectiveManageOrderFlow, catalogueLoaded, manageOrderFlightDetailsToLevelMap]);

  // Resolve the Ancillary serviceType string from the context's serviceMode.
  // e.g. 'meals' → 'Meal', 'baggage' → 'Baggage', 'extras' → first non-Meal/Baggage type
  // In manage order direct clicks, use autoSelectedServiceMode instead
  const resolvedServiceType = useMemo(() => {
    const mode = seatSelectionContext?.serviceMode || autoSelectedServiceMode;
    if (!mode || mode === 'seats') return 'Seats';
    const types: string[] = serviceCatalogue?.serviceTypes ?? [];
    const normalize = (v: string) => v.toLowerCase().replace(/\s+/g, '');
    if (mode === 'meals') {
      return types.find((t) => normalize(t) === 'meal') ?? 'Seats';
    }
    if (mode === 'baggage') {
      return types.find((t) => normalize(t) === 'baggage') ?? 'Seats';
    }
    // extras: first type whose unitType is 'others' – fall back to first non-meal/non-baggage type
    return (
      types.find((t) => normalize(t) === 'others') ??
      types.find((t) => normalize(t) !== 'meal' && normalize(t) !== 'baggage') ??
      types[0] ??
      'Seats'
    );
  }, [seatSelectionContext?.serviceMode, serviceCatalogue?.serviceTypes, autoSelectedServiceMode]);

  // Pre-populate storedServices when navigating from overview "Add Service" buttons.
  // This ensures already-selected services (from initial booking flow) are pre-selected
  // in the Ancillary component, matching the old modal behavior.
  useEffect(() => {
    // Only in create-order flow when user explicitly clicked Add Meal/Baggage/Extras
    if (effectiveManageOrderFlow || !seatSelectionContext?.serviceMode || seatSelectionContext.serviceMode === 'seats') return;
    if (!catalogueLoaded || resolvedServiceType === 'Seats') return;

    const level = serviceCatalogue?.serviceTypeLevelMap?.[resolvedServiceType];
    if (!level) return;

    // Filter globalSelectedServices by passenger + flight/bound + service type
    const preSelectedServices = globalSelectedServices.filter((service: Service) => {
      // Match passenger
      if (service.passengerId !== seatSelectionContext.selectedPassengerId) return false;
      // Match service type
      if (service.type !== resolvedServiceType) return false;
      // Match flight (segment-level) or bound (bound-level)
      if (level === 'Segment') {
        return service.flightId === String(seatSelectionContext.flightId || '');
      } else if (level === 'Bound') {
        return service.boundIndex === seatSelectionContext.boundIndex;
      }
      return false;
    });

    setStoredServices(preSelectedServices);
  }, [
    effectiveManageOrderFlow,
    seatSelectionContext,
    catalogueLoaded,
    resolvedServiceType,
    serviceCatalogue?.serviceTypeLevelMap,
    globalSelectedServices,
    setStoredServices,
  ]);

  // Track if we've initialized storedServices at least once for manage order flow
  const [hasInitializedServices, setHasInitializedServices] = React.useState(false);

  // Pre-populate storedServices for manage order flow.
  // Use orderConfirmation.servicesTab.services (same data source as overview tab) to ensure consistency.
  // This runs once when catalogue loads and pre-selects all service types (meals, baggage, extras)
  // so switching the dropdown shows the correct pre-selected services.
  // It also covers direct +Seats entry: even if the Ancillary view opens on the seat map first,
  // we still need the existing order services cached in storedServices so that switching the
  // dropdown to Meals/Baggage/Extras can immediately pre-select them.
  useEffect(() => {
    if (!effectiveManageOrderFlow) return;
    if (!catalogueLoaded) return;

    // Use orderConfirmation.servicesTab.services (same as overview tab)
    const servicesData = orderConfirmation?.servicesTab?.services || [];
    if (servicesData.length === 0) {
      // No existing services to pre-select — still mark as initialized so loading screen clears
      setStoredServices([]);
      setHasInitializedServices(true);
      return;
    }

    // Build a lookup from flightId -> boundIndex so bound-level services can be mapped
    // correctly for round-trip scenarios.
    const flightToBoundIndex = new Map<string, number>();
    (manageOrderFlightDetailsToLevelMap.Segment || []).forEach((segment) => {
      flightToBoundIndex.set(String(segment.flightId), segment.boundIndex);
    });

    // Use all order services; Ancillary will scope by current passenger/flight/bound context.
    const allOrderServices = servicesData.filter((svc: any) => !!svc);

    // Match each order service with catalogue services by code, passenger, and flight
    const preSelectedServices: Service[] = [];
    for (const orderSvc of allOrderServices) {
      const serviceType = orderSvc.categoryType || '';
      const level = serviceCatalogue?.serviceTypeLevelMap?.[serviceType];
      if (!level) continue;

      // Find matching catalogue services by code, passengerId, and flight/bound
      const catalogueMatches = serviceCatalogue.serviceInventory.filter((catSvc) => {
        // Match service code
        if (catSvc.code !== orderSvc.code) return false;
        // Match passenger ID (travelerId in orderConfirmation services)
        if (catSvc.passengerId !== orderSvc.travelerId) return false;
        // Match service type
        if (catSvc.type !== serviceType) return false;
        
        // Match by flight ID (segment-level) or bound (bound-level)
        if (level === 'Segment') {
          return orderSvc.flightIds?.includes(catSvc.flightId);
        } else if (level === 'Bound') {
          if (catSvc.flightId !== '*') return false;
          const orderServiceBoundIndices = new Set<number>(
            (orderSvc.flightIds || [])
              .map((fid: string) => flightToBoundIndex.get(String(fid)))
              .filter((idx: number | undefined): idx is number => idx !== undefined),
          );
          return orderServiceBoundIndices.has(catSvc.boundIndex);
        }
        return false;
      });

      // Add matched services with the quantity from order confirmation
      for (const catSvc of catalogueMatches) {
        preSelectedServices.push({
          ...catSvc,
          quantity: orderSvc.count || 1,
        });
      }
    }

    // ✅ CRITICAL: Always set storedServices, even if empty
    // This clears previous passenger's services when switching to a passenger with no services
    setStoredServices(preSelectedServices);
    setHasInitializedServices(true);
  }, [
    effectiveManageOrderFlow,
    seatSelectionContext,
    catalogueLoaded,
    serviceCatalogue?.serviceTypeLevelMap,
    serviceCatalogue?.serviceInventory,
    orderConfirmation?.servicesTab?.services,
    manageOrderFlightDetailsToLevelMap,
    setStoredServices,
    autoSelectedServiceMode,
  ]);

  // For non-seat service modes, use a key that changes once the catalogue has loaded
  // so the Ancillary re-mounts with the correct serviceType pre-selected.
  const isServiceMode = seatSelectionContext?.serviceMode && seatSelectionContext.serviceMode !== 'seats';
  const ancillaryKey = isServiceMode && catalogueLoaded
    ? `service-${resolvedServiceType}`
    : 'default';
  const servicesData = orderConfirmation?.servicesTab?.services || [];
  const connections = orderConfirmation?.overviewTab?.connections || [];
  const passengersRecord = orderConfirmation?.passenger || {};
  const seatSeedContext = useMemo(() => {
    const retrieveOrderResponse = retrieveOrderDetails?.response ?? retrieveOrderDetails;
    const selectedPassengerId = seatSelectionContext?.selectedPassengerId ?? null;
    const selectedFlightId = String(seatSelectionContext?.flightId || flightId || '');

    const moveSelectedFirst = <T extends { id: string }>(items: T[], selectedId: string | null): T[] => {
      if (!selectedId) return items;
      const selectedItem = items.find((item) => item.id === selectedId);
      if (!selectedItem) return items;
      return [selectedItem, ...items.filter((item) => item.id !== selectedId)];
    };

    const moveFlightSelectedFirst = (items: BoundSegment[], selectedId: string): BoundSegment[] => {
      if (!selectedId) return items;
      const selectedItem = items.find((item) => item.flightId === selectedId);
      if (!selectedItem) return items;
      return [selectedItem, ...items.filter((item) => item.flightId !== selectedId)];
    };

    const retrievePassengers = (retrieveOrderResponse?.passengers || []) as RetrieveOrderPassenger[];
    const passengersFromRetrieve: AncillaryPassenger[] = retrievePassengers.filter((passenger) => passenger.passengerTypeCode !== 'INF').map((passenger, index: number) => ({
      id: passenger.id,
      title: passenger.identityDetails?.title || '',
      firstName: passenger.identityDetails?.firstName || '',
      lastName: passenger.identityDetails?.lastName || '',
      type: passenger.passengerTypeCode || '',
      typeIndex: index + 1,
    }));

    const passengersFromOrder = Object.entries(passengersRecord)
      .filter(([, passenger]: [string, Passenger]) => passenger.type !== 'INF')
      .map(([id, passenger]: [string, Passenger], index: number) => ({
        id,
        title: passenger.title || '',
        firstName: passenger.firstName || '',
        lastName: passenger.lastName || '',
        type: passenger.type || '',
        typeIndex: 'typeIndex' in passenger && typeof passenger.typeIndex === 'number'
          ? passenger.typeIndex
          : index + 1,
      }));

    const passengerOptions = moveSelectedFirst(
      passengersFromRetrieve.length ? passengersFromRetrieve : passengersFromOrder,
      selectedPassengerId,
    );
    const selectedPassengers = selectedPassengerId
      ? passengerOptions.filter((passenger) => passenger.id === selectedPassengerId)
      : passengerOptions.slice(0, 1);

    const retrieveConnections = retrieveOrderDetails?.connections || [];
    const retrieveDataListFlights = retrieveOrderDetails?.dataList?.flights || {};
    const retrieveDataListAirlines = retrieveOrderDetails?.response?.dataList?.airline || {};
    // Include flights from every bound so the segment dropdown offers all bounds, not just the clicked one
    const retrieveBoundFlights: BoundSegment[] = retrieveConnections.flatMap((connection: any, boundIndex: number) =>
      (connection.flights || []).map((flight: any) => {
        const flightData = retrieveDataListFlights?.[flight.id] || {};
        return {
          flightId: String(flight.id || ''),
          boundIndex,
          origin: flightData.departure?.locationCode || '',
          destination: flightData.arrival?.locationCode || '',
          label: `${flightData.departure?.locationCode || ''}-${flightData.arrival?.locationCode || ''}`,
          operatingAirlineCode: flightData.marketingAirlineCode || '',
          operatingAirline: retrieveDataListAirlines[flightData.marketingAirlineCode || ''] || '',
        };
      }),
    );

    // Include flights from every bound so the segment dropdown offers all bounds, not just the clicked one
    const orderBoundFlights: BoundSegment[] = connections.flatMap((connection: any, boundIndex: number) =>
      (connection.flightTab || []).map((segment: any) => ({
        flightId: String(segment?.flight?.id || ''),
        boundIndex,
        origin: segment.departureAirportCode || '',
        destination: segment.arrivalCode || '',
        label: `${segment.departureAirportCode || ''}-${segment.arrivalCode || ''}`,
        operatingAirlineCode: segment?.flight?.airlineCode || '',
        operatingAirline: retrieveDataListAirlines[segment?.flight?.airlineCode || ''] || segment?.flight?.airlineCode || '',
      })),
    );

    const flightOptions = moveFlightSelectedFirst(
      retrieveBoundFlights.length ? retrieveBoundFlights : orderBoundFlights,
      selectedFlightId,
    );
    const selectedFlightDetails = selectedFlightId
      ? flightOptions.filter((flight) => flight.flightId === selectedFlightId)
      : flightOptions.slice(0, 1);

    return {
      passengerOptions,
      selectedPassengers,
      flightOptions,
      selectedFlightDetails,
      initialSelectedPassengerId: selectedPassengers[0]?.id ?? null,
    };
  }, [connections, flightId, passengersRecord, retrieveOrderDetails, seatSelectionContext]);

  // Baggage and other bound-level services store flightId='*' in the inventory.
  // getFilteredServiceList filters by flightKey = `${flightId}__${boundIndex}`, so we must
  // pass a bound-level entry { flightId: '*' } for bound-level service types; otherwise the
  // key '*__X' will never appear in the set built from segment-level flightDetails and no
  // services will be returned.
  const effectiveFlightDetails = useMemo((): BoundSegment[] => {
    if (!effectiveManageOrderFlow) return seatSeedContext.selectedFlightDetails;
    const level = serviceCatalogue?.serviceTypeLevelMap?.[resolvedServiceType];
    if (level === 'Bound') {
      const boundIndex = seatSeedContext.selectedFlightDetails[0]?.boundIndex ?? seatSelectionContext?.boundIndex ?? 0;
      return [{
        flightId: '*',
        boundIndex,
        origin: seatSeedContext.selectedFlightDetails[0]?.origin ?? '',
        destination: seatSeedContext.selectedFlightDetails[0]?.destination ?? '',
        label: seatSeedContext.selectedFlightDetails[0]?.label ?? '',
        operatingAirlineCode: seatSeedContext.selectedFlightDetails[0]?.operatingAirlineCode ?? '',
        operatingAirline: seatSeedContext.selectedFlightDetails[0]?.operatingAirline ?? '',
      }];
    }
    return seatSeedContext.selectedFlightDetails;
  }, [
    effectiveManageOrderFlow,
    resolvedServiceType,
    serviceCatalogue?.serviceTypeLevelMap,
    seatSeedContext.selectedFlightDetails,
    seatSelectionContext?.boundIndex,
  ]);

  

  const summaryRows = useMemo(() => {
    const rows = retrieveOrderDetails
      ? mapRetrieveOrderToDisplayRows(retrieveOrderDetails)
      : mapOrderConfirmationToDisplayRows(orderConfirmation)
    return flightId ? rows.filter((r) => r.flightId === flightId) : rows
  }, [retrieveOrderDetails, orderConfirmation, flightId])
  
  // Check if there are services to pre-select in manage order flow
  const hasPreSelectableServices = (orderConfirmation?.servicesTab?.services?.length ?? 0) > 0;
  
  // Show loading screen while:
  // 1. In a service mode (meals/bags/extras) and catalogue is still loading
  // 2. In a service mode (meals/bags/extras) and storedServices has not been initialized yet
  // 3. In manage order direct click (autoSelectedServiceMode set) while catalogue loads or services initialize
  // 4. In manage order with pre-selectable services but no explicit serviceMode (direct tab click)
  //    (prevents Ancillary from rendering before pre-selection is ready)
  // NOTE: For seats or no service mode, skip the loading gate entirely — seats follow the previous flow
  const needsPreSelection = !!(seatSelectionContext?.serviceMode && seatSelectionContext.serviceMode !== 'seats') || !!autoSelectedServiceMode || (effectiveManageOrderFlow && hasPreSelectableServices && !seatSelectionContext?.serviceMode);
  const ancillarySection = effectiveManageOrderFlow && needsPreSelection && (isLoading || !hasInitializedServices) ? (
    <ServicesLoading />
  ) : (
    <Ancillary
      key={ancillaryKey}
      renderImmediately={effectiveManageOrderFlow}
      initialFilters={{
        serviceType: resolvedServiceType,
        passengers: seatSeedContext.selectedPassengers,
        flightDetails: effectiveFlightDetails,
        serviceCategory: '',
      }}
      initialPassengerOptions={seatSeedContext.passengerOptions}
      initialFlightOptions={seatSeedContext.flightOptions}
      initialSelectedPassengerId={seatSeedContext.initialSelectedPassengerId}
      paymentStatus={effectiveManageOrderFlow ? (retrieveOrderDetails as any)?.response?.paymentStatus : undefined}
    />
  );
  
  
  // Manage order flow: show only Ancillary component
  if (effectiveManageOrderFlow) {
    return (
      <>
        <Toaster
          variant="error"
          content={toasterMessage}
          showToaster={showToaster}
          onClose={() => { setShowToaster(false); setToasterMessage(''); }}
        />
        <div className={styles.container}>
          {ancillarySection}
        </div>
      </>
    );
  }

  // Create order flow: show only SummaryList component
  return (
    <div className={styles.container}>
        <div className={styles.emptyState}>
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={UI_KEY_Translation.features.createOrder}
            componentUI_ID={UI_KEY_Translation.components.orderConfirmationServiceSummary}
            defaultVisible={true}
            defaultEnable={true}
          >
            <SummaryList rows={summaryRows} showCheckbox={false} showActions={false} />
          </ComponentVisibilityWrapper>
        </div>
      </div>
  );
};

export default Services;