/**
 * Constants for flight tooltip functionality
 * Centralizes hardcoded values for consistency and maintainability
 */

// Time and duration constants
export const TIME_FORMAT = {
  HOUR_12: false,
  HOUR_DIGIT: '2-digit' as const,
  MINUTE_DIGIT: '2-digit' as const,
  LOCALE: 'en-US'
} as const

export const DURATION_CONVERSION = {
  SECONDS_PER_HOUR: 3600,
  SECONDS_PER_MINUTE: 60,
  MILLISECONDS_PER_SECOND: 1000
} as const

// Display text constants
export const DISPLAY_TEXT = {
  AIRPORT_SUFFIX: ' Airport',
  TERMINAL_PREFIX: ' T',
  CITY_SEPARATOR: ', ',
  LAYOVER_SINGLE: 'Layover in',
  OPERATOR_SINGLE_PREFIX: 'Operated by',
  OPERATOR_MULTIPLE_SEPARATOR: ' and ',
  STOPS_SUFFIX: 'stops',
  DURATION_HOUR_SUFFIX: 'h',
  DURATION_MINUTE_SUFFIX: 'm',
  DURATION_SEPARATOR: ' '
} as const

// Fallback values
export const FALLBACK_VALUES = {
  UNKNOWN_AIRCRAFT: 'N/A',
  UNKNOWN_COUNTRY: 'Unknown',
  EMPTY_STRING: '',
  EMPTY_TERMINAL: ''
} as const

// Text formatting configuration
export const TEXT_FORMATTING = {
  AIRPORT_CODE_PRESERVE: true, // Keep airport codes in original case
  APPLY_TITLE_CASE: true, // Apply title case to names
  WORD_SEPARATORS: [' ', '-', '.'] // Characters that separate words
} as const

// Error messages
export const ERROR_MESSAGES = {
  FLIGHT_DATA_NOT_FOUND: 'Flight data not found for segment:',
  TOOLTIP_EXTRACTION_ERROR: 'Error extracting flight tooltip data:',
  TIME_FORMAT_ERROR: 'Error formatting time:'
} as const