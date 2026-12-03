import { useEffect, useRef } from 'react';
import { useAncillaryStore } from '../store/ancillary.store';
import { useGlobalStore } from '@/common/store/store/globalStore';
import type { AncillaryState, Service } from '../models/service-catalogue.model';
import type { Action } from '../Ancillary.types';

interface UseManageOrderServiceSyncProps {
  renderImmediately: boolean;
  inEditMode: boolean;
  ancillaryInitialState: { filters: any };
  state: AncillaryState;
  dispatch: React.Dispatch<Action>;
  setInEditMode: (value: boolean) => void;
  serviceCatalogue: any;
  storedServices: Service[];
  pendingAdditionServices: Service[];
}

export const useManageOrderServiceSync = ({
  renderImmediately,
  inEditMode,
  ancillaryInitialState,
  state,
  dispatch,
  setInEditMode,
  serviceCatalogue,
  storedServices,
  pendingAdditionServices,
}: UseManageOrderServiceSyncProps) => {
  const previousPendingServiceKeysRef = useRef<Set<string>>(new Set());
  const editContextServiceTypeRef = useRef<string | null>(null);

  useEffect(() => {
    if (!renderImmediately) return;

    if (!inEditMode) {
      editContextServiceTypeRef.current = null;
      return;
    }

    const { ancillaryInitialState: latestAncillaryState } = useAncillaryStore.getState();
    dispatch({ type: 'UPDATE_FILTERS', payload: latestAncillaryState.filters });
    editContextServiceTypeRef.current = latestAncillaryState.filters.serviceType ?? null;
  }, [renderImmediately, inEditMode, ancillaryInitialState, dispatch]);

  useEffect(() => {
    if (!renderImmediately) return;
    if (editContextServiceTypeRef.current === null) return;
    if (!state.filters.serviceType) return;
    if (state.filters.serviceType === editContextServiceTypeRef.current) return;

    setInEditMode(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    useGlobalStore.setState({ UpdateSeatFlightId: null as any });
  }, [renderImmediately, state.filters.serviceType, setInEditMode]);

  useEffect(() => {
    if (!renderImmediately) return;

    const selectedPassengers = state.filters.passengers || [];
    const selectedFlights = state.filters.flightDetails || [];
    const serviceType = state.filters.serviceType;

    if (selectedPassengers.length === 0 || selectedFlights.length === 0 || !serviceType) {
      return;
    }

    const passengerIds = new Set(selectedPassengers.map((p: any) => p.id));
    const flightIds = new Set(selectedFlights.map((f: any) => f.flightId));
    const boundIndices = new Set(selectedFlights.map((f: any) => f.boundIndex));

    // The catalogue is refetched on every (re)mount of the Seats & Services tab, so ids held in
    // the stores may not exist in the current inventory. Re-point such services to the
    // equivalent inventory entry (same type/code/passenger/flight/bound) so they render as selected.
    const inventory: Service[] = serviceCatalogue?.serviceInventory ?? [];
    const toCurrentInventory = (service: Service): Service => {
      if (inventory.length === 0 || service.code == null) return service;
      const exact = inventory.some(
        (e) =>
          e.id === service.id &&
          e.passengerId === service.passengerId &&
          e.flightId === service.flightId,
      );
      if (exact) return service;
      const equivalent = inventory.find(
        (e) =>
          e.type === service.type &&
          e.code === service.code &&
          e.passengerId === service.passengerId &&
          e.flightId === service.flightId &&
          e.boundIndex === service.boundIndex,
      );
      return equivalent ? { ...service, id: equivalent.id } : service;
    };

    const matchingStoredServices = storedServices.filter((service: Service) => {
      if (service.type !== serviceType) return false;
      if (!passengerIds.has(service.passengerId)) return false;

      const level = serviceCatalogue?.serviceTypeLevelMap?.[service.type];
      if (level === 'Segment') {
        return flightIds.has(service.flightId);
      }
      if (level === 'Bound') {
        return service.flightId === '*' && boundIndices.has(service.boundIndex);
      }
      return false;
    }).map(toCurrentInventory);

    const matchingPendingServices = pendingAdditionServices.filter((service: Service) => {
      if (service.type !== serviceType) return false;
      if (!passengerIds.has(service.passengerId)) return false;

      const level = serviceCatalogue?.serviceTypeLevelMap?.[service.type];
      if (level === 'Segment') {
        return flightIds.has(service.flightId);
      }
      if (level === 'Bound') {
        return service.flightId === '*' && boundIndices.has(service.boundIndex);
      }
      return false;
    }).map(toCurrentInventory);

    const toKeys = (list: Service[]) =>
      list.flatMap((s: Service) => [
        `${s.id}__${s.passengerId}__${s.flightId}`,
        `${toCurrentInventory(s).id}__${s.passengerId}__${s.flightId}`,
      ]);
    const storedServiceIds = new Set(toKeys(storedServices));
    const pendingServiceIds = new Set(toKeys(pendingAdditionServices));
    const removedPendingServiceIds = new Set(
      [...previousPendingServiceKeysRef.current].filter((key) => !pendingServiceIds.has(key)),
    );

    const preservedSelections = state.selectedServices.filter((service: Service) => {
      const compositeKey = `${service.id}__${service.passengerId}__${service.flightId}`;
      if (storedServiceIds.has(compositeKey)) return false;
      if (pendingServiceIds.has(compositeKey)) return false;
      if (removedPendingServiceIds.has(compositeKey)) return false;
      return true;
    });

    const combined = [
      ...preservedSelections,
      ...matchingStoredServices,
      ...matchingPendingServices,
    ];

    const deduped = Array.from(
      new Map(
        combined.map((service: Service) => [
          `${service.id}__${service.passengerId}__${service.flightId}`,
          service,
        ]),
      ).values(),
    );

    previousPendingServiceKeysRef.current = pendingServiceIds;
    dispatch({ type: 'SET_SELECTED_SERVICES', payload: deduped });
  }, [
    renderImmediately,
    state.filters.passengers,
    state.filters.flightDetails,
    state.filters.serviceType,
    storedServices,
    pendingAdditionServices,
    serviceCatalogue?.serviceTypeLevelMap,
    serviceCatalogue?.serviceInventory,
    dispatch,
  ]);

  return {
    previousPendingServiceKeysRef,
  };
};
