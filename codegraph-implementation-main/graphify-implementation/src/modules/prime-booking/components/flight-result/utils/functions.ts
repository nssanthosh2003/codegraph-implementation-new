/**
 * Flight Result utility functions for time calculations
 * 
 * Usage Examples:
 * 
 * // Calculate duration between UTC times
 * const duration = calculateFlightDuration("2023-12-01T14:30:00Z", "2023-12-01T18:45:00Z");
 * // Returns: "4:15"
 * 
 * // Format UTC time for display
 * const displayTime = formatTimeFromUTC("2023-12-01T14:30:00Z");
 * // Returns: "14:30" (24-hour format)
 * 
 * // Extract duration from flight data object
 * const flightDuration = extractFlightDuration(flightData);
 * // Returns: "4:15" (formatted duration)
 * 
 * // Format all flight times for UI display
 * const uiTimes = formatFlightTimesForUI(flightData, { format: '12h' });
 * // Returns: { departureTime: "2:30 PM", arrivalTime: "6:45 PM", duration: "4:15" }
 */

/**
 * Calculates total flight duration from UTC departure and arrival times
 * @param departureTimeUTC - Departure time in UTC format (e.g., "2023-12-01T14:30:00Z" or "2023-12-01T14:30:00.000Z")
 * @param arrivalTimeUTC - Arrival time in UTC format (e.g., "2023-12-01T18:45:00Z" or "2023-12-01T18:45:00.000Z")
 * @returns Formatted duration string in HH:MM format (e.g., "4:15")
 */
export function calculateFlightDuration(
  departureTimeUTC: string,
  arrivalTimeUTC: string
): string {
  try {
    // Parse UTC times - handle both Z and .000Z formats
    const departureTime = new Date(departureTimeUTC);
    const arrivalTime = new Date(arrivalTimeUTC);

    // Validate dates
    if (isNaN(departureTime.getTime()) || isNaN(arrivalTime.getTime())) {
      console.warn('Invalid date format provided to calculateFlightDuration');
      return '0:00';
    }

    // Calculate difference in milliseconds
    let durationMs = arrivalTime.getTime() - departureTime.getTime();

    // Handle negative duration (arrival before departure - likely next day crossing)
    if (durationMs < 0) {
      // Add 24 hours to handle date crossing
      durationMs += 24 * 60 * 60 * 1000;
    }

    // Convert to hours and minutes
    const totalMinutes = Math.floor(durationMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    // Format as HH:MM
    return `${hours}:${minutes.toString().padStart(2, '0')}`;

  } catch (error) {
    console.error('Error calculating flight duration:', error);
    return '0:00';
  }
}

/**
 * Calculates total journey duration including layovers for multi-segment flights
 * @param segments - Array of flight segments with departure and arrival times
 * @returns Formatted total journey duration in HH:MM format
 */
export function calculateTotalJourneyDuration(
	segments: Array<{
		departureTime?: string;
		arrivalTime?: string;
		departure?: { dateTime: string };
		arrival?: { dateTime: string };
	}>
): string {
  try {
    if (!segments || segments.length === 0) {
      return '0:00';
    }

    // Get first departure and last arrival - handle different data structures
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    const firstDeparture = firstSegment.departureTime || firstSegment.departure?.dateTime;
    const lastArrival = lastSegment.arrivalTime || lastSegment.arrival?.dateTime;

    if (!firstDeparture || !lastArrival) {
      console.warn('Missing departure or arrival time in segments');
      return '0:00';
    }

    return calculateFlightDuration(firstDeparture, lastArrival);

  } catch (error) {
    console.error('Error calculating total journey duration:', error);
    return '0:00';
  }
}

/**
 * Formats UTC time to local time display (HH:MM)
 * @param utcTimeString - UTC time string (e.g., "2023-12-01T14:30:00Z")
 * @param timezone - Optional timezone (defaults to user's local timezone)
 * @returns Formatted time string in HH:MM format
 */
export function formatTimeFromUTC(
  utcTimeString: string,
  timezone?: string
): string {
  try {
    const date = new Date(utcTimeString);

    if (isNaN(date.getTime())) {
      console.warn('Invalid UTC time format provided to formatTimeFromUTC');
      return '00:00';
    }

    const options: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: timezone
    };

    return date.toLocaleTimeString('en-GB', options);

  } catch (error) {
    console.error('Error formatting time from UTC:', error);
    return '00:00';
  }
}

/**
 * Formats UTC time to 12-hour format with AM/PM
 * @param utcTimeString - UTC time string
 * @param timezone - Optional timezone
 * @returns Formatted time string in HH:MM AM/PM format
 */
export function formatTimeFromUTC12Hour(
  utcTimeString: string,
  timezone?: string
): string {
  try {
    const date = new Date(utcTimeString);

    if (isNaN(date.getTime())) {
      console.warn('Invalid UTC time format provided to formatTimeFromUTC12Hour');
      return '00:00 AM';
    }

    const options: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: timezone
    };

    return date.toLocaleTimeString('en-US', options);

  } catch (error) {
    console.error('Error formatting time from UTC:', error);
    return '00:00 AM';
  }
}

