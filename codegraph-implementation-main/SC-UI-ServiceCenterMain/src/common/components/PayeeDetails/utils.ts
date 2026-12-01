/**
 * PayeeDetails Component - Utility Functions
 * @module common/components/PayeeDetails/utils
 */
import type { CombinedPassengerData } from "@/modules/prime-booking/components/passengers-details/models/PassengerDetails.models";
import type { PayeeFormData, PassengerTabItem, PayeeFormErrors } from "./types";

/**
 * Parses locale string to extract language and country codes
 * @param locale - Locale string in format "en-FI" or "en"
 * @returns Object with language (lowercase) and country (uppercase)
 * @example
 * parseLocaleForPayee("en-FI") // { language: "en", country: "FI" }
 * parseLocaleForPayee("en") // { language: "en", country: "" }
 */
export function parseLocaleForPayee(locale: string): { language: string; country: string } {
  if (!locale || typeof locale !== 'string') {
    return { language: '', country: '' };
  }

  const parts = locale.split('-');
  const language = parts[0]?.toLowerCase() || '';
  const country = parts[1]?.toUpperCase() || '';

  return { language, country };
}

/**
 * Maps passenger data to payee form data
 * Extracts available information from passenger store
 */
export function mapPassengerToPayeeForm(
  passenger: CombinedPassengerData,
): PayeeFormData {
  const primaryContact = passenger.contact?.[0];
  const primaryAddress = passenger.address?.[0];

  return {
    firstName: passenger.personalDetails?.firstName || "",
    lastName: passenger.personalDetails?.lastName || "",
    email:
      typeof primaryContact?.email === "string"
        ? primaryContact.email
        : primaryContact?.email?.email || "",
    language: "", // Not available in passenger data
    country: primaryAddress?.country || "",
    officeId: "", // Not available in passenger data
    remarks: "",
  };
}

/**
 * Maps ManagePassenger data (from orderConfirmation) to payee form data
 * Used in manage-order context where order data is available
 * @param passenger - Passenger data from orderConfirmation.passenger
 * @param email - Optional email address
 * @param language - Optional language code
 * @param country - Optional country code
 * @returns PayeeFormData with all required fields
 */
export function mapManagePassengerToPayeeForm(
  passenger: { title?: string; firstName?: string; lastName?: string; type?: string },
  email?: string,
  language?: string,
  country?: string,
): PayeeFormData {
  return {
    firstName: passenger.firstName || "",
    lastName: passenger.lastName || "",
    email: email || "",
    language: language || "",
    country: country || "",
    officeId: "",
    remarks: "",
  };
}

/**
 * Creates tab items from passenger data
 * Returns array of tabs with passenger names plus an "Others" tab
 */
export function createPassengerTabs(
  passengers: CombinedPassengerData[],
): PassengerTabItem[] {
  const passengerTabs: PassengerTabItem[] = passengers
    .filter((pax) => pax.passengerType === "ADT")
    .map((passenger) => ({
      id: passenger.id,
      firstName: passenger.personalDetails?.firstName || "",
      lastName: passenger.personalDetails?.lastName || "",
      displayName: formatPassengerTabName(
        passenger.personalDetails?.firstName,
        passenger.personalDetails?.lastName,
      ),
      isOther: false,
    }));

  return passengerTabs;
}

/**
 * Creates empty form data for "Others" tab
 */
export function createEmptyPayeeForm(): PayeeFormData {
  return {
    firstName: "",
    lastName: "",
    email: "",
    language: "en",
    country: "GB",
    officeId: "",
    remarks: "Custom payee details",
  };
}

/**
 * Formats passenger name for tab display
 * Shows "FirstName LastName" or fallback
 */
export function formatPassengerTabName(
  firstName?: string,
  lastName?: string,
): string {
  const first = firstName?.trim() || "";
  const last = lastName?.trim() || "";

  if (first && last) {
    return `${first} ${last}`;
  }
  if (first) {
    return first;
  }
  if (last) {
    return last;
  }
  return "Passenger";
}

/**
 * Formats time into the format
 */

export function formatTimestamp(timestamp: string) {
  const date = new Date(timestamp);

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  return `${weekdays[date.getDay()]}, ${String(date.getDate()).padStart(2, "0")} ${
    months[date.getMonth()]
  }, ${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes(),
  ).padStart(2, "0")}`;
}

/**
 * Validates individual form field
 */
export function validateField(
  field: keyof PayeeFormData,
  value: string,
): string | undefined {
  const trimmedValue = value.trim();

  switch (field) {
    case "firstName":
      if (!trimmedValue) return "First name is required";
      if (trimmedValue.length < 2)
        return "First name must be at least 2 characters";
      break;
    case "lastName":
      if (!trimmedValue) return "Last name is required";
      if (trimmedValue.length < 2)
        return "Last name must be at least 2 characters";
      break;
    case "email":
      if (!trimmedValue) return "Email address is required";
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedValue))
        return "Please enter a valid email address";
      break;
    case "language":
      if (!trimmedValue) return "Language is required";
      break;
    case "country":
      if (!trimmedValue) return "Country is required";
      break;
    case "officeId":
      if (!trimmedValue) return "Office ID is required";
      break;
    case "remarks":
      // Remarks is optional, only validate max length
      if (trimmedValue && trimmedValue.length > 2000)
        return "Remarks cannot exceed 2000 characters";
      break;
  }
  return undefined;
}

/**
 * Validates entire payee form and returns all errors
 */
export function validatePayeeForm(formData: PayeeFormData): PayeeFormErrors {
  const errors: PayeeFormErrors = {};

  // Safety check: ensure formData is defined
  if (!formData || typeof formData !== "object") {
    return errors;
  }

  // Validate each field
  Object.keys(formData).forEach((key) => {
    const field = key as keyof PayeeFormData;
    const error = validateField(field, formData[field]);
    if (error) {
      errors[field] = error;
    }
  });

  return errors;
}

/**
 * Checks if form has any validation errors
 */
export function hasValidationErrors(errors: PayeeFormErrors): boolean {
  // Safety check: ensure errors is defined
  if (!errors || typeof errors !== "object") {
    return false;
  }
  return Object.keys(errors).length > 0;
}

/**
 * Validates if payee form is complete and valid for submission
 */
export function isFormValid(formData: PayeeFormData): boolean {
  // Safety check: ensure formData is defined
  if (!formData || typeof formData !== "object") {
    return false;
  }

  const errors = validatePayeeForm(formData);
  return !hasValidationErrors(errors);
}

/**
 * Gets empty payee form data for "Others" tab
 */
export function getEmptyPayeeForm(): PayeeFormData {
  return {
    firstName: "",
    lastName: "",
    email: "",
    language: "",
    country: "",
    officeId: "",
    remarks: "",
  };
}

/**
 * Extracts officeId from a next-auth session object
 */
export function getSessionOfficeId(session: { officeId?: string } | null): string {
  return session?.officeId ?? "";
}

/**
 * Finds passenger by ID from passengers array
 */
export function findPassengerById(
  passengers: CombinedPassengerData[],
  passengerId: string,
): CombinedPassengerData | undefined {
  return passengers.find((p) => p.id === passengerId);
}
