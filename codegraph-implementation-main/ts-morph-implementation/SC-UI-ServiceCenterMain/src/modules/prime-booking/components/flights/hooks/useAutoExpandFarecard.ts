import { useEffect } from 'react';
import { Connection } from '../models/FlightResultLists/flightData.models';
import { getCabinColumns } from '../utils';

/**
 * Custom hook to auto-expand farecard for selected flight when connection changes
 */
export const useAutoExpandFarecard = (
  liveConnections: Connection[],
  activeIndex: number,
  expandedRow: number | null,
  expandedColumn: number | null,
  setExpandedRow: (row: number | null) => void,
  setExpandedColumn: (column: number | null) => void,
  setSelectionPerConnection: React.Dispatch<React.SetStateAction<Record<number, { skuId: string; row: number; column: number }>>>
) => {
  useEffect(() => {
    const currentConn = liveConnections[activeIndex];
    if (!currentConn) return;

    const hasSelectedFlight = currentConn.selectedFlightId && currentConn.selectedFlightId.length > 0;
    if (!hasSelectedFlight) {
      setExpandedRow(null);
      setExpandedColumn(null);
      return;
    }

    const lastSelection = currentConn.selectedFlightId[currentConn.selectedFlightId.length - 1];
    const selectedSkuId = lastSelection?.FlightIdSlected;
    if (!selectedSkuId) return;

    const originalFlightIndex = currentConn.response?.findIndex((flight: any) => {
      return flight.cabins?.some((cabin: any) =>
        cabin.flightSKUs?.some((sku: any) => sku.SKUId === selectedSkuId)
      );
    });

    if (originalFlightIndex === undefined || originalFlightIndex === -1) return;

    const flight = currentConn.response[originalFlightIndex];
    const cabinColumns = getCabinColumns(currentConn);
    let columnIndex = -1;

    for (let i = 0; i < flight.cabins?.length; i++) {
      const cabin = flight.cabins[i];
      const hasSku = cabin.flightSKUs?.some((sku: any) => sku.SKUId === selectedSkuId);
      if (hasSku) {
        columnIndex = cabinColumns.indexOf(cabin.cabinClass);
        break;
      }
    }

    if (columnIndex === -1) return;

    if (expandedRow !== originalFlightIndex || expandedColumn !== columnIndex) {
      setExpandedRow(originalFlightIndex);
      setExpandedColumn(columnIndex);
    }

    setSelectionPerConnection(prev => ({
      ...prev,
      [activeIndex]: { skuId: selectedSkuId, row: originalFlightIndex, column: columnIndex }
    }));
  }, [activeIndex, liveConnections]);
};
