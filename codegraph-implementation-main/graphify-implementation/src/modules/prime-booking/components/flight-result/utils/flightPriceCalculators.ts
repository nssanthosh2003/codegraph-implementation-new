// Flight price calculation utility functions
// Functions for calculating lowest prices, price ranges, and fare analysis

/**
 * Calculate the LOWEST price per cabin class independently - ONLY PAX1 (Adult) prices
 */
export const calculateLowestPricesByCabinClass = (durationFilteredFlights: any[]) => {
  if (!durationFilteredFlights || !Array.isArray(durationFilteredFlights)) {
    return {
      economy: null,
      business: null,
      firstClass: null,
      premiumEconomy: null
    }
  }

  const economyPrices: number[] = []
  const businessPrices: number[] = []
  const firstClassPrices: number[] = []
  const premiumEconomyPrices: number[] = []
  
  // Collect PAX1 (adult) prices for each cabin class separately
  durationFilteredFlights.forEach((product: any) => {
    if (product.flightSKUs) {
      product.flightSKUs.forEach((sku: any) => {
        if (sku.prices && sku.prices.unitPrices && Array.isArray(sku.prices.unitPrices)) {
          sku.prices.unitPrices.forEach((unitPrice: any) => {
            // Only include PAX1 (adult) prices
            if (unitPrice.paxID) {
              const paxIds = Array.isArray(unitPrice.paxID) ? unitPrice.paxID : [unitPrice.paxID];
              // Only use PAX1 prices
              if (paxIds.some((id: string) => id === 'PAX1' || id.startsWith('ADT'))) {
                const price = unitPrice.prices?.totalAmount || unitPrice.prices?.baseAmount || unitPrice.prices?.totalFair;
                if (price && !isNaN(price) && price > 0) {
                  // Sort by cabin class
                  if (sku.cabinClass === 'Economy') {
                    economyPrices.push(Number(price));
                  } else if (sku.cabinClass === 'Business') {
                    businessPrices.push(Number(price));
                  } else if (sku.cabinClass === 'First Class' || sku.SKUCode === 'FIRSTMERC') {
                    firstClassPrices.push(Number(price));
                  }
                  else if (sku.cabinClass === 'Premium Economy'){
                    premiumEconomyPrices.push(Number(price));
                  }
                }
              }
            }
          })
        }
      })
    }
  })
  
  // Find the lowest price for each cabin class
  const lowestEconomyPrice = economyPrices.length > 0 ? Math.min(...economyPrices) : null
  const lowestBusinessPrice = businessPrices.length > 0 ? Math.min(...businessPrices) : null
  const lowestFirstClassPrice = firstClassPrices.length > 0 ? Math.min(...firstClassPrices) : null    
  const lowestPremiumEconomy = premiumEconomyPrices.length > 0 ? Math.min(...premiumEconomyPrices) : null    
  
  return {
    economy: lowestEconomyPrice,
    business: lowestBusinessPrice,
    firstClass: lowestFirstClassPrice,
    premiumEconomy: lowestPremiumEconomy
  }
}

/**
 * Calculate lowest prices for highlighting (using time window filtered flights)
 */
