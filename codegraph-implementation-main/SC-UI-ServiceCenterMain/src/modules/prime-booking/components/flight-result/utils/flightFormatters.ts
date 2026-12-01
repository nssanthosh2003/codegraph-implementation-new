// Flight formatting utility functions
// Functions for formatting time, date, duration, currency, and numbers

/**
 * Format datetime string to time display (HH:MM)
 */
export const formatTime = (dateTimeString: string) => {
  if (!dateTimeString || typeof dateTimeString !== 'string' || !dateTimeString.includes('T')) {
    return ''
  }
  try {
    const time = dateTimeString.split("T")[1].split(":");
    return time[0] + ":" + time[1];
  } catch (error) {
    console.warn('Invalid datetime format for formatTime:', dateTimeString)
    return ''
  }
};

/**
 * Format datetime string to date display (DD MMM format)
 */
export const formatDate = (dateTimeString: string) => {
  if (!dateTimeString || typeof dateTimeString !== 'string' || !dateTimeString.includes('T')) {
    return ''
  }
  try {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"]
    const date = dateTimeString.split("T")[0]
    const splitedDate = date.split("-")
    const result = splitedDate[2] +" "+months[Number.parseInt(splitedDate[1])-1]  
    return result;
  } catch (error) {
    console.warn('Invalid datetime format for formatDate:', dateTimeString)
    return ''
  }
};

/**
 * Convert seconds to readable duration format (XhYm)
 * Also handles milliseconds and other large numbers
 */
export const formatDuration = (value: number) => {
  if (!value || typeof value !== 'number') return '0h0m';
  
  let seconds = value;
  
  // If the number is very large (likely milliseconds), convert to seconds
  if (value > 86400) { // More than 24 hours in seconds
    seconds = Math.floor(value / 1000);
  }
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h${minutes}m`;
};

/**
 * Convert milliseconds to readable duration format
 */
export const formatDurationFromMs = (milliseconds: number) => {
  if (!milliseconds || typeof milliseconds !== 'number') return '0h0m';
  const seconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h${minutes}m`;
};

/**
 * Get currency symbol from currency code
 */
export const getCurrencySymbol = (currencyCode: string) => {
  const currencySymbols: Record<string, string> = {
    'GBP': '£',
    'USD': '$',
    'EUR': '€',
    'JPY': '¥',
    'AUD': 'A$',
    'CAD': 'C$',
    'CHF': 'CHF',
    'CNY': '¥'
  }
  return currencySymbols[currencyCode] || currencyCode
};

/**
 * Format numbers for display
 */
export const formatNumberOnly = (value: number) => {
  if (value === 0) return '0'
  if (value < 10) return value.toFixed(2).replace(/\.?0+$/, '')
  if (value < 100) return value.toFixed(1).replace(/\.?0+$/, '')
  return Math.round(value).toString()
};

/**
 * Check if arrival date is different from departure date
 */
export const shouldShowNextDay = (departureDateTime: string, arrivalDateTime: string) => {
  if (!departureDateTime || !arrivalDateTime) return false
  try {
    const depDate = new Date(departureDateTime)
    const arrDate = new Date(arrivalDateTime)
    return arrDate.getDate() !== depDate.getDate() || arrDate.getMonth() !== depDate.getMonth() || arrDate.getFullYear() !== depDate.getFullYear()
  } catch (error) {
    console.warn('Invalid date format for shouldShowNextDay:', departureDateTime, arrivalDateTime)
    return false
  }
}

/**
 * Get departure hour from datetime string
 */
export const getDepartureHour = (dateTimeString: string) => {
  if (!dateTimeString) return 0
  try {
    // Parse hour directly from string to avoid timezone conversion (e.g. "2026-04-07T13:30:00" -> 13)
    if (dateTimeString.includes('T')) {
      return parseInt(dateTimeString.split('T')[1].split(':')[0], 10)
    }
    return new Date(dateTimeString).getHours()
  } catch (error) {
    console.warn('Invalid date format for getDepartureHour:', dateTimeString)
    return 0
  }
}

/**
 * Check if flight or datetime matches a specific time window
 * Supports both preset values (morning, afternoon, evening, night) and time ranges (06:00-12:00)
 * @param input - Either a flight object with departure/arrival dateTime or a dateTime string
 * @param timeWindow - Time window filter value (supports multiple comma-separated values)
 */
