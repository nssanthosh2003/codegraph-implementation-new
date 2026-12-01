/**
 * PayeeDetails Component - Public Exports
 * @module common/components/PayeeDetails
 */

// Main component
export { PayeeDetails } from './PayeeDetails'

// Sub-components (for advanced usage)
export { PayeeDetailsTabs } from './PayeeDetailsTabs'
export { PayeeDetailsForm } from './PayeeDetailsForm'

// Types
export type {
  PayeeFormData,
  PayeeDetailsProps,
  PayeeDetailsTabsProps,
  PayeeDetailsFormProps,
  PassengerTabItem
} from './types'

// Utilities (for external mapping if needed)
export {
  mapPassengerToPayeeForm,
  createPassengerTabs,
  createEmptyPayeeForm,
  formatCountdownTime,
  getEmptyPayeeForm
} from './utils'
