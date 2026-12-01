/**
 * PayeeDetails Component
 * Main slide-down panel for payee details with passenger tabs
 */
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useGlobalStore, useUiLocked } from "@/common/store/store/globalStore";
import { usePaymentStore } from "@/modules/prime-booking/components/payment-link/stores/paymentStore";
import { PayeeDetailsTabs } from "./PayeeDetailsTabs";
import { PayeeDetailsForm } from "./PayeeDetailsForm";
import {
  createPassengerTabs,
  mapPassengerToPayeeForm,
  mapManagePassengerToPayeeForm,
  findPassengerById,
  validateField,
  validatePayeeForm,
  isFormValid,
  formatTimestamp,
  parseLocaleForPayee,
} from "./utils";
import type {
  PayeeDetailsProps,
  PayeeFormData,
  PayeeFormErrors,
} from "./types";
import * as styles from "./PayeeDetails.css";
import { usePayeeOfficeId } from "./hooks/use-payee-office-id";
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils"
import { useFieldPermission } from "@/shared/hooks/useFieldPermission"
import { ComponentVisibilityWrapper } from "../../../modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";

export function PayeeDetails({
  isOpen,
  orderId,
  totalPayable,
  currency,
  expiresIn = "660", // Default 11 minutes
  loading = false, // Default false
  initialFormData, // Optional pre-populated data
  showCancelButton = false, // Default to not show cancel button
  passengerTabs: passengerTabsProp, // Optional passenger tabs from props
  isPostOrder = false, // Default to pre-order context
  orderPassengers, // ManagePassenger data from orderConfirmation
  orderEmail, // Email from orderConfirmation.primaryContact.mail
  onConfirm,
  onClose,
}: PayeeDetailsProps) {
  const currentFeatureUIID = useCurrentFeatureUIID();
  const remarksPermission = useFieldPermission(UI_KEY_Translation.fields["paymentRemarks"]);
  const isRemarksRequired = remarksPermission.isRequired;
  const sessionOfficeId = usePayeeOfficeId();
  const uiLocked = useUiLocked();
  
  // Get locale from environment variable and parse it
  const envLocale = process.env.NEXT_PUBLIC_LOCALE || "en-FI";
  const { language: localeLanguage, country: localeCountry } = parseLocaleForPayee(envLocale);

  // Get passengers from global store and ensure it's always an array
  const passengersFromStore = useGlobalStore((state) => state.passengers);
  const passengers = Array.isArray(passengersFromStore)
    ? passengersFromStore
    : [];

  // Payment store actions
  const {
    payeeFormData: payeeFormDataFromStore,
    selectedPassengerId,
    setPayeeFormData,
    updatePayeeFormField,
    setSelectedPassengerId,
    setOrderId,
  } = usePaymentStore();

  // Ensure payeeFormData is always an object
  const payeeFormData = payeeFormDataFromStore || {
    firstName: "",
    lastName: "",
    email: "",
    language: "",
    country: "",
    officeId: "",
    remarks: "",
  };

  // Local state for form validation
  const [formErrors, setFormErrors] = useState<PayeeFormErrors>({});

  // Local state to track initialization
  const [isInitialized, setIsInitialized] = useState(false);

  // Local form data and selected tab for resend mode (isolated from store)
  const [localFormData, setLocalFormData] = useState<PayeeFormData | null>(null);
  const [localSelectedTabId, setLocalSelectedTabId] = useState<string>("");
  // Stores the email keyed by tab id so switching back restores it
  const [tabEmailMap, setTabEmailMap] = useState<Record<string, string>>({});

  // Create passenger tabs from store data or use provided tabs from props
  const passengerTabs = useMemo(() => {
    // If passengerTabs provided in props, use them instead of creating from passengers
    if (passengerTabsProp) {
      return passengerTabsProp;
    }
    // Otherwise, create tabs from passengers in store
    return createPassengerTabs(passengers);
  }, [passengerTabsProp, passengers]);

  // Set initial order ID
  useEffect(() => {
    if (orderId) {
      setOrderId(orderId);
    }
  }, [orderId, setOrderId]);

  // Reset initialization when component opens or key props change
  useEffect(() => {
    if (isOpen) {
      setIsInitialized(false);
      setLocalFormData(null);
      setLocalSelectedTabId("");
      setTabEmailMap({});
    }
  }, [isOpen, initialFormData, orderId]);

  // Set initial selected passenger (first passenger) or ensure form is populated
  useEffect(() => {
    if (isInitialized) return; // Prevent re-initialization
    if (initialFormData) {
      // If initialFormData is provided (for resend scenario), use local state
      const formData: PayeeFormData = {
        firstName: initialFormData.firstName || "",
        lastName: initialFormData.lastName || "",
        email: initialFormData.email || "",
        language: initialFormData.language || localeLanguage,
        country: initialFormData.country || localeCountry,
        officeId: sessionOfficeId || initialFormData.officeId || "",
        remarks: initialFormData.remarks || "",
      };
      setLocalFormData(formData);
      // Auto-select the tab whose name matches the pre-filled form data
      const matchingTab = passengerTabs.find(
        (t) =>
          t.firstName.toLowerCase() === (initialFormData.firstName || "").toLowerCase() &&
          t.lastName.toLowerCase() === (initialFormData.lastName || "").toLowerCase()
      );
      if (matchingTab) {
        setLocalSelectedTabId(matchingTab.id);
        // Seed the email map so switching back to this tab restores the email
        setTabEmailMap({ [matchingTab.id]: initialFormData.email || "" });
      }
      setFormErrors({});
      setIsInitialized(true);
      return;
    }

    // Normal passenger-based initialization
    // Try orderPassengers first (manage-order context), then fall back to store passengers
    const passengersToUse = orderPassengers ? Object.entries(orderPassengers) : passengers.length > 0 ? passengers.map(p => ({ id: p.id, passenger: p })) : [];
    
    if (passengersToUse.length > 0) {
      if (!selectedPassengerId) {
        // Prefer the primary ADT passenger (already ADT-filtered in passengerTabs) as the
        // default selection. Only fall back to the raw first passenger in the unfiltered
        // order/store data if no ADT tab is available (e.g. passengerTabs still empty).
        const unSelectedPassengerId = typeof passengersToUse[0] === 'object' && 'id' in passengersToUse[0] 
          ? passengersToUse[0].id 
          : passengersToUse[0][0];
        const firstPassengerId = passengerTabs[0]?.id || unSelectedPassengerId;
        
        setSelectedPassengerId(firstPassengerId);
        
        // Map first passenger to form
        let mappedForm: PayeeFormData | null = null;
        if (orderPassengers && orderPassengers[firstPassengerId]) {
          const managePassenger = orderPassengers[firstPassengerId];
          mappedForm = mapManagePassengerToPayeeForm(
            managePassenger,
            orderEmail,
            localeLanguage,
            localeCountry
          );
          } else if (passengers.length > 0) {
          const primaryPassenger = findPassengerById(passengers, firstPassengerId) || passengers[0];
          mappedForm = mapPassengerToPayeeForm(primaryPassenger);
          }
        
        if (mappedForm) {
          setPayeeFormData({
            ...mappedForm,
            language: localeLanguage,
            country: localeCountry,
            officeId: sessionOfficeId,
          });
        }
        setFormErrors({});
        setIsInitialized(true);
      }
    }
  }, [
    passengers,
    selectedPassengerId,
    initialFormData,
    sessionOfficeId,
    localeLanguage,
    localeCountry,
    setSelectedPassengerId,
    setPayeeFormData,
    isInitialized,
    passengerTabs,
    orderPassengers,
    orderEmail,
  ]);
  // Sync sessionOfficeId into form once session loads
  useEffect(() => {
    if (!sessionOfficeId) return;
    if (initialFormData && localFormData) {
      setLocalFormData((prev) =>
        prev ? { ...prev, officeId: sessionOfficeId } : null,
      );
    } else if (!initialFormData && payeeFormData && !payeeFormData.officeId) {
      updatePayeeFormField("officeId", sessionOfficeId);
    }
  }, [sessionOfficeId]);

  // Get current form data - use local state for resend mode, store state for normal mode
  // Ensure formData is never null or undefined
  const currentFormData =
    initialFormData && localFormData
      ? localFormData
      : payeeFormData || {
          firstName: "",
          lastName: "",
          email: "",
          language: localeLanguage,
          country: localeCountry,
          officeId: "",
          remarks: "",
        };

  const canSubmit =
    isFormValid(currentFormData) &&
    (!isRemarksRequired || Boolean(currentFormData.remarks?.trim()));

  // Active tab id: local for resend mode, store for normal mode
  const activeTabId = initialFormData ? localSelectedTabId : selectedPassengerId;

  // Handle tab selection
  const handleTabSelect = useCallback(
    (tabId: string) => {
      const resolvePassenger = (id: string): PayeeFormData | null => {
        if (orderPassengers && orderPassengers[id])
          return mapManagePassengerToPayeeForm(orderPassengers[id], orderEmail, localeLanguage, localeCountry);
        const passenger = findPassengerById(passengers, id);
        if (passenger) return mapPassengerToPayeeForm(passenger);
        // Fallback: read directly from passengerTabs (covers passengerTabsProp case)
        const tab = passengerTabs.find((t) => t.id === id);
        if (tab) return { firstName: tab.firstName, lastName: tab.lastName, email: "", language: localeLanguage, country: localeCountry, officeId: sessionOfficeId, remarks: "" };
        return null;
      };

      if (initialFormData) {
        // Resend mode — use local state only
        if (tabId === localSelectedTabId) {
          // Deselect: save current email then clear name+email
          setTabEmailMap((prev) => ({ ...prev, [tabId]: localFormData?.email || "" }));
          setLocalSelectedTabId("");
          setLocalFormData((prev) => prev ? { ...prev, firstName: "", lastName: "", email: "" } : null);
        } else {
          // Save current email for the tab we're leaving
          if (localSelectedTabId) {
            setTabEmailMap((prev) => ({ ...prev, [localSelectedTabId]: localFormData?.email || "" }));
          }
          setLocalSelectedTabId(tabId);
          const mapped = resolvePassenger(tabId);
          if (mapped) {
            // Restore saved email for this tab if it exists
            const restoredEmail = tabEmailMap[tabId] ?? mapped.email;
            setLocalFormData((prev) => prev ? { ...prev, firstName: mapped.firstName, lastName: mapped.lastName, email: restoredEmail } : null);
          }
        }
        setFormErrors({});
        return;
      }

      // Normal mode — use store
      if (tabId === selectedPassengerId) {
        setSelectedPassengerId("");
        setPayeeFormData({ ...payeeFormData, firstName: "", lastName: "", email: "" });
        setFormErrors({});
        return;
      }
      setSelectedPassengerId(tabId);
      const mapped = resolvePassenger(tabId);
      if (mapped) {
        setPayeeFormData({ ...mapped, language: localeLanguage, country: localeCountry, officeId: sessionOfficeId, remarks: payeeFormData?.remarks || "" });
      }
      setFormErrors({});
    },
    [passengers, passengerTabs, initialFormData, orderPassengers, localeLanguage, localeCountry, sessionOfficeId, selectedPassengerId, localSelectedTabId, localFormData, tabEmailMap, payeeFormData, setSelectedPassengerId, setPayeeFormData],
  );

  // Handle form field change
  const handleFormChange = useCallback(
    (field: keyof PayeeFormData, value: string) => {
      if (initialFormData && localFormData) {
        // Resend mode - update local state
        setLocalFormData((prev) => (prev ? { ...prev, [field]: value } : null));
      } else {
        // Normal mode - update store state
        updatePayeeFormField(field, value);
      }

      // Validate field and update errors
      const fieldError = validateField(field, value);
      setFormErrors((prev) => ({
        ...prev,
        [field]: fieldError,
      }));
    },
    [initialFormData, localFormData, updatePayeeFormField],
  );

  // Handle confirm button click
  const handleConfirm = useCallback(() => {
    const dataToValidate = currentFormData;

    // Validate entire form
    const errors = validatePayeeForm(dataToValidate);
    if (isRemarksRequired && !dataToValidate.remarks?.trim()) {
      errors.remarks = "Remarks is required";
    }
    setFormErrors(errors);

    // Only proceed if form is valid
    if (
      isFormValid(dataToValidate) &&
      (!isRemarksRequired || Boolean(dataToValidate.remarks?.trim()))
    ) {
      onConfirm(dataToValidate);
    }
  }, [currentFormData, isRemarksRequired, onConfirm]);

  const hasPassengerDetails = Boolean(
    currentFormData?.firstName?.trim() || currentFormData?.lastName?.trim() || currentFormData?.email?.trim(),
  );

  const handleDeselect = useCallback(() => {
    if (activeTabId !== "") {
      handleTabSelect(activeTabId);
      return;
    }
    handleFormChange("firstName", "");
    handleFormChange("lastName", "");
    handleFormChange("email", "");
    setFormErrors({});
  }, [activeTabId, handleTabSelect, handleFormChange]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles.container} role="region" aria-label="Payee Details">

        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerSubTitle}>
              Recipient details for payment
            </div>
            <div>
              {/* Passenger Tabs - Only show when not using initialFormData and have passengers */}
              {passengerTabs.length > 0 && (
                <PayeeDetailsTabs
                  tabs={passengerTabs}
                  selectedTabId={activeTabId}
                  onTabSelect={handleTabSelect}
                  disabled={uiLocked}
                />
              )}
            </div>
          </div>
          <div className={styles.headerRight}>
            {!isPostOrder &&
              <div className={styles.totalPayable}>
                <span className={styles.totalLabel}>Total Payable:</span>
                <span className={styles.totalAmount}>
                  {currency} {totalPayable}
                </span>
              </div>
            }
            <button
              className={styles.deselectPaxContainer}
              onClick={handleDeselect}
              type="button"
              disabled={uiLocked || !hasPassengerDetails}
            >
              Clear Recipient Details
            </button>
          </div>
        </div>

      {/* Content */}
      <div className={styles.content}>
        <div className={styles.formContainer}>
          {/* Form */}
          <div
            role="tabpanel"
            id={`payee-panel-${selectedPassengerId || "resend"}`}
            aria-labelledby={`payee-tab-${selectedPassengerId || "resend"}`}
          >
            <PayeeDetailsForm
              formData={currentFormData}
              formErrors={formErrors}
              onFormChange={handleFormChange}
              disabled={loading}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        {showCancelButton && (
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onClose}
            disabled={loading}
            aria-label="Cancel"
          >
            Cancel
          </button>
        )}
        <ComponentVisibilityWrapper
                        type="component"
                        featureUI_ID={currentFeatureUIID}
                        componentUI_ID={UI_KEY_Translation.components["paymentConfirmAndSendBtn"]}
                        // fieldUI_ID={UI_KEY_Translation.fields["paymentConfirmAndSendBtn"]}
                        defaultVisible={true}
                        defaultEnable={true}
                      >
        <button
          type="button"
          className={styles.confirmButton}
          onClick={handleConfirm}
          disabled={loading || uiLocked || !canSubmit}
          aria-label="Confirm payment details"
        >
          {loading ? (
            <>
              <span className={styles.spinner} />
              {initialFormData ? "Sending..." : "Processing..."}
            </>
          ) : initialFormData ? (
            "Resend Payment Link"
          ) : (
            "Confirm & Send"
          )}
        </button>
        </ComponentVisibilityWrapper>
      </div>
    </div>
  );
}
