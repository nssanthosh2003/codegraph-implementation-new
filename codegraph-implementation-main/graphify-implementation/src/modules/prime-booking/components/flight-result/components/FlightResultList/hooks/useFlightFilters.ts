import { useMemo } from 'react'

interface UseFlightFiltersProps {
  filteredAndSortedFlights: any[]
  filters: any
  flightsData: any
}

export function useFlightFilters({
  filteredAndSortedFlights,
  filters,
  flightsData
}: UseFlightFiltersProps) {
  // Apply stops filter to the flights before displaying
  const stopsFilteredFlights = useMemo(() => {
    if (!filters.stops || filters.stops === "") {
      return filteredAndSortedFlights
    }

    const filtered = filteredAndSortedFlights.filter((product: any) => {
      if (!product.segments || product.segments.length === 0) return false

      const segmentCount = product.segments.length
      const stopsCount = segmentCount - 1 // segments - 1 = stops

      // Handle numeric values first (most common case from our dropdown: "0", "1", "2")
      if (!isNaN(Number(filters.stops))) {
        const expectedStops = Number(filters.stops)

        if (expectedStops === 2) {
          // "2+ stops" case - show flights with 2 or more stops
          return stopsCount >= 2
        } else {
          // Exact match for 0 or 1 stops
          return stopsCount === expectedStops
        }
      }

      // Handle string values (fallback - shouldn't be needed with our dropdown)
      const filterLower = filters.stops.toLowerCase()

      if (filterLower.includes('non') || filterLower.includes('direct')) {
        // Non-stop or direct flight
        return stopsCount === 0
      } else if (filterLower.includes('1') && filterLower.includes('stop')) {
        // 1 stop flight
        return stopsCount === 1
      } else if (filterLower.includes('2') && (filterLower.includes('stop') || filterLower.includes('+'))) {
        // 2+ stops flight
        return stopsCount >= 2
      }

      // Unknown filter format - include flight
      return true
    })

    return filtered
  }, [filteredAndSortedFlights, filters.stops])

  // Use the already filtered flights from FlightResults.tsx - no need to re-apply time window filtering
  const timeWindowFilteredFlights = stopsFilteredFlights

  // Apply duration filter after time window filter
  const durationFilteredFlights = useMemo(() => {
    if (!filters.duration || filters.duration === "") {
      return timeWindowFilteredFlights
    }

    const filtered = timeWindowFilteredFlights.filter((product: any) => {
      if (!product.duration) return false

      // Convert duration from seconds to hours
      const durationHours = product.duration / 3600

      // Parse duration filter to extract range
      const durationLower = filters.duration.toLowerCase()

      // Handle common duration patterns
      if (durationLower.includes('short') || durationLower.includes('under') || durationLower.includes('< 6')) {
        // Short flights: under 6 hours
        return durationHours < 6
      } else if (durationLower.includes('medium') || (durationLower.includes('6') && durationLower.includes('12'))) {
        // Medium flights: 6-12 hours
        return durationHours >= 6 && durationHours < 12
      } else if (durationLower.includes('long') || durationLower.includes('over') || durationLower.includes('> 12')) {
        // Long flights: over 12 hours
        return durationHours >= 12
      } else {
        // Try to parse time ranges like "0-360" (minutes) or "6-12" (hours)
        const rangeMatch = durationLower.match(/(\d+)\s*[-–]\s*(\d+)/)
        if (rangeMatch) {
          const min = parseInt(rangeMatch[1])
          const max = parseInt(rangeMatch[2])

          // Determine if the values are in minutes or hours based on magnitude
          if (max > 24) {
            // Likely minutes
            const durationMinutes = product.duration / 60
            return durationMinutes >= min && durationMinutes <= max
          } else {
            // Likely hours
            return durationHours >= min && durationHours <= max
          }
        }

        // Try to parse single values like "360" (minutes) or specific hour values
        const singleValueMatch = durationLower.match(/(\d+)/)
        if (singleValueMatch) {
          const value = parseInt(singleValueMatch[1])

          if (value > 24) {
            // Likely a maximum duration in minutes
            const durationMinutes = product.duration / 60
            return durationMinutes <= value
          } else {
            // Likely a maximum duration in hours
            return durationHours <= value
          }
        }
      }

      // Unknown filter format - include flight
      return true
    })

    // Sort filtered flights by departure time in ascending order
    const sortedFiltered = filtered.sort((a: any, b: any) => {
      const flightA = flightsData[a.segments[0].flightId]
      const flightB = flightsData[b.segments[0].flightId]

      if (!flightA?.departure?.dateTime || !flightB?.departure?.dateTime) return 0

      const timeA = new Date(flightA.departure.dateTime).getTime()
      const timeB = new Date(flightB.departure.dateTime).getTime()

      return timeA - timeB
    })

    return sortedFiltered
  }, [timeWindowFilteredFlights, filters.duration, flightsData])

  const priceFilteredFlights = useMemo(() => {
    if (!filters.price || filters.price === "") {
      return durationFilteredFlights
    }

    const filtered = durationFilteredFlights.map((product: any) => {
      if (!product.flightSKUs || !Array.isArray(product.flightSKUs)) {
        return product;
      }

      // Helper function to check if a SKU's price is within range
      const isSkuInPriceRange = (sku: any, min?: number, max?: number, exactPrice?: number): boolean => {
        if (!sku.prices || !sku.prices.unitPrices || !Array.isArray(sku.prices.unitPrices)) {
          return false;
        }

        return sku.prices.unitPrices.some((unitPrice: any) => {
          if (unitPrice.prices) {
            const price = unitPrice.prices.totalAmount;
            if (!price) return false;

            if (exactPrice !== undefined) {
              return price === exactPrice;
            } else if (min !== undefined && max !== undefined) {
              return price >= min && price <= max;
            }
          }
          return false;
        });
      };

      let hasAtLeastOneInRange = false;

      // Mark each SKU with price range compliance but keep all SKUs
      const skusWithFlags = product.flightSKUs.map((sku: any) => {
        let withinRange = false;

        // Handle API-driven price ranges
        if (filters.price.includes('-')) {
          const numbers = filters.price.match(/[\d,]+/g);
          if (numbers && numbers.length >= 2) {
            const min = parseInt(numbers[0].replace(/,/g, ''));
            const max = parseInt(numbers[1].replace(/,/g, ''));
            withinRange = isSkuInPriceRange(sku, min, max);
          }
        } else {
          // Handle exact price match
          const exactPrice = Number(filters.price);
          if (!isNaN(exactPrice)) {
            withinRange = isSkuInPriceRange(sku, undefined, undefined, exactPrice);
          }
        }

        if (withinRange) {
          hasAtLeastOneInRange = true;
        }

        return {
          ...sku,
          _withinPriceRange: withinRange
        };
      });

      // Only include flight if it has at least one SKU within range, but keep all SKUs
      if (hasAtLeastOneInRange) {
        return {
          ...product,
          flightSKUs: skusWithFlags
        };
      }

      return null;
    }).filter(Boolean);

    return filtered
  }, [durationFilteredFlights, filters.price])

  return {
    stopsFilteredFlights,
    timeWindowFilteredFlights,
    durationFilteredFlights,
    priceFilteredFlights
  }
}
