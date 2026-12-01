export const formatTravelTime = (duration: number | string): string => {
  // If it's already formatted as a string (like "3h 20m"), return as-is
  if (typeof duration === 'string') {
    if (duration.includes('h') || duration.includes('m') || duration.includes(':')) {
      return duration
    }
    // If it's a numeric string, convert to number
    const numDuration = parseFloat(duration)
    if (!isNaN(numDuration)) {
      duration = numDuration
    } else {
      return duration // Return as-is if can't parse
    }
  }
  
  // Handle numeric duration (assume seconds if > 3600, otherwise hours)
  if (typeof duration === 'number') {
    let seconds = duration
    
    // If the number is very large (likely seconds), use as seconds
    if (duration > 3600) {
      seconds = duration
    } else {
      // If small number, assume it's already hours and convert to seconds
      seconds = duration * 3600
    }
    
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    
    if (hours === 0) {
      return `${minutes}m`
    } else if (minutes === 0) {
      return `${hours}hr`
    } else {
      return `${hours}hr ${minutes}m`
    }
  }
  
  return String(duration) // Fallback
};