export const calculateLowestPrices = (timeWindowFilteredFlights: any[]) => {
  if (!timeWindowFilteredFlights || !Array.isArray(timeWindowFilteredFlights)) {
    return {
      economy: null,
      business: null,
      firstClass: null,
      economyAllSame: false,
      businessAllSame: false,
      firstClassAllSame: false
    }
  }

  const economyPrices = timeWindowFilteredFlights
    .map((p: any) => p.flightSKUs?.find((s: any) => s.cabinClass === "eco")?.prices?.unitPrices?.[0]?.prices)
    .filter(Boolean)
    .map((prices: any) => prices.totalAmount || prices.totalFair || prices.baseAmount)
    .filter((price: number) => price > 0)

  const businessPrices = timeWindowFilteredFlights
    .map((p: any) => p.flightSKUs?.find((s: any) => s.cabinClass === "business")?.prices?.unitPrices?.[0]?.prices)
    .filter(Boolean)
    .map((prices: any) => prices.totalAmount || prices.totalFair || prices.baseAmount)
    .filter((price: number) => price > 0)

  const firstClassPrices = timeWindowFilteredFlights
    .map((p: any) => p.flightSKUs?.find((s: any) => s.cabinClass === "first")?.prices?.unitPrices?.[0]?.prices)
    .filter(Boolean)
    .map((prices: any) => prices.totalAmount || prices.totalFair || prices.baseAmount)
    .filter((price: number) => price > 0)

  const economy = economyPrices.length > 0 ? Math.min(...economyPrices) : null
  const business = businessPrices.length > 0 ? Math.min(...businessPrices) : null
  const firstClass = firstClassPrices.length > 0 ? Math.min(...firstClassPrices) : null

  const economyAllSame = economyPrices.length > 0 && economyPrices.every((p: number) => p === economy)
  const businessAllSame = businessPrices.length > 0 && businessPrices.every((p: number) => p === business)
  const firstClassAllSame = firstClassPrices.length > 0 && firstClassPrices.every((p: number) => p === firstClass)

  return {
    economy,
    business,
    firstClass,
    economyAllSame,
    businessAllSame,
    firstClassAllSame
  }
}

/**
 * Get adult-only price range for a specific cabin class
 */
export const getAdultOnlyPriceRange = (product: any, cabinClass: string) => {
  const adultPrices: number[] = [];
  
  if (product.flightSKUs) {
    product.flightSKUs.forEach((sku: any) => {
      const isMatchingCabinClass = cabinClass === 'first' 
        ? (sku.cabinClass === "first" || sku.SKUCode === "FIRSTMERC")
        : sku.cabinClass === cabinClass;
      
      if (isMatchingCabinClass && sku.prices && sku.prices.unitPrices) {
        sku.prices.unitPrices.forEach((unitPrice: any) => {
          if (unitPrice.paxID) {
            const paxIds = Array.isArray(unitPrice.paxID) ? unitPrice.paxID : [unitPrice.paxID];
            // Only use PAX1 prices
            if (paxIds.some((id: string) => id === 'PAX1' || id.startsWith('ADT'))) {
              const totalAmount = unitPrice.prices?.totalAmount || unitPrice.prices?.baseAmount || unitPrice.prices?.totalFair;
              if (totalAmount && !isNaN(totalAmount) && !adultPrices.includes(totalAmount)) {
                adultPrices.push(Number(totalAmount));
              }
            }
          }
        });
      }
    });
  }
  
  return {
    adult: {
      min: adultPrices.length > 0 ? Math.min(...adultPrices) : null,
      max: adultPrices.length > 0 ? Math.max(...adultPrices) : null
    },
    child: {
      min: null,
      max: null
    },
    infant: {
      min: null,
      max: null
    }
  };
};

/**
 * Get local departure minutes helper for time calculations
 */
export const getLocalDepartureMinutes = (product: any, flightsData?: any): number | null => {
  if (!product?.segments?.length) return null
  
  const firstSegment = product.segments[0]
  if (!firstSegment?.flightId) return null
  
  // If flightsData is provided, use it to get the flight details
  if (flightsData) {
    const flight = flightsData[firstSegment.flightId]
    if (!flight?.departure?.dateTime) return null
    
    try {
      const departureTime = new Date(flight.departure.dateTime)
      return departureTime.getHours() * 60 + departureTime.getMinutes()
    } catch (error) {
      return null
    }
  }
  
  // Fallback: try to get departure time directly from segment (for backwards compatibility)
  if (firstSegment.departure) {
    try {
      const departureTime = new Date(firstSegment.departure)
      return departureTime.getHours() * 60 + departureTime.getMinutes()
    } catch (error) {
      return null
    }
  }
  
  return null
};