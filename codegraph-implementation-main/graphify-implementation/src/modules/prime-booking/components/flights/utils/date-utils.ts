/**
 * Date Utility Functions
 * Handles date format conversions for flight searches
 */

/**
 * Converts various date formats to yyyy-MM-dd ISO format consistently
 * @param dateString - Date in dd/MM/yyyy, MM/dd/yyyy, or ISO format
 * @returns Date in yyyy-MM-dd format
 */
export function convertToISODate(dateString: string): string {
  if (!dateString) return dateString;

  // Check if already in ISO format (yyyy-MM-dd)
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return dateString;
  }

  // Handle date conversion from slash format
  if (dateString.includes("/")) {
    const parts = dateString.split("/");

    if (parts.length === 3) {
      let [part1, part2, year] = parts;

      // Ensure year is 4 digits
      if (year.length === 2) {
        year = "20" + year;
      }

      // Parse parts as numbers for validation
      const num1 = parseInt(part1, 10);
      const num2 = parseInt(part2, 10);

      let day: string, month: string;

      // Always treat as dd/MM/yyyy format (European format) first
      // This is more common internationally and avoids ambiguity
      day = part1;
      month = part2;

      // Validate that month is between 1-12
      const monthNum = parseInt(month, 10);
      const dayNum = parseInt(day, 10);

      // If month is invalid, try swapping (might be MM/dd/yyyy)
      if (monthNum < 1 || monthNum > 12) {
        if (dayNum >= 1 && dayNum <= 12) {
          // Swap: treat as MM/dd/yyyy
          month = part1;
          day = part2;
        }
      }

      // Final validation
      const finalMonthNum = parseInt(month, 10);
      const finalDayNum = parseInt(day, 10);

      if (finalMonthNum < 1 || finalMonthNum > 12) {
        throw new Error(`Invalid month in date: ${dateString}`);
      }

      if (finalDayNum < 1 || finalDayNum > 31) {
        throw new Error(`Invalid day in date: ${dateString}`);
      }

      // Ensure proper padding
      const formattedMonth = month.padStart(2, "0");
      const formattedDay = day.padStart(2, "0");

      const result = `${year}-${formattedMonth}-${formattedDay}`;
      return result;
    }
  }
  return dateString;
}

/**
 * Converts date to ISO datetime format for API calls (yyyy-MM-ddTHH:mm:ss.sssZ)
 * @param dateString - Date in any supported format
 * @param time - Optional time string (default: "00:00:00")
 * @returns ISO datetime string for API consumption
 */
export function convertToISODateTime(
  dateString: string,
  time: string = "00:00:00",
): string {
  if (!dateString) return dateString;
  // First convert to ISO date format
  const isoDate = convertToISODate(dateString);
  // Check if already includes time (full ISO datetime)
  if (isoDate.includes("T")) {
    return isoDate;
  }

  // Validate time format
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/;
  if (!timeRegex.test(time)) {
    time = "00:00:00";
  }

  // Add time for API call format
  const result = `${isoDate}T${time}.000Z`;
  return result;
}

/**
 * Validates if a string is properly formatted ISO datetime
 * @param dateTimeString - String to validate
 * @returns Boolean indicating if format is valid
 */
export function isValidISODateTime(dateTimeString: string): boolean {
  if (!dateTimeString) return false;

  const isoDateTimeRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
  return isoDateTimeRegex.test(dateTimeString);
}
