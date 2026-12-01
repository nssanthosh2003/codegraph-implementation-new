import { useState, useCallback } from 'react';
import { usePassengers as usePassengerStorePassengers } from '@/modules/prime-booking/components/passengers-details/store/passenger.store';
import { usePassengers as useGlobalPassengers, useGlobalStore as useNewGlobalStore } from '@/common/store/store/globalStore';
import { fareNoteService } from '@/shared/services/fareNote';
import type { FareNoteResult, FareBound } from '@/shared/services/fareNote';

export interface PassengerTab {
  id: string;
  label: string;
}

export interface BoundTab {
  key: 'outbound' | 'inbound';
  label: string;
}

const PTC_LABEL: Record<string, string> = {
  ADT: 'Adult',
  CHD: 'Child',
  INF: 'Infant',
  YTH: 'Youth',
  INS: 'Infant with Seat',
};

function buildPassengerTabsFromResult(
  result: FareNoteResult,
  storePassengers: { id: string; personalDetails?: { firstName?: string; lastName?: string } }[]
): PassengerTab[] {
  const travelerMap = result.dataLists?.traveler ?? {};
  const typeCounts: Record<string, number> = {};
  return result.data.response.map(({ travellerID }) => {
    const ptc = travelerMap[travellerID]?.passengerTypeCode ?? 'PAX';
    typeCounts[ptc] = (typeCounts[ptc] ?? 0) + 1;
    const storePax = storePassengers.find((p) => p.id === travellerID);
    const firstName = storePax?.personalDetails?.firstName?.trim();
    const lastName = storePax?.personalDetails?.lastName?.trim();
    const name = firstName || lastName ? `${firstName ?? ''} ${lastName ?? ''}`.trim() : null;
    const label = name ?? `${PTC_LABEL[ptc] ?? ptc} ${typeCounts[ptc]}`;
    return { id: travellerID, label };
  });
}

export function useFareNote() {
  const [fareNoteResult, setFareNoteResult] = useState<FareNoteResult | null>(null);
  const [passengerTabs, setPassengerTabs] = useState<PassengerTab[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const passengerStorePassengers = usePassengerStorePassengers();
  const globalPassengers = useGlobalPassengers();

  const storePassengers =
    passengerStorePassengers.length > 0
      ? passengerStorePassengers
      : globalPassengers.map((p) => ({
          ...p,
          passengerType: p.passengerType ?? (p as any).passengerTypeCode,
        }));

  const fetchFareNote = useCallback(async () => {
    const { checkoutId } = useNewGlobalStore.getState();

    if (!checkoutId) {
      setError('Checkout ID is missing.');
      return;
    }

    const travellerIds = storePassengers.map((p) => p.id).filter(Boolean) as string[];

    setIsLoading(true);
    setError(undefined);

    try {
      const result = await fareNoteService.getFareNote({ params: { traveller: travellerIds, lastName: null }, checkoutId });
      setFareNoteResult(result);
      setPassengerTabs(buildPassengerTabsFromResult(result, storePassengers));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load fare notes.');
    } finally {
      setIsLoading(false);
    }
  }, [storePassengers]);

  const getBoundTabs = (travellerId: string): BoundTab[] => {
    const traveller = fareNoteResult?.data.response.find((r) => r.travellerID === travellerId);
    if (!traveller) return [];
    const tabs: BoundTab[] = [];
    if (traveller.fareRules.outbound) {
      const { origin, destination } = traveller.fareRules.outbound;
      tabs.push({ key: 'outbound', label: `${origin}-${destination}` });
    }
    if (traveller.fareRules.inbound) {
      const { origin, destination } = traveller.fareRules.inbound;
      tabs.push({ key: 'inbound', label: `${origin}-${destination}` });
    }
    return tabs;
  };

  const getRules = (travellerId: string, boundKey: 'outbound' | 'inbound'): FareBound | null => {
    const traveller = fareNoteResult?.data.response.find((r) => r.travellerID === travellerId);
    return traveller?.fareRules[boundKey] ?? null;
  };

  return {
    fareNoteResult,
    isLoading,
    error,
    fetchFareNote,
    passengerTabs,
    getBoundTabs,
    getRules,
  };
}
