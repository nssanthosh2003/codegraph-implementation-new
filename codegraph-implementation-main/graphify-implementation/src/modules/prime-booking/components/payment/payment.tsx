"use client";

import { useState, useRef, useEffect } from "react";
import { useGlobalStore } from "@/common/store/globalStore";
import { useI18n } from "@/common/contexts/i18n-context";
import { InputField } from "@nevioservicecenter/design-system";
import { type Country } from "@/shared/services/searchPanel";
import { useSearchPanelData } from "@/common/hooks/use-search-panel-data";
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils";
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper";
import { useFieldPermission } from "@/shared/hooks/useFieldPermission";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { fieldMiddleWare } from "@/shared/services/middleware/feature-mapping/field.middleware";
import * as styles from "./payment.css";
import { useSalesforceCustomer } from "@/common/components/CustomerInfo/useSalesforceCustomer";

interface ProcessedPassenger {
  isPrimary?: boolean;
  passengerTypeCode?: string;
  contactDetails?: {
    email?: Array<{ emailAddress: string }>;
    mobile?: Array<{ number: string }>;
  };
}

export default function Payment() {
  const {
    checkoutData,
    orderId,
    passengers,
    setPaymentDetailsConfirmed,
    setPaymentFormValid,
    getSearchPanelData,
  } = useGlobalStore();
  const [error, setError] = useState<string | null>(null);
  const { getHomeLabel } = useI18n();

  const { displayName, displayEmail, displayPhone, displayFFN } =
    useSalesforceCustomer();
  // Feature UI ID for ComponentVisibilityWrapper
  const currentFeatureUIID = useCurrentFeatureUIID();
  const remarksPermission = useFieldPermission(
    UI_KEY_Translation.fields["paymentRemarks"],
  );
  const isRemarksRequired = remarksPermission.isRequired;

  const getPrimaryContactFromPassengers = () => {
    // Use passengers data from global store - handle the actual structure
    if (!passengers || !Array.isArray(passengers) || passengers.length === 0) {
      console.error("Cannot get contact: No passenger details found");
      return { email: "", phoneNumber: "" };
    }

    // Get the passenger details object (first item contains the complete structure)
    const passengerDetails = passengers[0];

    // Check if we have processedApiData (the actual passenger array)
    if (
      passengerDetails?.processedApiData &&
      Array.isArray(passengerDetails.processedApiData)
    ) {
      const processedPassengers = passengerDetails.processedApiData;

      // Look for primary passenger first
      const primaryPassenger = processedPassengers.find(
        (p: ProcessedPassenger) => p.isPrimary === true,
      );

      // If no primary, fallback to first adult passenger
      const targetPassenger =
        primaryPassenger ||
        processedPassengers.find(
          (p: ProcessedPassenger) => p.passengerTypeCode === "ADT",
        );

      if (targetPassenger?.contactDetails) {
        // Extract email from the contactDetails structure
        const emailContact = targetPassenger.contactDetails.email?.[0];
        const mobileContact = targetPassenger.contactDetails.mobile?.[0];

        return {
          email: emailContact?.emailAddress || "",
          phoneNumber: mobileContact?.number || "",
        };
      }
    }

    // Return empty values if no valid passenger found
    return { email: "", phoneNumber: "" };
  };

  // state variable
  const [formData, setFormData] = useState(() => {
    const primaryContact = getPrimaryContactFromPassengers();
    return {
      orderId: orderId as string,
      email: primaryContact.email as string,
      phoneNumber: primaryContact.phoneNumber as string,
      country: "",
      language: "",
      remarks: "",
    };
  });

  const [isCountryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [isLanguageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countries, setCountries] = useState<Country[]>([]);
  const [isLoadingCountries, setIsLoadingCountries] = useState(true);
  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const languageDropdownRef = useRef<HTMLDivElement>(null);
  const { searchPanelData } = useSearchPanelData();

  // Sync orderId from global store to form data
  useEffect(() => {
    if (orderId && orderId !== formData.orderId) {
      setFormData((prev) => ({
        ...prev,
        orderId: orderId as string,
      }));
    }
  }, [orderId]);

  // Load countries from search panel data when component mounts
  useEffect(() => {
    const loadCountries = async () => {
      try {
        setIsLoadingCountries(true);
        if (searchPanelData?.countries) {
          const validCountries = searchPanelData.countries.filter(
            (country): country is Country =>
              country !== null &&
              country !== undefined &&
              country.countryname !== null &&
              country.countryname !== undefined,
          );
          setCountries(
            [...validCountries].sort(
              (a, b) => a.countryname!.localeCompare(b.countryname!) || 0,
            ),
          );
        } else {
          setCountries([]);
        }
      } catch (error) {
        console.error("❌ Failed to load countries:", error);
        // Fallback to empty array if loading fails
        setCountries([]);
      } finally {
        setIsLoadingCountries(false);
      }
    };

    loadCountries();
  }, [getSearchPanelData]);

  const languages = [
    { code: "en", name: "English" },
    { code: "de", name: "German" },
    { code: "fr", name: "French" },
    { code: "es", name: "Spanish" },
    { code: "it", name: "Italian" },
    { code: "nl", name: "Dutch" },
    { code: "fi", name: "Finnish" },
  ];

  // Auto-populate Order ID and contact details from checkout data
  useEffect(() => {
    // Auto-populate contact details from checkout data passengers
    if (checkoutData?.passengers && checkoutData.passengers.length > 0) {
      const firstPassenger = checkoutData.passengers[0];
      // For now, we can set default values or get from different source
      // Since the structure might be different in checkout data
    }
  }, [checkoutData]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        countryDropdownRef.current &&
        !countryDropdownRef.current.contains(event.target as Node)
      ) {
        setCountryDropdownOpen(false);
      }
      if (
        languageDropdownRef.current &&
        !languageDropdownRef.current.contains(event.target as Node)
      ) {
        setLanguageDropdownOpen(false);
      }
    };

    if (isCountryDropdownOpen || isLanguageDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isCountryDropdownOpen, isLanguageDropdownOpen]);

  // Form validation follows the permission state for remarks.
  const isFormValid = () => {
    const { orderId, email, phoneNumber, country, language, remarks } = formData;
    return !!(
      orderId?.trim() &&
      email?.trim() &&
      phoneNumber?.trim() &&
      country?.trim() &&
      language?.trim() &&
      (!isRemarksRequired || remarks?.trim())
    );
  };

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => {
      const updatedData = { ...prev, [field]: value };

      // Check if form is valid with the new data
      const newFormData = updatedData;
      const isValid = !!(
        newFormData.orderId?.trim() &&
        newFormData.email?.trim() &&
        newFormData.phoneNumber?.trim() &&
        newFormData.country?.trim() &&
        newFormData.language?.trim() &&
        (!isRemarksRequired || newFormData.remarks?.trim())
      );

      // Update global state
      setPaymentFormValid(isValid);

      if (isValid) {
        setPaymentDetailsConfirmed(true);
      } else {
        setPaymentDetailsConfirmed(false);
      }
      return updatedData;
    });
  };

  // Update form validation on initial load and when form data changes
  useEffect(() => {
    const isValid = isFormValid();
    setPaymentFormValid(isValid);
    if (isValid) {
      setPaymentDetailsConfirmed(true);
    } else {
      setPaymentDetailsConfirmed(false);
    }
  }, [
    formData.orderId,
    formData.email,
    formData.phoneNumber,
    formData.country,
    formData.language,
    setPaymentFormValid,
    setPaymentDetailsConfirmed,
  ]);

  const getPhoneNumberLength = () => {
    const result = countries.find(
      (e) => e.countryname?.toLowerCase() === formData.country.toLowerCase(),
    );

    if (result) {
      return result.phnolength;
    }
    return "";
  };

  // Helper to check if country is valid
  const isCountryValid = () =>
    countries.some(
      (e) => e.countryname?.toLowerCase() === formData.country.toLowerCase(),
    );

  // Helper to check if language is valid
  const isLanguageValid = () =>
    languages.some(
      (e) => e.name.toLowerCase() === formData.language.toLowerCase(),
    );

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["payment"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div className={styles.container}>
        <div className={styles.contentWrapper}>
          <header className={styles.header}>
            {getHomeLabel("payment_notification", "Payment Notification")}
          </header>
          <div className={styles.formSection}>
            <div className={styles.formGrid}>
              <ComponentVisibilityWrapper
                type="field"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["payment"]}
                fieldUI_ID={UI_KEY_Translation.fields["paymentOrderId"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <div>
                  <InputField
                    label={getHomeLabel("order_id", "Order ID")}
                    value={formData.orderId}
                    placeholder={getHomeLabel(
                      "order_id_placeholder",
                      "Order ID",
                    )}
                    required={fieldMiddleWare.isRequired(
                      currentFeatureUIID,
                      UI_KEY_Translation.components["payment"],
                      UI_KEY_Translation.fields["paymentOrderId"],
                      true,
                    )}
                    onChange={(value) => updateFormData("orderId", value)}
                  />
                </div>
              </ComponentVisibilityWrapper>
              <ComponentVisibilityWrapper
                type="field"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["payment"]}
                fieldUI_ID={UI_KEY_Translation.fields["paymentCountry"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <div>
                  <InputField
                    type="searchable-dropdown"
                    label={getHomeLabel("country", "Country")}
                    value={formData.country}
                    placeholder={
                      isLoadingCountries
                        ? "Loading countries..."
                        : getHomeLabel("select_country", "Select Country")
                    }
                    required={fieldMiddleWare.isRequired(
                      currentFeatureUIID,
                      UI_KEY_Translation.components["payment"],
                      UI_KEY_Translation.fields["paymentCountry"],
                      true,
                    )}
                    optionKey={"countryname"}
                    filterFunction={(value) => {
                      if (!value || value.trim() === "") return countries;
                      return countries.filter((e) => {
                        return (
                          e.countrycode
                            ?.toLowerCase()
                            .includes(value.toLowerCase()) ||
                          false ||
                          e.countryname
                            ?.toLowerCase()
                            .includes(value.toLowerCase()) ||
                          false
                        );
                      });
                    }}
                    onChange={(value) => updateFormData("country", value)}
                    iconVisible={true}
                    disabled={isLoadingCountries}
                    error={[
                      {
                        condition:
                          !isCountryValid() && formData.country.trim() !== "",
                        message: "Please select the country from the dropdown",
                      },
                    ]}
                  />
                </div>
              </ComponentVisibilityWrapper>
              <ComponentVisibilityWrapper
                type="field"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["payment"]}
                fieldUI_ID={UI_KEY_Translation.fields["paymentEmail"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <div>
                  <InputField
                    label={getHomeLabel("email", "Email")}
                    value={formData.email}
                    placeholder={getHomeLabel("email_placeholder", "Email")}
                    required={fieldMiddleWare.isRequired(
                      currentFeatureUIID,
                      UI_KEY_Translation.components["payment"],
                      UI_KEY_Translation.fields["paymentEmail"],
                      true,
                    )}
                    onChange={(value) => updateFormData("email", value)}
                    error={[
                      {
                        condition: formData.email.trim() === "",
                        message: "Email field should not be empty!",
                      },
                      {
                        condition:
                          formData.email.trim() !== "" &&
                          !/^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{1,253}\.[a-zA-Z]{2,}$/.test(
                            formData.email,
                          ),
                        message: "Email format is invalid",
                      },
                    ]}
                  />
                </div>
              </ComponentVisibilityWrapper>
              <ComponentVisibilityWrapper
                type="field"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["payment"]}
                fieldUI_ID={UI_KEY_Translation.fields["paymentPhone"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <div>
                  <InputField
                    label={getHomeLabel("phone", "Phone")}
                    value={formData.phoneNumber}
                    placeholder={getHomeLabel("phone_placeholder", "Phone")}
                    required={fieldMiddleWare.isRequired(
                      currentFeatureUIID,
                      UI_KEY_Translation.components["payment"],
                      UI_KEY_Translation.fields["paymentPhone"],
                      true,
                    )}
                    onChange={(value) => updateFormData("phoneNumber", value)}
                    error={[
                      {
                        condition:
                          !isCountryValid() && formData.country.trim() !== "",
                        message:
                          "Please select country, before enter phone-number",
                      },
                      {
                        condition:
                          formData.phoneNumber.trim() !== "" &&
                          !/^[0-9]+$/.test(formData.phoneNumber),
                        message: "Phone number cannot contain letters",
                      },
                      {
                        condition:
                          isCountryValid() &&
                          formData.phoneNumber.trim() !== "" &&
                          !countries.some(
                            (e) =>
                              e.countryname?.toLowerCase() ===
                                formData.country.toLowerCase() &&
                              e.phnolength ===
                                String(formData.phoneNumber.length),
                          ),
                        message: `Phone number length must be: ${getPhoneNumberLength()}`,
                      },
                    ]}
                  />
                </div>
              </ComponentVisibilityWrapper>
              <ComponentVisibilityWrapper
                type="field"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["payment"]}
                fieldUI_ID={UI_KEY_Translation.fields["paymentLanguage"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <div>
                  <InputField
                    type="searchable-dropdown"
                    label={getHomeLabel("language", "Language")}
                    value={formData.language}
                    placeholder={getHomeLabel(
                      "select_language",
                      "Select Language",
                    )}
                    required={fieldMiddleWare.isRequired(
                      currentFeatureUIID,
                      UI_KEY_Translation.components["payment"],
                      UI_KEY_Translation.fields["paymentLanguage"],
                      true,
                    )}
                    optionKey={"name"}
                    filterFunction={(value) => {
                      if (!value || value.trim() === "") return languages;
                      return languages.filter((e) => {
                        return (
                          e.code.toLowerCase().includes(value.toLowerCase()) ||
                          e.name.toLowerCase().includes(value.toLowerCase())
                        );
                      });
                    }}
                    onChange={(value) => updateFormData("language", value)}
                    iconVisible={true}
                    error={[
                      {
                        condition:
                          !isLanguageValid() && formData.language.trim() !== "",
                        message: "Select language from the list",
                      },
                    ]}
                  />
                </div>
              </ComponentVisibilityWrapper>
            </div>
            <ComponentVisibilityWrapper
              type="field"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["payment"]}
              fieldUI_ID={UI_KEY_Translation.fields["paymentRemarks"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <div className={styles.remarksSection}>
                <label className={styles.remarksLabel}>
                  {getHomeLabel("remarks", "Remarks")}
                  {isRemarksRequired && <span className={styles.requiredIndicator}> *</span>}
                </label>
                <div className={styles.remarksInputWrapper}>
                  <textarea
                    className={styles.remarksTextarea}
                    placeholder={getHomeLabel(
                      "remarks_placeholder",
                      "Additional notes for the payment notification..",
                    )}
                    value={formData.remarks}
                    onChange={(e) => updateFormData("remarks", e.target.value)}
                    rows={3}
                    required={isRemarksRequired}
                    aria-required={isRemarksRequired}
                  ></textarea>
                </div>
              </div>
            </ComponentVisibilityWrapper>
          </div>
        </div>
        {error && (
          <div className={styles.errorContainer}>
            <p className={styles.errorText}>
              <strong>Error:</strong> {error}
            </p>
          </div>
        )}
      </div>
    </ComponentVisibilityWrapper>
  );
}
