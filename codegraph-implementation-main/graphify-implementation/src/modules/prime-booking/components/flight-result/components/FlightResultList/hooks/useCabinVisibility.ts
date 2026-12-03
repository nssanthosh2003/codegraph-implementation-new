import { useMemo } from 'react'
import { getCabinDisplayNames } from '../../../utils/flightDataProcessors'

interface UseCabinVisibilityProps {
  dataLists: any
  filters: any
  timeWindowFilteredFlights: any[]
  filteredAndSortedFlights: any[]
  priceFilteredFlights: any[]
}

export function useCabinVisibility({
  dataLists,
  filters,
  timeWindowFilteredFlights,
  filteredAndSortedFlights,
  priceFilteredFlights
}: UseCabinVisibilityProps) {
  // Get dynamic cabin display names from FlightFilters model (same as FlightResultBar)
  const cabinDisplayNames = getCabinDisplayNames(dataLists)

  // Dynamic cabin visibility based on FlightFilters model
  const cabinVisibilityMap: Record<string, boolean> = {}

  if (filters.cabin && filters.cabin !== "") {
    // For specific fare type filter - only show that cabin if flights have it
    const flightsWithSelectedFareType = timeWindowFilteredFlights.some((p: any) =>
      p.flightSKUs?.some((s: any) => s.SKUName === filters.cabin)
    );

    if (flightsWithSelectedFareType) {
      const sampleFlight = timeWindowFilteredFlights.find((p: any) =>
        p.flightSKUs?.some((s: any) => s.SKUName === filters.cabin)
      );

      if (sampleFlight) {
        const selectedSKU = sampleFlight.flightSKUs.find((s: any) => s.SKUName === filters.cabin);
        if (selectedSKU) {
          // Get cabin type dynamically using skuDefinition or fallback to cabinClass
          let cabinType = selectedSKU.cabinClass;
          if (dataLists?.skuDefinition?.[selectedSKU.SKUCode]) {
            cabinType = dataLists.skuDefinition[selectedSKU.SKUCode].cabin;
          }

          // Find matching display name from FlightFilters (case-insensitive)
          const matchingDisplayName = cabinDisplayNames.find(name => name.toLowerCase() === cabinType.toLowerCase());
          if (matchingDisplayName) {
            cabinVisibilityMap[matchingDisplayName] = true;
          }
        }
      }
    }
  } else {
    // No fare type filter - show cabins that exist in FlightFilters and have corresponding SKUs
    cabinDisplayNames.forEach(cabinName => {
      const hasFlightsWithCabin = timeWindowFilteredFlights.some((p: any) =>
        p.flightSKUs?.some((s: any) => {
          // First try exact match with cabinClass (case insensitive)
          if (s.cabinClass.toLowerCase() === cabinName.toLowerCase()) {
            return true;
          }

          // Use skuDefinition for accurate mapping if available (case insensitive)
          if (dataLists?.skuDefinition?.[s.SKUCode]) {
            const skuCabin = dataLists.skuDefinition[s.SKUCode].cabin
            if (skuCabin.toLowerCase() === cabinName.toLowerCase()) {
              return true;
            }
          }

          return false;
        })
      );

      cabinVisibilityMap[cabinName] = hasFlightsWithCabin;
    });
  }

  // Calculate visible fare columns based on dynamic cabin names
  const visibleCabinNames = Object.keys(cabinVisibilityMap).filter(name => cabinVisibilityMap[name])
  const visibleFareColumns = visibleCabinNames.length

  // Calculate cabin data for banner
  const bannerCabinData = useMemo(() => {
    const allCabinDisplayNames = getCabinDisplayNames(dataLists)

    // When a fare family filter is active, only show the column for that specific cabin
    if (filters.cabin && filters.cabin !== '') {
      // Find the cabin type for the selected fare family
      let matchedCabinDisplayName: string | null = null

      for (const flight of filteredAndSortedFlights) {
        const matchedSKU = flight.flightSKUs?.find((sku: any) => sku.SKUName === filters.cabin)
        if (matchedSKU) {
          let cabinType = matchedSKU.cabinClass
          if (dataLists?.skuDefinition?.[matchedSKU.SKUCode]) {
            cabinType = dataLists.skuDefinition[matchedSKU.SKUCode].cabin
          }
          matchedCabinDisplayName = allCabinDisplayNames.find(
            name => name.toLowerCase() === cabinType.toLowerCase()
          ) ?? cabinType
          break
        }
      }

      const cabinDisplayNames = matchedCabinDisplayName ? [matchedCabinDisplayName] : []
      return {
        cabinDisplayNames,
        priceRangeCabinDisplayNames: cabinDisplayNames
      }
    }

    // No fare family filter — show only cabins that have flights after all filters
    const visibleNames = allCabinDisplayNames.filter(cabinName =>
      priceFilteredFlights.some((p: any) =>
        p.flightSKUs?.some((s: any) => {
          if (s.cabinClass?.toLowerCase() === cabinName.toLowerCase()) return true
          if (dataLists?.skuDefinition?.[s.SKUCode]) {
            return dataLists.skuDefinition[s.SKUCode].cabin?.toLowerCase() === cabinName.toLowerCase()
          }
          return false
        })
      )
    )
    return {
      cabinDisplayNames: visibleNames,
      priceRangeCabinDisplayNames: visibleNames
    }
  }, [filteredAndSortedFlights, filters.cabin, dataLists, priceFilteredFlights])

  return {
    cabinDisplayNames,
    cabinVisibilityMap,
    visibleCabinNames,
    visibleFareColumns,
    bannerCabinData
  }
}
