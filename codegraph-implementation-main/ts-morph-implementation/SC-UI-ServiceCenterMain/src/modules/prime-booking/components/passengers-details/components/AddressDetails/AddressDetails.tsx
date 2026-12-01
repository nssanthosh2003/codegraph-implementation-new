import React from 'react'
import { InputField, Button } from '@nevioservicecenter/design-system'
import { themeVars } from '@nevioservicecenter/design-system/theme'
import { useI18n } from '@/common/contexts/i18n-context'
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils'
import { fieldMiddleWare } from '@/shared/services/middleware'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import keyTrans from '@/ui-key-translation.json'
import { AddressInfo, PassengerErrorType } from '../../models/PassengerDetails.models'
import { getTestId } from '../../utils/PassengerDetails.utils'
import * as styles from './AddressDetails.css'
import type { AddressDetailsProps } from '../../models/AddressDetails.models'
import { FieldConfig } from '../../models/Config.models'
import { getErrorScenario, getNameFromAllowedValues, getValueFromAllowedValues } from '../../utils/PassengerCommon.utils'
import { isPassengerFieldRequired } from '../../utils/requiredField.utils'
import { type HomeLabels } from '@/common/types/home-labels'
import countryData from '../../store/countries.config.json'
export function AddressDetails({
    passengerId,
    addressIndex,
    currentFormData,
    currentFormErrorData,
    onFieldChange,
    onErrorChange,
    onRemoveAddress,
    fieldConfigs,
    isFirstForm,
    isFormLocked = false
}: AddressDetailsProps) {

    const { getHomeLabel } = useI18n()
    const currentFeatureUIID = useCurrentFeatureUIID()
    const isRequired = (fieldKey: Parameters<typeof isPassengerFieldRequired>[1]) =>
        isPassengerFieldRequired(currentFeatureUIID, fieldKey)

    // Handle field changes with validation and error management
    const handleFieldChange = (fieldName: keyof AddressInfo, value: string, errorScenariosResult: Array<{ condition: boolean; message: string }>) => {
        if (isFormLocked) {
            return;
        }

        // Update the field value first
        onFieldChange(fieldName, value);

        // Check if any of the error scenarios have a true condition (meaning there's an error)
        const hasError = errorScenariosResult.some(scenario => scenario.condition === true);

        // Set error state based on validation result
        const errorType = hasError ? PassengerErrorType.TRUE : PassengerErrorType.FALSE;
        onErrorChange(fieldName, errorType);
    }

    // Note: Dropdown initialization is now handled directly in the reducer's resetPassenger action
    // No longer need useEffect that watches resetFlag for dropdown initialization

    const renderAddressField = (fieldConfig: FieldConfig) => {
        const fieldId = fieldConfig.ui_id;
        const errorScenarios = getErrorScenario(fieldConfig.validation);

        switch (fieldId) {
            case keyTrans.fields['addressCategory']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["addressDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["addressCategory"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <InputField
                                type="dropdown"
                                label={getHomeLabel("addressPurpose" as keyof HomeLabels, "Address Purpose")}
                                aria-label={getHomeLabel("addressPurpose" as keyof HomeLabels, "Address Purpose")}
                                options={fieldConfig.allowedValues}
                                optionKey="name"
                                value={getNameFromAllowedValues(currentFormData.addressPurpose, fieldConfig.allowedValues)}
                                onChange={(value) => handleFieldChange('addressPurpose', getValueFromAllowedValues(value, fieldConfig.allowedValues), errorScenarios(getValueFromAllowedValues(value, fieldConfig.allowedValues)))}
                                required={isRequired('addressPurpose')}
                                requiredFieldColor={themeVars.color.primary3}
                                error={errorScenarios(currentFormData?.addressPurpose || '')}
                                testId={getTestId('passengers_addresspurpose', addressIndex)}
                                disabled={isFormLocked}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['addressStreet']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["addressDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["addressStreet"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <InputField
                                placeholder={getHomeLabel("Enter_street_address" as keyof HomeLabels, "Enter street address")}
                                value={currentFormData?.street || ''}
                                onChange={(value: string) => handleFieldChange('street', value, errorScenarios(value))}
                                label={getHomeLabel("street", "Street Address")}
                                aria-label={getHomeLabel("street", "Street Address")}
                                required={isRequired('street')}
                                requiredFieldColor={themeVars.color.primary3}
                                error={errorScenarios(currentFormData?.street || '', currentFormErrorData?.street)}
                                testId={getTestId('passengers_street', addressIndex)}
                                disabled={isFormLocked}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['addressCity']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["addressDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["addressCity"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <InputField
                                placeholder={getHomeLabel("Enter_city" as keyof HomeLabels, "Enter city")}
                                value={currentFormData?.city || ''}
                                onChange={(value: string) => handleFieldChange('city', value, errorScenarios(value))}
                                label={getHomeLabel("city", "City")}
                                aria-label={getHomeLabel("city", "City")}
                                required={isRequired('city')}
                                requiredFieldColor={themeVars.color.primary3}
                                error={errorScenarios(currentFormData?.city || '', currentFormErrorData?.city)}
                                testId={getTestId('passengers_city', addressIndex)}
                                disabled={isFormLocked}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )


            case keyTrans.fields['addressState']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["addressDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["addressState"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <InputField
                                placeholder={getHomeLabel("Enter_state" as keyof HomeLabels, "Enter state")}
                                value={currentFormData?.state || ''}
                                onChange={(value: string) => handleFieldChange('state', value.slice(0, 2), errorScenarios(value.slice(0, 2)))}
                                label={getHomeLabel("state", "State")}
                                aria-label={getHomeLabel("state", "State")}
                                required={isRequired('state')}
                                requiredFieldColor={themeVars.color.primary3}
                                error={errorScenarios(currentFormData?.state || '', currentFormErrorData?.state)}
                                testId={getTestId('passengers_state', addressIndex)}
                                disabled={isFormLocked}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['addressCountry']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["addressDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["addressCountry"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <InputField
                                type="searchable-dropdown"
                                placeholder={getHomeLabel("Select Country" as keyof HomeLabels, "Select Country")}
                                label={getHomeLabel("country", "Country")}
                                aria-label={getHomeLabel("country", "Country")}
                                filterFunction={(input: string) => countryData.Country.dropdown.filter(option =>
                                    option.name.toLowerCase().includes(input.toLowerCase())
                                )}
                                optionKey="name"
                                value={getNameFromAllowedValues(currentFormData?.country || '', countryData.Country.dropdown)}
                                onChange={(value) => handleFieldChange('country', getValueFromAllowedValues(value, countryData.Country.dropdown), errorScenarios(getValueFromAllowedValues(value, countryData.Country.dropdown)))}
                                required={isRequired('country')}
                                requiredFieldColor={themeVars.color.primary3}
                                error={errorScenarios(currentFormData?.country || '', currentFormErrorData?.country)}
                                testId={getTestId('passengers_country', addressIndex)}
                                disabled={isFormLocked}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['addressPostalCode']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["addressDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["addressPostalCode"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div className={styles.postalCodeWithDeleteContainer}>
                            <div className={styles.postalCodeFieldContainer}>
                                <InputField
                                    placeholder={getHomeLabel("Enter_postal_code" as keyof HomeLabels, "Enter postal code")}
                                    value={currentFormData?.postalCode || ''}
                                    onChange={(value: string) => handleFieldChange('postalCode', value, errorScenarios(value))}
                                    label={getHomeLabel("postalcode", "Postal Code")}
                                    aria-label={getHomeLabel("postalcode", "Postal Code")}
                                    required={isRequired('postalCode')}
                                    requiredFieldColor={themeVars.color.primary3}
                                    error={errorScenarios(currentFormData?.postalCode || '', currentFormErrorData?.postalCode)}
                                    testId={getTestId('passengers_postalcode', addressIndex)}
                                    disabled={isFormLocked}
                                />
                            </div>

                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            default:
                return null
        }
    }

        return (
                <ComponentVisibilityWrapper
                    type="component"
                    featureUI_ID={currentFeatureUIID}
                    componentUI_ID={keyTrans.components["addressDetailsForm"]}
                    defaultVisible={true}
                    defaultEnable={true}
                >
                <div className={styles.addressDetailsContainer}>
            {/* Only show title for the first form */}
            {isFirstForm && (
                <h4 className={styles.sectionTitle}>{getHomeLabel("addressinfo" as keyof HomeLabels, "Billing Address")}</h4>
            )}

            {/* Address Details Fields Grid */}
            <div className={styles.gridContainer}>
                {fieldConfigs.map(renderAddressField)}
                {/* Delete button positioned next to postal code */}
            {!isFirstForm && (
                <div >
                    <ComponentVisibilityWrapper
                        type="component"
                        featureUI_ID={currentFeatureUIID}
                        componentUI_ID={keyTrans.components["addressRemoveBtn"]}
                        defaultVisible={true}
                        defaultEnable={true}
                    >
                    <button
                        type="button"
                        onClick={() => {
                            if (isFormLocked) {
                                return
                            }

                            onRemoveAddress()
                        }}
                        disabled={isFormLocked}
                        className={styles.removeButton}
                        title="Remove address"
                        aria-label={`Remove address ${addressIndex + 1}`}
                        data-testId={getTestId('passengers_removeaddress', addressIndex)}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor">
                            <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
                        </svg>
                    </button>
                    </ComponentVisibilityWrapper>
                </div>
            )}
            </div>
            
        </div>
        </ComponentVisibilityWrapper>
    )
}