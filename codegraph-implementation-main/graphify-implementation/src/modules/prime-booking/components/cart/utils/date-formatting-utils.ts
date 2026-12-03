/**
 * Formats a date-time string to display time only
 * @param dateTimeString - ISO datetime string
 * @returns Formatted time string (e.g., "14:30") or empty string if invalid
 */
export const formatTime = (dateTimeString: string | undefined | null): string => {
  if (!dateTimeString || typeof dateTimeString !== 'string') {
    return '';
  }
  try {
    // Handle both ISO format (T separator) and space separator
    const timePart = dateTimeString.includes('T')
      ? dateTimeString.split('T')[1]
      : dateTimeString.split(' ')[1];
    if (!timePart) return '';
    const parts = timePart.split(':');
    return parts[0] + ':' + parts[1];
  } catch {
    return '';
  }
};

/**
 * Formats a date-time string to display day and abbreviated month
 * @param dateTimeString - ISO datetime string  
 * @returns Formatted date string (e.g., "25 Dec") or empty string if invalid
 */
export const formatDayMonth = (dateTimeString: string | undefined | null): string => {
  if (!dateTimeString || typeof dateTimeString !== 'string') {
    return '';
  }
  try {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sept","Oct","Nov","Dec"];
    // Handle both ISO format (T separator) and space separator
    const datePart = dateTimeString.includes('T')
      ? dateTimeString.split('T')[0]
      : dateTimeString.split(' ')[0];
    if (!datePart) return '';
    const splitedDate = datePart.split('-');
    return splitedDate[2] + ' ' + months[Number.parseInt(splitedDate[1]) - 1];
  } catch {
    return '';
  }
};

/**
 * Formats a duration in seconds to human readable format
 * @param seconds - Duration in seconds
 * @returns Formatted duration string (e.g., "2h 30m")
 */
export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

/**
 * Formats a date-time string to full date format with day name
 * @param dateTimeString - ISO datetime string
 * @returns Formatted date string (e.g., "Monday 25 December") or empty string if invalid
 */
export const formatDate = (dateTimeString: string | undefined | null): string => {
  if (!dateTimeString || typeof dateTimeString !== 'string') {
    return '';
  }
  try {
    const date = new Date(dateTimeString);
    if (isNaN(date.getTime())) {
      return '';
    }
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    return `${days[date.getDay()]} ${date.getDate().toString().padStart(2, '0')} ${months[date.getMonth()]}`;
  } catch (error) {
    return '';
  }
};

export const formatDay = (dateTimeString: string | undefined | null): string => {
  if (!dateTimeString || typeof dateTimeString !== 'string') {
    return '';
  }
  try {
    const date = new Date(dateTimeString);
    if (isNaN(date.getTime())) {
      return '';
    }
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return `${days[date.getDay()]}`
  } catch (error) {
    return '';
  }
}