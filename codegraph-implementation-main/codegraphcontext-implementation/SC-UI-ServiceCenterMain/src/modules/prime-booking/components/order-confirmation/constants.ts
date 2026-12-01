/**
 * Order Confirmation Constants
 *
 * This file contains constants used throughout the order confirmation components.
 */

/**
 * TAB_CONFIG is the single source of truth for navbar tabs.
 * Key  — used as stable state value (no spaces/special chars).
 * Label — human-readable display text shown in the UI.
 */
export const TAB_CONFIG = [
  { key: 'Overview',       label: 'Overview' },
  { key: 'Passengers',     label: 'Passengers' },
  { key: 'SeatsServices',  label: 'Seats & Services' },
  { key: 'Payment',        label: 'Payment' },
  { key: 'Refund',         label: 'Refund' },
  { key: 'Communications', label: 'Communications' },
] as const;

export type OrderTab = typeof TAB_CONFIG[number]['key'];

// Backward-compatible list of keys — prefer TAB_CONFIG for label-aware rendering
export const TAB_OPTIONS = TAB_CONFIG.map(t => t.key);
// export const TAB_OPTIONS = ['Overview', 'Services', 'Passengers', 'Payment'] as const;


export const EMPTY_STATE_MESSAGES = {
  NO_FLIGHT_DETAILS: 'No Flight Details',
  NO_FLIGHT_DETAILS_DESCRIPTION: 'No flight details available',
  NO_ACTIVE_ITINERARY: 'No active itinerary in the order',
} as const;

export const DEFAULT_EXPANDED_CONNECTION = { 0: true };

export type TabOption = OrderTab;