/**
 * PayeeDetails Component - Type Definitions
 * @module common/components/PayeeDetails/types
 */

/**
 * Payee form data structure
 */
export interface PayeeFormData {
  firstName: string;
  lastName: string;
  email: string;
  language: string;
  country: string;
  officeId: string;
  remarks: string;
}

/**
 * Payee form validation errors
 */
export interface PayeeFormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  language?: string;
  country?: string;
  officeId?: string;
  remarks?: string;
}

/**
 * Passenger tab item for display
 */
export interface PassengerTabItem {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  isOther?: boolean;
}

/**
 * PayeeDetails component props
 */
export interface PayeeDetailsProps {
  isOpen: boolean;
  orderId: string;
  totalPayable: string;
  currency: string;
  expiresIn?: string; // seconds for countdown timer
  loading?: boolean; // loading state for confirm button
  initialFormData?: Partial<PayeeFormData>; // Pre-populate form with custom data
  showCancelButton?: boolean; // Whether to show the cancel button
  passengerTabs?: PassengerTabItem[]; // Optional passenger tabs - if provided, skips createPassengerTabs
  isPostOrder?: boolean; // Whether component is rendered in post-order context (default: false = pre-order)
  orderPassengers?: Record<string, { title?: string; firstName?: string; lastName?: string; type?: string }>; // ManagePassenger data from orderConfirmation
  orderEmail?: string; // Email from orderConfirmation.primaryContact.mail
  onConfirm: (payeeData: PayeeFormData) => void;
  onClose: () => void;
}

/**
 * PayeeDetailsTabs component props
 */
export interface PayeeDetailsTabsProps {
  tabs: PassengerTabItem[];
  selectedTabId: string;
  onTabSelect: (tabId: string) => void;
  disabled?: boolean;
}

/**
 * PayeeDetailsForm component props
 */
export interface PayeeDetailsFormProps {
  formData: PayeeFormData;
  formErrors: PayeeFormErrors;
  onFormChange: (field: keyof PayeeFormData, value: string) => void;
  disabled?: boolean;
}

/**
 * Payee details store state (extension to payment store)
 */
export interface PayeeDetailsState {
  payeeFormData: PayeeFormData;
  selectedPassengerId: string;
  orderId: string;
  isPayeeDetailsOpen: boolean;
}

/**
 * Payee details store actions
 */
export interface PayeeDetailsActions {
  setPayeeFormData: (data: PayeeFormData) => void;
  updatePayeeFormField: (field: keyof PayeeFormData, value: string) => void;
  setSelectedPassengerId: (id: string) => void;
  setOrderId: (id: string) => void;
  setPayeeDetailsOpen: (isOpen: boolean) => void;
  resetPayeeDetails: () => void;
}

/**
 * Initial empty payee form data
 */
export const INITIAL_PAYEE_FORM_DATA: PayeeFormData = {
  firstName: "",
  lastName: "",
  email: "",
  language: "",
  country: "",
  officeId: "",
  remarks: "",
};
