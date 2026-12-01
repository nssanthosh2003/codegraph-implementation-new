/**
 * Mapping Configuration
 * 
 * Centralized configuration for API mapping rules and transformations.
 * Makes the mapping logic more maintainable and configurable.
 */

// Service categorization rules
export const SERVICE_CATEGORY_CONFIG = {
  rules: [
    { 
      keywords: ['meal', 'food', 'snack', 'dining', 'breakfast', 'lunch', 'dinner'], 
      category: 'Meals' 
    },
    { 
      keywords: ['wifi', 'internet', 'connectivity', 'network', 'online'], 
      category: 'Internet' 
    },
    { 
      keywords: ['seat', 'upgrade', 'comfort', 'premium', 'extra legroom'], 
      category: 'Seats' 
    },
    { 
      keywords: ['baggage', 'luggage', 'bag', 'carry-on', 'checked'], 
      category: 'Baggage' 
    },
    { 
      keywords: ['lounge', 'access', 'priority'], 
      category: 'Lounge' 
    }
  ],
  defaultCategory: 'Extras'
};

// Status code mappings
export const STATUS_CODE_CONFIG = {
  'CONFIRMED': 'Confirmed',
  'PENDING': 'Pending', 
  'CANCELLED': 'Cancelled',
  'REFUNDED': 'Refunded',
  'PROCESSING': 'Processing',
  'KK': 'Confirmed',
  'HK': 'Holding Confirmed'
};

// Currency configuration
export const CURRENCY_CONFIG = {
  decimalPlaces: {
    'USD': 2,
    'EUR': 2,
    'GBP': 2,
    'JPY': 0
  },
  default: 2
};

// Contact field mappings
export const CONTACT_FIELD_CONFIG = {
  addressTypes: ['HOME', 'WORK', 'BILLING'],
  phoneTypes: ['MOBILE', 'HOME', 'WORK'],
  emailTypes: ['PRIMARY', 'SECONDARY', 'WORK']
};

// Passenger title mappings
export const PASSENGER_TITLE_CONFIG = {
  'MR': 'Mr.',
  'MRS': 'Mrs.',
  'MS': 'Ms.',
  'MISS': 'Miss',
  'DR': 'Dr.',
  'PROF': 'Prof.'
};