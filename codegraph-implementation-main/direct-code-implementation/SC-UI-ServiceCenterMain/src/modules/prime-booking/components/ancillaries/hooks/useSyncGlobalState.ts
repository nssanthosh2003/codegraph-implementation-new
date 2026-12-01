import { Dispatch, useEffect } from 'react';
import { AncillaryFilters, AncillaryState, Service, ServiceCatalogue } from '../models/service-catalogue.model';
import { Action } from '../Ancillary.types';

interface UseSyncGlobalStateProps {
  dispatch: Dispatch<Action>;
  ancillaryInitialState: AncillaryState;
  storedServices: Service[];
  enabled?: boolean;
}

export function useSyncGlobalState({
  dispatch,
  ancillaryInitialState,
  storedServices,
  enabled = true,
}: UseSyncGlobalStateProps) {

  // Used to keep the reducer in sync with store
  useEffect(() => {
    if (!enabled) return;
      dispatch({ type: "UPDATE_FILTERS", payload: ancillaryInitialState.filters });
  }, [ancillaryInitialState.filters, dispatch, enabled]);

  // To keep the selected services in sync with the ancillary store changes
  useEffect(() => {
    if (!enabled) return;
    dispatch({ type: "SET_SELECTED_SERVICES", payload: storedServices });
  }, [storedServices, dispatch, enabled]);

}