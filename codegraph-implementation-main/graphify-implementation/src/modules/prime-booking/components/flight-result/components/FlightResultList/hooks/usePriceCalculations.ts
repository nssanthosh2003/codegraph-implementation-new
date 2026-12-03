import {
  calculateLowestPrices,
  calculateLowestPricesByCabinClass
} from '../../../utils/flightPriceCalculators'
import {
  calculateCabinClassPriceRange,
  calculateLowestFares
} from '../../../utils/functions'

interface UsePriceCalculationsProps {
  timeWindowFilteredFlights: any[]
  durationFilteredFlights: any[]
}

export function usePriceCalculations({
  timeWindowFilteredFlights,
  durationFilteredFlights
}: UsePriceCalculationsProps) {
  const lowestPrices = calculateLowestPrices(timeWindowFilteredFlights)

  // Get the lowest prices per cabin class
  const lowestPricesByCabinClass = calculateLowestPricesByCabinClass(durationFilteredFlights)

  // Calculate price ranges for each cabin class (using time window filtered flights)
  const economyPriceRange = calculateCabinClassPriceRange(timeWindowFilteredFlights, 'eco')
  const businessPriceRange = calculateCabinClassPriceRange(timeWindowFilteredFlights, 'business')
  const firstClassPriceRange = calculateCabinClassPriceRange(timeWindowFilteredFlights, 'first')

  // Calculate lowest fares across all classes (using time window filtered flights)
  const lowestFares = calculateLowestFares(timeWindowFilteredFlights)

  return {
    lowestPrices,
    lowestPricesByCabinClass,
    economyPriceRange,
    businessPriceRange,
    firstClassPriceRange,
    lowestFares
  }
}
