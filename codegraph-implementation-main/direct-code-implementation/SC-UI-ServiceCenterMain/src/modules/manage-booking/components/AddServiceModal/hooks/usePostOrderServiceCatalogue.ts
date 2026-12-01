import { useState, useEffect } from 'react';
import type { PostOrderAvailableService, PostOrderServiceFilterMode } from '@/shared/services/postOrderService';
import { getPostOrderServiceCatalogue } from '@/shared/services/postOrderService';
import { useGlobalStore } from '@/common/store/store/globalStore';
import { buildOrderMetadataFromRetrieveOrder } from '@/shared/services/postOrderService/orderMetaMapper';

interface UsePostOrderServiceCatalogueResult {
  availableServices: PostOrderAvailableService[];
  isLoading: boolean;
  error: string | null;
}

export function usePostOrderServiceCatalogue(
  orderId: string,
  passengerId: string,
  flightId: string,
  boundIndex: number,
  selectedRoute: string | undefined,
  mode: PostOrderServiceFilterMode,
  isOpen: boolean
): UsePostOrderServiceCatalogueResult {
  const [availableServices, setAvailableServices] = useState<PostOrderAvailableService[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const retrieveOrderDetails = useGlobalStore((s) => s.retrieveOrderDetails);

  useEffect(() => {
    if (!isOpen || !orderId || !passengerId || (!flightId && !selectedRoute)) return;

    let cancelled = false;

    setIsLoading(true);
    setError(null);

    const orderMeta = buildOrderMetadataFromRetrieveOrder(retrieveOrderDetails);

    getPostOrderServiceCatalogue(orderId, passengerId, flightId, boundIndex, selectedRoute, mode, undefined, orderMeta)
      .then((services) => {
        if (!cancelled) setAvailableServices(services);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load services');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, orderId, passengerId, flightId, boundIndex, selectedRoute, mode, retrieveOrderDetails]);

  return { availableServices, isLoading, error };
}
