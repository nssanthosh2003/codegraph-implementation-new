/**
 * PayeeDetailsForm Component
 * Form fields for payee information input
 */
"use client";

import React, { useState, useEffect } from 'react'
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils'
import { fieldMiddleWare } from '@/shared/services/middleware/feature-mapping/field.middleware'
import { useFieldPermission } from '@/shared/hooks/useFieldPermission'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import UI_KEY_Translation from '@/ui-key-translation.json'
import { type Country } from '@/shared/services/searchPanel'
import { usePaymentStore } from '@/modules/prime-booking/components/payment-link/stores/paymentStore'
import { useCallback } from 'react'
import { InputField } from '@nevioservicecenter/design-system'
import type { PayeeDetailsFormProps, PayeeFormData } from './types'
import * as styles from './PayeeDetailsForm.css'

export function PayeeDetailsForm({ formData, formErrors, onFormChange, disabled }: PayeeDetailsFormProps) {
  const currentFeatureUIID = useCurrentFeatureUIID()
  const remarksPermission = useFieldPermission(UI_KEY_Translation.fields['paymentRemarks'])
  const isRemarksRequired = remarksPermission.isRequired
  const searchPanelData = usePaymentStore((state) => state.searchPanelData)

  const countryOptions = (searchPanelData?.countries ?? [])
    .filter((c): c is Country => !!c?.countryname && !!c?.countrycode)
    .map((c) => ({ name: `${c.countryname} (${c.countrycode})`, code: c.countrycode! }))

  const filterCountries = useCallback((input: string) => {
    if (!input?.trim()) return countryOptions
    const query = input.trim().toLowerCase()
    const getRank = (o: { name: string; code: string }) => {
      if (o.code.toLowerCase().startsWith(query)) return 0
      if (o.name.toLowerCase().startsWith(query)) return 1
      if (o.code.toLowerCase().includes(query)) return 2
      if (o.name.toLowerCase().includes(query)) return 3
      return 4
    }
    return [...countryOptions]
      .filter((o) => o.code.toLowerCase().includes(query) || o.name.toLowerCase().includes(query))
      .sort((a, b) => getRank(a) - getRank(b) || a.name.localeCompare(b.name))
  }, [countryOptions])

  const handleInputChange = (field: keyof PayeeFormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    onFormChange(field, e.target.value)
  }

  const countryDisplayValue = countryOptions.find((o) => o.code === formData.country)?.name ?? ''
  const [countryInputValue, setCountryInputValue] = useState(countryDisplayValue)

  useEffect(() => {
    setCountryInputValue(countryDisplayValue)
  }, [formData.country])

  return (
    <div className={styles.formGrid}>
      {/* First Name */}
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components['payment']}
        fieldUI_ID={UI_KEY_Translation.fields['paymentFirstName']}
        defaultVisible={true}
        defaultEnable={true}
      >
      <div className={`${styles.formField} ${styles.formFieldHalf}`}>
        <label htmlFor="payee-firstName" className={styles.label}>
          First Name {fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentFirstName'], true) && <span className={styles.required}>*</span>}
        </label>
        <input
          id="payee-firstName"
          type="text"
          className={`${styles.input} ${formErrors.firstName ? styles.inputError : ""}`}
          value={formData.firstName}
          onChange={handleInputChange("firstName")}
          placeholder="Enter first name"
          disabled={disabled}
          required={fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentFirstName'], true)}
        />
        {formErrors.firstName && (
          <span className={styles.errorMessage}>{formErrors.firstName}</span>
        )}
      </div>
      </ComponentVisibilityWrapper>

      {/* Last Name */}
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components['payment']}
        fieldUI_ID={UI_KEY_Translation.fields['paymentLastName']}
        defaultVisible={true}
        defaultEnable={true}
      >
      <div className={`${styles.formField} ${styles.formFieldHalf}`}>
        <label htmlFor="payee-lastName" className={styles.label}>
          Last Name {fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentLastName'], true) && <span className={styles.required}>*</span>}
        </label>
        <input
          id="payee-lastName"
          type="text"
          className={`${styles.input} ${formErrors.lastName ? styles.inputError : ""}`}
          value={formData.lastName}
          onChange={handleInputChange("lastName")}
          placeholder="Enter last name"
          disabled={disabled}
          required={fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentLastName'], true)}
        />
        {formErrors.lastName && (
          <span className={styles.errorMessage}>{formErrors.lastName}</span>
        )}
      </div>
      </ComponentVisibilityWrapper>

      {/* Email Address */}
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components['payment']}
        fieldUI_ID={UI_KEY_Translation.fields['paymentEmail']}
        defaultVisible={true}
        defaultEnable={true}
      >
      <div className={`${styles.formField} ${styles.formFieldHalf}`}>
        <label htmlFor="payee-email" className={styles.label}>
          Email Address {fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentEmail'], true) && <span className={styles.required}>*</span>}
        </label>
        <input
          id="payee-email"
          type="email"
          className={`${styles.input} ${formErrors.email ? styles.inputError : ""}`}
          value={formData.email}
          onChange={handleInputChange("email")}
          placeholder="Enter email address"
          disabled={disabled}
          required={fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentEmail'], true)}
        />
        {formErrors.email && (
          <span className={styles.errorMessage}>{formErrors.email}</span>
        )}
      </div>
      </ComponentVisibilityWrapper>
      <div>&nbsp;</div>

      {/* Language */}
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components['payment']}
        fieldUI_ID={UI_KEY_Translation.fields['paymentLanguage']}
        defaultVisible={true}
        defaultEnable={true}
      >
      <div className={`${styles.formField} ${styles.formFieldHalf}`}>
        <label htmlFor="payee-language" className={styles.label}>
          Language {fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentLanguage'], true) && <span className={styles.required}>*</span>}
        </label>
        <input
          id="payee-language"
          type="text"
          className={`${styles.input} ${formErrors.language ? styles.inputError : ""}`}
          value={formData.language}
          onChange={handleInputChange("language")}
          placeholder="Enter language"
          disabled={disabled}
          required={fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentLanguage'], true)}
        />
        {formErrors.language && (
          <span className={styles.errorMessage}>{formErrors.language}</span>
        )}
      </div>
      </ComponentVisibilityWrapper>

      {/* Country */}
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components['payment']}
        fieldUI_ID={UI_KEY_Translation.fields['paymentCountry']}
        defaultVisible={true}
        defaultEnable={true}
      >
      <div className={`${styles.formField} ${styles.formFieldHalf} ${styles.countryFieldWrapper}`}>
        <InputField
          type="searchable-dropdown"
          label="Country"
          optionKey="name"
          value={countryInputValue}
          placeholder="Enter Country"
          required={fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentCountry'], true)}
          filterFunction={filterCountries}
          disableSort={true}
          error={formErrors.country ? [{ condition: true, message: formErrors.country }] : []}
          disabled={disabled}
          onChange={(value: string) => {
            setCountryInputValue(value)
            const selected = countryOptions.find((o) => o.name === value)
            if (selected) onFormChange('country', selected.code)
            else if (!value.trim()) onFormChange('country', '')
          }}
          iconVisible={true}
        />
      </div>
      </ComponentVisibilityWrapper>

      {/* Office ID */}
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components['payment']}
        fieldUI_ID={UI_KEY_Translation.fields['paymentOrderId']}
        defaultVisible={true}
        defaultEnable={true}
      >
      <div className={`${styles.formField} ${styles.formFieldHalf}`}>
        <label htmlFor="payee-officeId" className={styles.label}>
          Office ID {fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentOrderId'], true) && <span className={styles.required}>*</span>}
        </label>
        <input
          id="payee-officeId"
          type="text"
          className={`${styles.input} ${formErrors.officeId ? styles.inputError : ""}`}
          value={formData.officeId}
          onChange={handleInputChange("officeId")}
          placeholder="Enter office ID"
          disabled={disabled}
          required={fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components['payment'], UI_KEY_Translation.fields['paymentOrderId'], true)}
        />
        {formErrors.officeId && (
          <span className={styles.errorMessage}>{formErrors.officeId}</span>
        )}
      </div>
      </ComponentVisibilityWrapper>

      {/* Empty cell for alignment */}
      <div className={styles.formFieldHalf} />

      {/* Remarks */}
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components['payment']}
        fieldUI_ID={UI_KEY_Translation.fields['paymentRemarks']}
        defaultVisible={true}
        defaultEnable={true}
      >
      <div className={`${styles.formField} ${styles.span3}`}>
        <label htmlFor="payee-remarks" className={styles.label}>
          Remarks{isRemarksRequired && <span className={styles.required}> *</span>}
        </label>
        <textarea
          id="payee-remarks"
          className={`${styles.textarea} ${formErrors.remarks ? styles.inputError : ""}`}
          value={formData.remarks}
          onChange={handleInputChange("remarks")}
          placeholder="Enter remarks"
          rows={2}
          maxLength={2000}
          disabled={disabled}
          required={isRemarksRequired}
          aria-required={isRemarksRequired}
        />
        <div className={styles.characterCounter}>
          {formData.remarks.length}/2000
        </div>
        {formErrors.remarks && (
          <span className={styles.errorMessage}>{formErrors.remarks}</span>
        )}
      </div>
      </ComponentVisibilityWrapper>
    </div>
  );
}