/**
 * Calculates layover duration between two flight segments
 * @param arrivalTimeUTC - Arrival time of first segment in UTC
 * @param departureTimeUTC - Departure time of next segment in UTC
 * @returns Formatted layover duration in HH:MM format
 */
export function calculateLayoverDuration(
	arrivalTimeUTC: string,
	departureTimeUTC: string
): string {
  try {
    const arrivalTime = new Date(arrivalTimeUTC);
    const departureTime = new Date(departureTimeUTC);

    if (isNaN(arrivalTime.getTime()) || isNaN(departureTime.getTime())) {
      console.warn('Invalid date format provided to calculateLayoverDuration');
      return '0:00';
    }

    const layoverMs = departureTime.getTime() - arrivalTime.getTime();

    if (layoverMs < 0) {
      console.warn('Negative layover duration detected');
      return '0:00';
    }

    const totalMinutes = Math.floor(layoverMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${hours}:${minutes.toString().padStart(2, '0')}`;

  } catch (error) {
    console.error('Error calculating layover duration:', error);
    return '0:00';
  }
}

/**
 * Formats layover duration for user-friendly display
 * @param arrivalTimeUTC - Arrival time of first segment in UTC
 * @param departureTimeUTC - Departure time of next segment in UTC
 * @param airportName - Name of the layover airport
 * @returns Formatted layover string (e.g., "3 hr Layover in Helsinki")
 */
export function formatLayoverDisplay(
  arrivalTimeUTC: string,
  departureTimeUTC: string,
  airportName: string
): string {
  try {
    const arrivalTime = new Date(arrivalTimeUTC);
    const departureTime = new Date(departureTimeUTC);

    if (isNaN(arrivalTime.getTime()) || isNaN(departureTime.getTime())) {
      console.warn('Invalid date format provided to formatLayoverDisplay');
      return '';
    }

    const layoverMs = departureTime.getTime() - arrivalTime.getTime();

    if (layoverMs < 0) {
      console.warn('Negative layover duration detected');
      return '';
    }

    const totalMinutes = Math.floor(layoverMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours === 0) {
      return `${minutes} min Layover in ${formatCityName(airportName)}`;
    } else if (minutes === 0) {
      return `${hours} hr Layover in ${formatCityName(airportName)}`;
    } else {
      return `${hours} hr ${minutes} min Layover in ${formatCityName(airportName)}`;
    }

  } catch (error) {
    console.error('Error formatting layover display:', error);
    return '';
  }
}

/**
 * Converts duration in seconds to HH:MM format
 * @param durationSeconds - Duration in seconds
 * @returns Formatted duration string in HH:MM format
 */
export function formatDurationFromSeconds(durationSeconds: number): string {
  try {
    if (typeof durationSeconds !== 'number' || durationSeconds < 0) {
      return '0 hr 0m';
    }

    const hours = Math.floor(durationSeconds / 3600);
    const minutes = Math.floor((durationSeconds % 3600) / 60);

    return `${hours} hr ${minutes}m`;

  } catch (error) {
    console.error('Error formatting duration from seconds:', error);
    return '0 hr 0m';
  }
}

/**
 * Checks if arrival is on the next day compared to departure
 * @param departureDateTime - Departure date time string
 * @param arrivalDateTime - Arrival date time string  
 * @returns true if arrival is on next day
 */
export function isNextDayArrival(departureDateTime: string, arrivalDateTime: string): boolean {
  try {
    const depDate = new Date(departureDateTime);
    const arrDate = new Date(arrivalDateTime);

    // Check if arrival date is different from departure date
    return arrDate.getDate() !== depDate.getDate() ||
      arrDate.getMonth() !== depDate.getMonth() ||
      arrDate.getFullYear() !== depDate.getFullYear();
  } catch (error) {
    console.error('Error checking next day arrival:', error);
    return false;
  }
}

/**
 * Converts duration in minutes to HH:MM format
 * @param durationMinutes - Duration in minutes
 * @returns Formatted duration string in HH:MM format
 */
export function formatDurationFromMinutes(durationMinutes: number): string {
  try {
    if (typeof durationMinutes !== 'number' || durationMinutes < 0) {
      return '0:00';
    }

    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;

    return `${hours}:${minutes.toString().padStart(2, '0')}`;

  } catch (error) {
    console.error('Error formatting duration from minutes:', error);
    return '0:00';
  }
}

/**
 * Parses flight data and extracts formatted duration
 * @param flightData - Flight data object with various possible structures
 * @returns Formatted duration string
 */
export function extractFlightDuration(flightData: any): string {
  try {
    // Handle different possible data structures
    if (flightData.duration) {
      if (typeof flightData.duration === 'number') {
        // Assume seconds if it's a large number, minutes if small
        return flightData.duration > 1000
          ? formatDurationFromSeconds(flightData.duration)
          : formatDurationFromMinutes(flightData.duration);
      }
      if (typeof flightData.duration === 'string') {
        // If it's already formatted, return as is
        if (flightData.duration.includes(':')) {
          return flightData.duration;
        }
        // Try to parse as number
        const numericDuration = parseInt(flightData.duration);
        if (!isNaN(numericDuration)) {
          return formatDurationFromSeconds(numericDuration);
        }
      }
    }

    // Try to calculate from departure and arrival times
    if (flightData.segments && flightData.segments.length > 0) {
      return calculateTotalJourneyDuration(flightData.segments);
    }

    // Try to calculate from direct departure/arrival
    if (flightData.departure && flightData.arrival) {
      const departureTime = flightData.departure.dateTime || flightData.departure;
      const arrivalTime = flightData.arrival.dateTime || flightData.arrival;

      if (departureTime && arrivalTime) {
        return calculateFlightDuration(departureTime, arrivalTime);
      }
    }

    return '0:00';

  } catch (error) {
    console.error('Error extracting flight duration:', error);
    return '0:00';
  }
}

/**
 * Type definitions for flight time data
 */
export interface FlightTimeData {
	departureTime: string; // UTC format
	arrivalTime: string;   // UTC format
	duration?: string;     // Calculated HH:MM format
}

export interface FlightSegment extends FlightTimeData {
	flightNumber?: string;
	origin: string;
	destination: string;
	layoverDuration?: string; // For connecting flights
}

export interface TimeDisplayOptions {
	format?: '24h' | '12h';
	timezone?: string;
	showSeconds?: boolean;
}

/**
 * Utility to format flight times for UI display
 * @param flightData - Flight data with times
 * @param options - Display options
 * @returns Object with formatted times for UI
 */
export function formatFlightTimesForUI(
	flightData: any,
	options: TimeDisplayOptions = {}
): {
	departureTime: string;
	arrivalTime: string;
	duration: string;
	formattedDate?: string;
} {
  const { format = '24h', timezone } = options;

  try {
    const departure = flightData.departure?.dateTime || flightData.departureTime;
    const arrival = flightData.arrival?.dateTime || flightData.arrivalTime;

    const formatFunction = format === '12h' ? formatTimeFromUTC12Hour : formatTimeFromUTC;

    return {
      departureTime: departure ? formatFunction(departure, timezone) : '00:00',
      arrivalTime: arrival ? formatFunction(arrival, timezone) : '00:00',
      duration: extractFlightDuration(flightData),
      formattedDate: departure ? new Date(departure).toLocaleDateString() : undefined
    };

  } catch (error) {
    console.error('Error formatting flight times for UI:', error);
    return {
      departureTime: '00:00',
      arrivalTime: '00:00',
      duration: '0:00'
    };
  }
}

/**
 * Price calculation and fare management utilities
 */

/**
 * Extracts price information for adult, child, and infant from flight SKU
 * @param flightSKU - Flight SKU object with price data
 * @returns Object with adult, child, and infant prices
 */
export function extractPricesFromSKU(flightSKU: any): {
	adult: number | null;
	child: number | null;
	infant: number | null;
} {
	try {
		const prices = flightSKU?.prices?.unitPrices?.[0]?.prices;
		if (!prices) return { adult: null, child: null, infant: null };

    // Extract prices based on passenger type
    const adultPrice = prices.totalAmount || prices.totalFair || prices.baseAmount || null;

    // Check if there are child/infant prices in the response
    const childPrice = prices.childAmount || prices.childFair || null;
    const infantPrice = prices.infantAmount || prices.infantFair || null;

		return {
			adult: adultPrice ? Number(adultPrice) : null,
			child: childPrice ? Number(childPrice) : null,
			infant: infantPrice ? Number(infantPrice) : null
		};
	} catch (error) {
		console.error('Error extracting prices from SKU:', error);
		return { adult: null, child: null, infant: null };
	}
}

/**
 * Calculates price range (min-max) for a specific cabin class across all flight products
 * @param flightProducts - Array of flight products
 * @param cabinClass - Cabin class ('eco', 'business', 'first')
 * @returns Object with min/max prices for adult, child, infant
 */
export function calculateCabinClassPriceRange(
	flightProducts: any[],
	cabinClass: string
): {
	adult: { min: number | null; max: number | null };
	child: { min: number | null; max: number | null };
	infant: { min: number | null; max: number | null };
} {
	const adultPrices: number[] = [];
	const childPrices: number[] = [];
	const infantPrices: number[] = [];

  flightProducts.forEach(product => {
    const sku = product.flightSKUs?.find((s: any) => s.cabinClass === cabinClass);
    if (sku) {
      const prices = extractPricesFromSKU(sku);

      if (prices.adult !== null) adultPrices.push(prices.adult);
      if (prices.child !== null) childPrices.push(prices.child);
      if (prices.infant !== null) infantPrices.push(prices.infant);
    }
  });

	return {
		adult: {
			min: adultPrices.length > 0 ? Math.min(...adultPrices) : null,
			max: adultPrices.length > 0 ? Math.max(...adultPrices) : null
		},
		child: {
			min: childPrices.length > 0 ? Math.min(...childPrices) : null,
			max: childPrices.length > 0 ? Math.max(...childPrices) : null
		},
		infant: {
			min: infantPrices.length > 0 ? Math.min(...infantPrices) : null,
			max: infantPrices.length > 0 ? Math.max(...infantPrices) : null
		}
	};
}

/**
 * Formats price for display - shows range if min != max, otherwise single price
 * @param min - Minimum price
 * @param max - Maximum price
 * @param currencyCode - Currency code (e.g., 'EUR')
 * @returns Formatted price string
 */


/**
 * Sorts flight products by price for a specific cabin class
 * @param flightProducts - Array of flight products
 * @param cabinClass - Cabin class to sort by
 * @returns Sorted array of flight products (cheapest first)
 */
export function sortFlightProductsByPrice(
	flightProducts: any[],
	cabinClass: string
): any[] {
	return [...flightProducts].sort((a, b) => {
		const skuA = a.flightSKUs?.find((s: any) => s.cabinClass === cabinClass);
		const skuB = b.flightSKUs?.find((s: any) => s.cabinClass === cabinClass);

		if (!skuA && !skuB) return 0;
		if (!skuA) return 1;
		if (!skuB) return -1;

		const priceA = extractPricesFromSKU(skuA).adult || Infinity;
		const priceB = extractPricesFromSKU(skuB).adult || Infinity;

		return priceA - priceB;
	});
}

/**
 * Gets cabin class mapping from SKU code
 * @param skuCode - SKU code (e.g., 'ECOMERC', 'BUSMERC', 'FIRSTMERC')
 * @returns Cabin class ('eco', 'business', 'first')
 */
export function getCabinClassFromSKU(skuCode: string): string {
  const skuMapping: { [key: string]: string } = {
    'ECOMERC': 'eco',
    'BUSMERC': 'business',
    'FIRSTMERC': 'first',
  };

  return skuMapping[skuCode] || 'eco';
}



 export function formatPriceRange(
    min: number | null,
    max: number | null,
    currencyCode: string,
    locale: string
  ): string {
    if (min === null || max === null) return '';
  
    const getCurrencySymbol = (code: string) => {
      try {
        return new Intl.NumberFormat(locale, { style: 'currency', currency: code })
          .formatToParts(0)
          .find(part => part.type === 'currency')?.value || code;
      } catch {
        return code;
      }
    };
    const minParts = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode
    }).formatToParts(min);
  
  
    // Check if currency comes before or after the number
    const currencyIndex = minParts.findIndex(part => part.type === 'currency');
    const integerIndex = minParts.findIndex(part => part.type === 'integer');
    const currencyFirst = currencyIndex < integerIndex;
  
    const formatNumber = (value: number) => {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currencyCode
      }).formatToParts(value)
        .filter(part => part.type !== 'currency')
        .map(part => part.value)
        .join('');
    };
  
    const symbol = getCurrencySymbol(currencyCode);
  
    if (min === max) {
      if (currencyFirst) {
        return `${symbol} ${formatNumber(min)}`;
      } else {
        return `${formatNumber(min)} ${symbol}`;
      }
      // return `${symbol}${formatNumber(min)}`;
    } else {
      if (currencyFirst) {
        return `${symbol} ${formatNumber(min)} - ${formatNumber(max)}`;
      } else {
        return `${formatNumber(min)} - ${formatNumber(max)} ${symbol}`;
      }
      // return `${symbol}${formatNumber(min)} - ${formatNumber(max)}`;
    }
  }

  
/**
 * Creates tooltip content for fare column with price breakdown
 * @param priceRange - Price range object with adult/child/infant prices
 * @param cabinClass - Cabin class name
 * @param currencyCode - Currency code
 * @returns JSX element for tooltip content
 */
export function createFareTooltipContent(
  priceRange: {
    adult: { min: number | null; max: number | null };
    child: { min: number | null; max: number | null };
    infant: { min: number | null; max: number | null };
  },
  cabinClass: string,
  currencyCode: string,
  locale: string
) {
	const cabinNames: { [key: string]: string } = {
		'eco': 'Economy Class',
		'business': 'Business Class',
		'first': 'First Class'
	};

	return {
		title: cabinNames[cabinClass] || 'Fare Information',
		adultPrice: formatPriceRange(priceRange.adult.min, priceRange.adult.max, currencyCode, locale),
		childPrice: priceRange.child.min !== null ? formatPriceRange(priceRange.child.min, priceRange.child.max, currencyCode, locale) : null,
		infantPrice: priceRange.infant.min !== null ? formatPriceRange(priceRange.infant.min, priceRange.infant.max, currencyCode, locale) : null,
	};
}

/**
 * Calculates the absolute lowest fare across all cabin classes
 * @param flightProducts - Array of flight products
 * @returns Object with the lowest price for each cabin class and overall lowest
 */
export function calculateLowestFares(flightProducts: any[]): {
	economy: number | null;
	business: number | null;
	first: number | null;
	overallLowest: number | null;
} {
	const economyPrices: number[] = [];
	const businessPrices: number[] = [];
	const firstPrices: number[] = [];

	flightProducts.forEach(product => {
		const economySKU = product.flightSKUs?.find((s: any) => s.cabinClass === 'eco');
		const businessSKU = product.flightSKUs?.find((s: any) => s.cabinClass === 'business');
		const firstSKU = product.flightSKUs?.find((s: any) => s.cabinClass === 'first');

		if (economySKU) {
			const price = extractPricesFromSKU(economySKU).adult;
			if (price !== null) economyPrices.push(price);
		}

		if (businessSKU) {
			const price = extractPricesFromSKU(businessSKU).adult;
			if (price !== null) businessPrices.push(price);
		}

		if (firstSKU) {
			const price = extractPricesFromSKU(firstSKU).adult;
			if (price !== null) firstPrices.push(price);
		}
	});

	const economyLowest = economyPrices.length > 0 ? Math.min(...economyPrices) : null;
	const businessLowest = businessPrices.length > 0 ? Math.min(...businessPrices) : null;
	const firstLowest = firstPrices.length > 0 ? Math.min(...firstPrices) : null;

	const allPrices = [...economyPrices, ...businessPrices, ...firstPrices];
	const overallLowest = allPrices.length > 0 ? Math.min(...allPrices) : null;

	return {
		economy: economyLowest,
		business: businessLowest,
		first: firstLowest,
		overallLowest
	};
}

/**
 * Determines if seat count should be shown (only when less than 9)
 * @param seatCount - Number of available seats
 * @returns Boolean indicating if seat count should be displayed
 */


/**
 * Sorts flight products with custom logic based on clicked cabin class
 * @param flightProducts - Array of flight products
 * @param clickedCabinClass - The cabin class that was clicked ('eco', 'business', 'first')
 * @returns Sorted array with clicked class prioritized and sorted min-max within each class
 */
export function sortFlightProductsByClickedClass(
	flightProducts: any[],
	clickedCabinClass: string
): any[] {
  const cabinClassPriority = {
    'first': 1,
    'business': 2,
    'eco': 3
  };

  // Custom priority based on clicked class
  let customPriority: { [key: string]: number };

  if (clickedCabinClass === 'first') {
    customPriority = { 'first': 1, 'eco': 2, 'business': 3 };
  } else if (clickedCabinClass === 'business') {
    customPriority = { 'business': 1, 'eco': 2, 'first': 3 };
  } else { // 'eco'
    customPriority = { 'eco': 1, 'business': 2, 'first': 3 };
  }

	return [...flightProducts].sort((a, b) => {
		// Get the SKU for the clicked cabin class from each flight
		const skuA = a.flightSKUs?.find((s: any) => s.cabinClass === clickedCabinClass);
		const skuB = b.flightSKUs?.find((s: any) => s.cabinClass === clickedCabinClass);

		// If neither has the clicked cabin class, sort by general cabin priority
		if (!skuA && !skuB) return 0;
		if (!skuA) return 1; // B has clicked class, A doesn't
		if (!skuB) return -1; // A has clicked class, B doesn't

		// Both have the clicked cabin class, sort by price (min to max)
		const priceA = extractPricesFromSKU(skuA).adult || Infinity;
		const priceB = extractPricesFromSKU(skuB).adult || Infinity;

		return priceA - priceB;
	});
}

/**
 * Sorts flight SKUs to show all cabin types, prioritizing the clicked cabin type first,
 * then sorting by price within each cabin type (min to max)
 * @param flightSKUs - Array of SKUs from a single flight product
 * @param clickedCabinClass - The cabin class that was clicked ('eco', 'business', 'first')
 * @returns Sorted array of SKUs with clicked type first, all sorted by price within type
 */
export function sortAllSKUsByClickedClass(
	flightSKUs: any[],
	clickedCabinClass: string,
  cabins: string[]
): any[] {
  if (!flightSKUs || !Array.isArray(flightSKUs)) {
    return [];
  }

  // Define cabin class priority dynamically based on clicked class and cabins order
  const cabinPriority: { [key: string]: number } = {};
  
  // Put clicked cabin class first (priority 1)
  cabinPriority[clickedCabinClass] = 1;
  
  // Add remaining cabins in their original order
  let priorityCounter = 2;
  cabins.forEach(cabin => {
    if (cabin !== clickedCabinClass) {
      cabinPriority[cabin] = priorityCounter;
      priorityCounter++;
    }
  });

  return [...flightSKUs].sort((a, b) => {
    // First sort by cabin class priority
    const priorityA = cabinPriority[a.cabinClass] || 999;
    const priorityB = cabinPriority[b.cabinClass] || 999;
    
    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }
    
    // If same cabin class, sort by price (min to max)
    const priceA = extractPricesFromSKU(a).adult || Infinity;
    const priceB = extractPricesFromSKU(b).adult || Infinity;
    
    return priceA - priceB;
  });
}

/**
 * Calculates price range for a single flight product by examining all SKUs with the same cabin class
 * @param flightProduct - Single flight product from API response
 * @param cabinClass - Cabin class to analyze ('eco', 'business', 'first')
 * @returns Object with min/max prices for adult, child, infant
 */
export function calculateFlightProductPriceRange(
	flightProduct: any,
	cabinClass: string
): {
	adult: { min: number | null; max: number | null };
	child: { min: number | null; max: number | null };
	infant: { min: number | null; max: number | null };
} {
	const adultPrices: number[] = [];
	const childPrices: number[] = [];
	const infantPrices: number[] = [];

  try {
    // Check all flightSKUs for the same cabin class
    if (flightProduct.flightSKUs && Array.isArray(flightProduct.flightSKUs)) {
      flightProduct.flightSKUs.forEach((sku: any, skuIndex: number) => {
        // Handle exact cabin class matching with special case for first class
        const isMatchingCabinClass = cabinClass === 'first' 
          ? (sku.cabinClass === "first" || sku.SKUCode === "FIRSTMERC")
          : sku.cabinClass === cabinClass;
        
        if (isMatchingCabinClass) {
          // Extract prices from unitPrices array
          const unitPrices = sku?.prices?.unitPrices;
          if (unitPrices && Array.isArray(unitPrices)) {
            unitPrices.forEach((unitPrice: any, upIndex: number) => {
              const prices = unitPrice?.prices;
              if (prices) {
                const totalAmount = prices.totalAmount || prices.baseAmount;
                const paxID = unitPrice.paxID && unitPrice.paxID[0] ? unitPrice.paxID[0] : 'PAX1';
                if (totalAmount) {
                  // For now, we'll treat all as adult prices since the API structure seems to use PAX1 for adult
                  // In a real implementation, you might need to map paxID to passenger types
                  if (!adultPrices.includes(Number(totalAmount))) {
                    adultPrices.push(Number(totalAmount));
                  }
                }
              }
            });
          } else {
            // Fallback to extractPricesFromSKU
            const prices = extractPricesFromSKU(sku);
            if (prices.adult !== null && !adultPrices.includes(prices.adult)) {
              adultPrices.push(prices.adult);
            }
            if (prices.child !== null && !childPrices.includes(prices.child)) {
              childPrices.push(prices.child);
            }
            if (prices.infant !== null && !infantPrices.includes(prices.infant)) {
              infantPrices.push(prices.infant);
            }
          }
        }
      });
    }
		const result = {
			adult: {
				min: adultPrices.length > 0 ? Math.min(...adultPrices) : null,
				max: adultPrices.length > 0 ? Math.max(...adultPrices) : null
			},
			child: {
				min: childPrices.length > 0 ? Math.min(...childPrices) : null,
				max: childPrices.length > 0 ? Math.max(...childPrices) : null
			},
			infant: {
				min: infantPrices.length > 0 ? Math.min(...infantPrices) : null,
				max: infantPrices.length > 0 ? Math.max(...infantPrices) : null
			}
		};
		return result;
	} catch (error) {
		return {
			adult: { min: null, max: null },
			child: { min: null, max: null },
			infant: { min: null, max: null }
		};
	}
}

/**
 * Test ID helper functions for unique identification across multiple flight lists
 */
export const generateTestIds = {
  fareCardTab: (flightIndex: number, tabIndex: number) => `farecardtabs-${flightIndex}-${tabIndex}`,
  fareCard: (flightIndex: number, cardIndex: number) => `farecard-${flightIndex}-${cardIndex}`,
  fareCardButton: (flightIndex: number, cardIndex: number) => `farecardbutton-${flightIndex}-${cardIndex}`,
  fareName: (flightIndex: number, cardIndex: number) => `farename-${flightIndex}-${cardIndex}`,
  popupClose: (flightIndex: number, cardIndex: number) => `popupclose-${flightIndex}-${cardIndex}`,
  popupButton: (flightIndex: number, cardIndex: number) => `popup-btn-${flightIndex}-${cardIndex}`,
  // Flight info tooltip test IDs
  flightInfoIcon: (columnIndex: number) => `flight-tooltip-info-icon-${columnIndex}`,
  flightInfoTooltipClose: (columnIndex: number) => `flight-tooltip-info-close-${columnIndex}`,
  // Economy class cabin tooltip test IDs
  economyCabinIcon: (rowIndex: number) => `economy-cabin-tooltip-icon-${rowIndex}`,
  economyCabinTooltipClose: (rowIndex: number) => `economy-cabin-tooltip-close-${rowIndex}`,
  // Business class cabin tooltip test IDs
  businessCabinIcon: (rowIndex: number) => `business-cabin-tooltip-icon-${rowIndex}`,
  businessCabinTooltipClose: (rowIndex: number) => `business-cabin-tooltip-close-${rowIndex}`,
  // First class cabin tooltip test IDs
  firstCabinIcon: (rowIndex: number) => `first-cabin-tooltip-icon-${rowIndex}`,
  firstCabinTooltipClose: (rowIndex: number) => `first-cabin-tooltip-close-${rowIndex}`,
  // FlightResultList cabin class column test IDs
  economyColumn: (rowIndex: number) => `flight-result-economy-column-${rowIndex}`,
  businessColumn: (rowIndex: number) => `flight-result-business-column-${rowIndex}`,
  firstClassColumn: (rowIndex: number) => `flight-result-first-class-column-${rowIndex}`,
  // FareCard radio button test IDs
  fareCardRadio: (flightIndex: number, cardIndex: number) => `farecard-radio-${flightIndex}-${cardIndex}`,
  // Airport location test IDs
  departureAirport: (rowIndex: number) => `flight-departure-airport-${rowIndex}`,
  arrivalAirport: (rowIndex: number) => `flight-arrival-airport-${rowIndex}`,
  // Departure/Arrival time and date test IDs
  departureTime: (rowIndex: number, segmentIndex?: number) => segmentIndex !== undefined ? `flight-departure-time-${rowIndex}-${segmentIndex}` : `flight-departure-time-${rowIndex}`,
  arrivalTime: (rowIndex: number, segmentIndex?: number) => segmentIndex !== undefined ? `flight-arrival-time-${rowIndex}-${segmentIndex}` : `flight-arrival-time-${rowIndex}`,
  departureDate: (rowIndex: number) => `flight-departure-date-${rowIndex}`,
  arrivalDate: (rowIndex: number) => `flight-arrival-date-${rowIndex}`,
  departureAirportCode: (rowIndex: number, segmentIndex?: number) => segmentIndex !== undefined ? `flight-departure-code-${rowIndex}-${segmentIndex}` : `flight-departure-code-${rowIndex}`,
  arrivalAirportCode: (rowIndex: number, segmentIndex?: number) => segmentIndex !== undefined ? `flight-arrival-code-${rowIndex}-${segmentIndex}` : `flight-arrival-code-${rowIndex}`,
  // Filter dropdown test IDs - filter-{filterNumber}
  filterDropdown: (filterNumber: number) => `filter-${filterNumber}`,
  // Filter dropdown option test IDs
  filterOption: (filterNumber: number, optionIndex: number) => `filter-${filterNumber}-option-${optionIndex}`,
  // FareCard radio button selection test IDs
  fareCardRadioSelection: (flightIndex: number, cardIndex: number, optionValue: string) => `farecard-radio-selection-${flightIndex}-${cardIndex}-${optionValue}`,
  // Sort dropdown test IDs - sort
  sortDropdown: () => `sort`,
  // Flight result bar bound info test IDs
  boundInfo: (boundNumber: number) => `bound${boundNumber}`,
  // Flight result bar fare column test IDs
  fareColumn: (columnNumber: number) => `fare-col${columnNumber}`,
  // Flight list time test IDs
  flightListTime: (rowNumber: number) => `flight-list-time${rowNumber}`,
  // popupButton: (flightIndex: number, cardIndex: number) => `popup-btn-${flightIndex}-${cardIndex}`
}
  

let processedServiceInformation: Record<string, string[]> = {};

export function getServiceInformation(serviceKey: string): string[] {
  return processedServiceInformation[serviceKey];
}

export function resetProcessedServices() {
  processedServiceInformation = {};
}

export function preProcessServices(services: Record<string, any>) {
  
  // Add null/undefined check for services parameter
  if (!services || typeof services !== 'object') {
    return;
  }

  // Check if we need to process new services or if current services match
  const currentServiceKeys = Object.keys(services).sort();
  const processedServiceKeys = Object.keys(processedServiceInformation || {}).sort();
  const servicesMatch = JSON.stringify(currentServiceKeys) === JSON.stringify(processedServiceKeys);

  if (!processedServiceInformation || Object.keys(processedServiceInformation).length === 0 || !servicesMatch) {
    const result: Record<string, string[]> = {};

    Object.keys(services).forEach((serviceKey) => {
      const serviceData = services[serviceKey];
      result[serviceKey] = processServiceData(serviceKey, serviceData);
    });
    processedServiceInformation = result;
  } else {
  }
}

const processServiceData = (serviceKey: string, serviceData: any): string[] => {
  if (serviceData && typeof serviceData === 'object' && serviceData.serviceType === 'freeCheckedBaggage') {
    // Handle checked baggage with multiple characteristics
    const serviceDescription = serviceData.serviceDescription;
    if (Array.isArray(serviceDescription) && serviceDescription.length > 0) {
      const firstDesc = serviceDescription[0];
      // Check if it has baggageCharacteristics
      if (firstDesc?.baggageCharacteristics) {
        const baggage = firstDesc;
        const descriptions: string[] = [];

        if (baggage.quantity) {
          descriptions.push(`${baggage.quantity} piece${baggage.quantity > 1 ? 's' : ''} of checked baggage`);
        }

        // Process each baggage characteristic separately
        baggage.baggageCharacteristics.forEach((char: any) => {
          if (char.description) {
            if (char.description.includes('BAG')) {
              const weightPolicy = char.policyDetails?.find((p: any) => p.type === 'weight' && p.unit === 'kilogram');
              if (weightPolicy) {
                descriptions.push(`Standard baggage up to ${weightPolicy.value}kg`);
              }
            } else if (char.description.includes('MUSICAL INSTRUMENT')) {
              const weightPolicy = char.policyDetails?.find((p: any) => p.type === 'weight' && p.unit === 'kilogram');
              descriptions.push(weightPolicy ? `Musical instruments up to ${weightPolicy.value}kg` : 'Musical instruments allowed');
            } else if (char.description.includes('MEDIA EQUIPMENT')) {
              const weightPolicy = char.policyDetails?.find((p: any) => p.type === 'weight' && p.unit === 'kilogram');
              descriptions.push(weightPolicy ? `Media equipment up to ${weightPolicy.value}kg` : 'Media equipment allowed');
            } else if (char.description.includes('BICYCLE')) {
              descriptions.push('Bicycles allowed');
            }
          }
        });

        if (descriptions.length > 0) {
         return descriptions;
        }
      } else {
        // Handle freeCheckedBaggage without baggageCharacteristics
        const descriptions: string[] = [];
        
        // Check for quantity in the service description
        if (firstDesc.quantity !== undefined) {
          if (firstDesc.quantity === 0) {
            descriptions.push('No free checked baggage');
          } else if (firstDesc.quantity === 1) {
            descriptions.push('1 piece of free checked baggage');
          } else {
            descriptions.push(`${firstDesc.quantity} pieces of free checked baggage`);
          }
        } else {
          descriptions.push('Free checked baggage included');
        }
       return descriptions;
      }
    }
    
    // Fallback for freeCheckedBaggage - shouldn't reach here with the new logic
   return ['Free checked baggage'];
  }

  // Handle other service types
  if (serviceData && typeof serviceData === 'object') {
   if (serviceData.serviceType) {
      const formattedServiceType = String(serviceData.serviceType)
        .replace(/([A-Z])/g, ' $1')
        .toLowerCase()
        .trim()
        .replace(/^./, (str: string) => str.toUpperCase());

      const serviceDescription = serviceData.serviceDescription;
      if (Array.isArray(serviceDescription) && serviceDescription[0]?.quantity !== undefined) {
        const quantity = serviceDescription[0].quantity;
        const type = serviceDescription[0].type || 'item';
        const weightUnit = serviceDescription[0].weightUnit;

        // Use appropriate unit based on weightUnit or type
        let unit = type;
        if (weightUnit === 'kilogram') {
          unit = 'kg';
        } else if (weightUnit === 'pound') {
          unit = 'lb';
        } else if (weightUnit === 'gram') {
          unit = 'g';
        }

        // For weight units, don't pluralize; for items, do pluralize
        const displayText = weightUnit ?
          `${formattedServiceType}: ${quantity} ${unit}` :
          `${formattedServiceType}: ${quantity} ${unit}${quantity > 1 ? 's' : ''}`;

        return [displayText];
      }

      return [formattedServiceType];
    }

    const meaningfulData = Object.entries(serviceData)
      .filter(([k, v]) => v && k !== 'isAmentity' && k !== 'isAmenity' && k !== 'serviceCode')
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');
    return meaningfulData ? [meaningfulData] : ['Service available'];
  }

  return serviceData ? [String(serviceData)] : [`Service: ${serviceKey}`];
};



/**
 * Formats city name with proper capitalization (title case)
 * @param cityName - City name to format (e.g., "CHENNAI", "LONDON")
 * @returns Formatted city name (e.g., "Chennai", "London")
 */
export function formatCityName(cityName: string): string {
  if (!cityName || typeof cityName !== 'string') {
    return '';
  }
  
  return cityName.charAt(0).toUpperCase() + cityName.slice(1).toLowerCase();
}

/**
 * Formats airport name with proper capitalization (title case)
 * @param airportName - Airport name to format (e.g., "CHENNAI INTERNATIONAL", "HEATHROW")
 * @returns Formatted airport name (e.g., "Chennai International", "Heathrow")
 */
export function formatAirportName(airportName: string): string {
  if (!airportName || typeof airportName !== 'string') {
    return '';
  }
  
  return airportName
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