export const matchesTimeWindow = (input: any, timeWindow: string) => {
  if (!input || !timeWindow) return true
  
  // Extract dateTime string from input
  let dateTimeString: string
  if (typeof input === 'string') {
    dateTimeString = input
  } else if (input.departure?.dateTime) {
    dateTimeString = input.departure.dateTime
  } else {
    return false
  }
  
  // Handle multiple time windows (comma-separated)
  const timeWindows = timeWindow.split(',').map(tw => tw.trim())
  return timeWindows.some(tw => matchesSingleTimeWindow(dateTimeString, tw))
}

/**
 * Check if datetime matches a single time window
 */
const matchesSingleTimeWindow = (dateTimeString: string, timeWindow: string) => {
  if (!dateTimeString || !timeWindow) return true
  
  const hour = getDepartureHour(dateTimeString)
  
  // Handle preset time window values
  switch (timeWindow.toLowerCase()) {
    case "morning": return hour >= 6 && hour < 12
    case "afternoon": return hour >= 12 && hour < 18
    case "evening": return hour >= 18 && hour < 24
    case "night": return hour >= 0 && hour < 6
  }
  
  // Handle time range format (e.g., "06:00-12:00", "06.00 - 12.00", "00.00 to 06.00")
  // Remove spaces and normalize separators, handle both "-" and "to" as range separators
  const timeWindowRaw = timeWindow.replace(/\s/g, "").replace(/\./g, ":").replace(/to/gi, "-");
  
  const match = timeWindowRaw.match(/(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})/);
  
  if (match) {
    const startHour = parseInt(match[1], 10);
    const startMinute = parseInt(match[2], 10);
    const endHour = parseInt(match[3], 10);
    const endMinute = parseInt(match[4], 10);
    
    // Convert current time and range to minutes since midnight for comparison
    const rawMinute = dateTimeString.includes('T') ? parseInt(dateTimeString.split('T')[1].split(':')[1], 10) : new Date(dateTimeString).getMinutes();
    const currentMinutes = hour * 60 + rawMinute;
    const startTotalMinutes = startHour * 60 + startMinute;
    const endTotalMinutes = endHour * 60 + endMinute;
    
    // Handle overnight time windows (e.g., 22:00-06:00)
    if (endTotalMinutes < startTotalMinutes) {
      return currentMinutes >= startTotalMinutes || currentMinutes <= endTotalMinutes;
    } else {
      return currentMinutes >= startTotalMinutes && currentMinutes <= endTotalMinutes;
    }
  }
  
  // Handle simple hour range format (e.g., "6-12", "18-24")
  const hourRangeMatch = timeWindow.match(/(\d{1,2})-(\d{1,2})/);
  if (hourRangeMatch) {
    const startHour = parseInt(hourRangeMatch[1], 10);
    let endHour = parseInt(hourRangeMatch[2], 10);
    
    // Handle 24-hour edge case: "18-24" means "18:00 to 23:59"
    if (endHour === 24) {
      endHour = 23;
    }
    
    if (endHour < startHour) {
      // Overnight range (e.g., "22-6" means 22:00-05:59)
      return hour >= startHour || hour <= endHour;
    } else {
      // Normal range (e.g., "6-12" means 6:00-12:59, "18-24" means 18:00-23:59)
      return hour >= startHour && hour <= endHour;
    }
  }
  
  // If no pattern matches, return true to avoid filtering
  return true
}

/**
 * Calculate layover time between two flights
 */
export const calculateLayoverTime = (arrivalTime: string, nextDepartureTime: string): string => {
  if (!arrivalTime || !nextDepartureTime) return '0h 0m'
  
  try {
    const [arrHour, arrMin] = arrivalTime.split(':').map(Number);
    const [depHour, depMin] = nextDepartureTime.split(':').map(Number);
    
    if (isNaN(arrHour) || isNaN(arrMin) || isNaN(depHour) || isNaN(depMin)) {
      return '0h 0m'
    }
    
    // Convert times to minutes from start of day
    const arrivalMinutes = arrHour * 60 + arrMin;
    let departureMinutes = depHour * 60 + depMin;
    
    // Handle next day departure
    if (departureMinutes < arrivalMinutes) {
      departureMinutes += 24 * 60; // Add 24 hours
    }
    
    const layoverMinutes = departureMinutes - arrivalMinutes;
    const hours = Math.floor(layoverMinutes / 60);
    const minutes = layoverMinutes % 60;
    
    return `${hours}h ${minutes}m`;
  } catch (error) {
    console.warn('Error calculating layover time:', error)
    return '0h 0m'
  }
}