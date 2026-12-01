import React from 'react'
import { InputField, DOBPicker, Icon, Tooltip } from '@nevioservicecenter/design-system'
import { useI18n } from '@/common/contexts/i18n-context'
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils'
import { fieldMiddleWare } from '@/shared/services/middleware'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import keyTrans from '@/ui-key-translation.json'
import { TravelDocument, PassengerErrorType } from '../../models/PassengerDetails.models'
import { getTestId } from '../../utils/PassengerDetails.utils'
import { getDatePickerValue, mapTitleGender } from '../../utils/PersonalDetails.utils'
import { getExpiryDatePickerError, getIssuanceDatePickerError } from '../../utils/TravelDocuments.utils'
import * as styles from './TravelDocument.css'
import type { TravelDocumentsProps } from '../../models/TravelDocuments.models'
import { FieldConfig } from '../../models/Config.models'
import { getErrorScenario, getNameFromAllowedValues, getValueFromAllowedValues } from '../../utils/PassengerCommon.utils'
import { isPassengerFieldRequired } from '../../utils/requiredField.utils'
import { HomeLabels } from '@/common/types/home-labels'
import countryData from '../../store/countries.config.json'


export function TravelDocuments({
    travelDocumentIndex,
    currentFormData,
    currentFormErrorData,
    onFieldChange,
    onErrorChange,
    onRemoveTravelDocument,
    isFirstForm,
    fieldConfigs
}: TravelDocumentsProps) {

    const { getHomeLabel } = useI18n()
    const currentFeatureUIID = useCurrentFeatureUIID()
    const isRequired = (fieldKey: Parameters<typeof isPassengerFieldRequired>[1]) =>
        isPassengerFieldRequired(currentFeatureUIID, fieldKey)

    // Handle field changes with validation and error management
    const handleFieldChange = (fieldName: keyof TravelDocument, value: string | Date | undefined, errorScenariosResult: Array<{ condition: boolean; message: string }>) => {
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

    const renderTravelDocumentField = (fieldConfig: FieldConfig) => {
        const fieldId = fieldConfig.ui_id;
        const errorScenarios = getErrorScenario(fieldConfig.validation);
        switch (fieldId) {

            case keyTrans.fields['travelDocumentTitle']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["travelDocumentTitle"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <InputField
                                type="dropdown"
                                label={getHomeLabel("documentTitle" as keyof HomeLabels, "Title")}
                                aria-label={getHomeLabel("documentTitle" as keyof HomeLabels, "Title")}
                                options={fieldConfig.allowedValues}
                                optionKey="name"
                                value={getNameFromAllowedValues(currentFormData?.title, fieldConfig.allowedValues)}
                                onChange={(value) => {
                                    // Update title field
                                    const titleValue = getValueFromAllowedValues(value, fieldConfig.allowedValues);
                                    handleFieldChange('title', titleValue, errorScenarios(value));

                                    // Auto-update gender based on title
                                    const autoGender = mapTitleGender(titleValue, 'titleToGender');
                                    if (autoGender) {
                                        // Find gender field config to get the correct value format
                                        const genderFieldConfig = fieldConfigs.find(config => config.ui_id === keyTrans.fields['travelDocumentGender']);
                                        if (genderFieldConfig) {
                                            const genderValue = getValueFromAllowedValues(autoGender, genderFieldConfig.allowedValues);
                                            const genderErrorScenarios = getErrorScenario(genderFieldConfig.validation);
                                            handleFieldChange('gender', genderValue, genderErrorScenarios(genderValue));
                                        }
                                    }
                                }}
                                required={fieldMiddleWare.isRequired(currentFeatureUIID, keyTrans.components["travelDocumentDetailsForm"], keyTrans.fields["travelDocumentTitle"], true)}
                                error={errorScenarios(currentFormData?.title || '')}
                                testId={getTestId('passengers_documentTitle', travelDocumentIndex)}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['travelDocumentFirstName']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["travelDocumentFirstName"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <div className={styles.labelWithIcon}>
                                <Tooltip
                                    content="First name must contain only letters and spaces (1-50 characters)"
                                    position="bottom"
                                    size='xs'
                                    trigger="hover"
                                >
                                    <span>
                                        {getHomeLabel("documentFirstName" as keyof HomeLabels, "First Name")}
                                        {fieldMiddleWare.isRequired(currentFeatureUIID, keyTrans.components["travelDocumentDetailsForm"], keyTrans.fields["travelDocumentFirstName"], true) && (
                                            <span className={styles.requiredAsterisk}>*</span>
                                        )}
                                    </span>
                                    <span className={styles.labelIcon}><Icon variant='info' /></span>
                                </Tooltip>
                            </div>
                            <InputField
                                placeholder={getHomeLabel("Enter_FirstName" as keyof HomeLabels, "Enter First Name")}
                                value={currentFormData?.firstName || ''}
                                onChange={(value: string) => handleFieldChange('firstName', value, errorScenarios(value))}
                                label=""
                                aria-label={getHomeLabel("documentFirstName" as keyof HomeLabels, "First Name")}
                                required={isRequired('travelDocumentFirstName')}
                                error={errorScenarios(currentFormData?.firstName || '', currentFormErrorData?.firstName)}
                                testId={getTestId('passengers_documentFirstName', travelDocumentIndex)}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['travelDocumentLastName']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["travelDocumentLastName"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <div className={styles.labelWithIcon}>
                                <Tooltip
                                    content="Last name must contain only letters and spaces (1-50 characters)"
                                    position="bottom"
                                    size='xs'
                                    trigger="hover"
                                >
                                    <span>
                                        {getHomeLabel("documentLastName" as keyof HomeLabels, "Last Name")}
                                        {fieldMiddleWare.isRequired(currentFeatureUIID, keyTrans.components["travelDocumentDetailsForm"], keyTrans.fields["travelDocumentLastName"], true) && (
                                            <span className={styles.requiredAsterisk}>*</span>
                                        )}
                                    </span>
                                    <span className={styles.labelIcon}><Icon variant='info' /></span>
                                </Tooltip>
                            </div>
                            <InputField
                                placeholder={getHomeLabel("Enter_LastName" as keyof HomeLabels, "Enter Last Name")}
                                value={currentFormData?.lastName || ''}
                                onChange={(value: string) => handleFieldChange('lastName', value, errorScenarios(value))}
                                label=""
                                aria-label={getHomeLabel("documentLastName" as keyof HomeLabels, "Last Name")}
                                required={isRequired('travelDocumentLastName')}
                                error={errorScenarios(currentFormData?.lastName || '', currentFormErrorData?.lastName)}
                                testId={getTestId('passengers_documentLastName', travelDocumentIndex)}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['travelDocumentGender']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                            <ComponentVisibilityWrapper
                                type="field"
                                featureUI_ID={currentFeatureUIID}
                                componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
                                fieldUI_ID={keyTrans.fields["travelDocumentGender"]}
                                defaultVisible={true}
                                defaultEnable={true}
                            >
                        <div>
                            <InputField
                                type="dropdown"
                                label={getHomeLabel("gender", "Gender")}
                                aria-label={getHomeLabel("gender", "Gender")}
                                options={fieldConfig.allowedValues}
                                optionKey="name"
                                value={getNameFromAllowedValues(currentFormData.gender, fieldConfig.allowedValues)}
                                onChange={(value: string) => {
                                    const genderValue = getValueFromAllowedValues(value, fieldConfig.allowedValues);
                                    handleFieldChange('gender', genderValue, errorScenarios(genderValue));

                                    // Auto-update title based on gender, skip if current title is Dr
                                    const currentTitle = currentFormData.title?.toLowerCase().trim();
                                    const autoTitle = mapTitleGender(genderValue, 'genderToTitle');
                                    if (autoTitle && currentTitle !== 'dr') {
                                        const titleFieldConfig = fieldConfigs.find(config => config.ui_id === keyTrans.fields['travelDocumentGender']);
                                        if (titleFieldConfig) {
                                            const titleValue = getValueFromAllowedValues(autoTitle, titleFieldConfig.allowedValues);
                                            const titleErrorScenarios = getErrorScenario(titleFieldConfig.validation);
                                            handleFieldChange('title', titleValue, titleErrorScenarios(titleValue));
                                        }
                                    }
                                }}
                                required={fieldMiddleWare.isRequired(currentFeatureUIID, keyTrans.components["personalDetailsForm"], keyTrans.fields["passengerGender"], true)}
                                testId={getTestId('passengers_gender', travelDocumentIndex)}
                                error={errorScenarios(currentFormData.gender)}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )


            case keyTrans.fields['travelDocumentType']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["travelDocumentType"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <InputField
                                type="dropdown"
                                label={getHomeLabel("documentType" as keyof HomeLabels, "Document Type")}
                                aria-label={getHomeLabel("documentType" as keyof HomeLabels, "Document Type")}
                                options={fieldConfig.allowedValues}
                                optionKey="name"
                                value={getNameFromAllowedValues(currentFormData?.DocumentType, fieldConfig.allowedValues)}
                                onChange={(value) => handleFieldChange('DocumentType', getValueFromAllowedValues(value, fieldConfig.allowedValues), errorScenarios(getValueFromAllowedValues(value, fieldConfig.allowedValues)))}
                                required={isRequired('travelDocumentType')}
                                error={errorScenarios(currentFormData?.DocumentType || '')}
                                testId={getTestId('passengers_documenttype', travelDocumentIndex)}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['travelDocumentNumber']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["travelDocumentNumber"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <InputField
                                placeholder={getHomeLabel("Enter_document_number" as keyof HomeLabels, "Enter document number")}
                                value={currentFormData?.number || ''}
                                onChange={(value: string) => handleFieldChange('number', value, errorScenarios(value))}
                                label={getHomeLabel("documentNumber" as keyof HomeLabels, "Document Number")}
                                aria-label={getHomeLabel("documentNumber" as keyof HomeLabels, "Document Number")}
                                required={isRequired('travelDocumentNumber')}
                                error={errorScenarios(currentFormData?.number || '', currentFormErrorData?.number)}
                                testId={getTestId('passengers_documentnumber', travelDocumentIndex)}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['travelDocumentIssuanceDate']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["travelDocumentIssuanceDate"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <DOBPicker
                                label={getHomeLabel("issuanceDate" as keyof HomeLabels, "Issuance Date")}
                                aria-label={getHomeLabel("issuanceDate" as keyof HomeLabels, "Issuance Date")}
                                value={currentFormData?.issuanceDate ? getDatePickerValue(String(currentFormData.issuanceDate)) : null}
                                onDateSelect={(date: Date | null) => {
                                    const issuanceError = getIssuanceDatePickerError(date || undefined, PassengerErrorType.TRUE)
                                    const combinedErrors = issuanceError ? [{ condition: true, message: issuanceError }] : errorScenarios(date?.toISOString().split("T")[0] || "")
                                    handleFieldChange('issuanceDate', date || undefined, combinedErrors)
                                }}
                                minDate={new Date('1900-01-01')}
                                maxDate={new Date()}
                                required={isRequired('travelDocumentIssuanceDate')}
                                testId={getTestId('passengers_issuancedate', travelDocumentIndex)}
                                error={getIssuanceDatePickerError(currentFormData?.issuanceDate, currentFormErrorData["issuanceDate"])}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['travelDocumentExpiryDate']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["travelDocumentExpiryDate"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <DOBPicker
                                label={getHomeLabel("expiryDate" as keyof HomeLabels, "Expiry Date")}
                                aria-label={getHomeLabel("expiryDate" as keyof HomeLabels, "Expiry Date")}
                                value={currentFormData?.expiryDate ? getDatePickerValue(String(currentFormData.expiryDate)) : null}
                                onDateSelect={(date: Date | null) => {
                                    const expiryError = getExpiryDatePickerError(date || undefined, PassengerErrorType.TRUE)
                                    const combinedErrors = expiryError ? [{ condition: true, message: expiryError }] : errorScenarios(date?.toISOString().split("T")[0] || "")
                                    handleFieldChange('expiryDate', date || undefined, combinedErrors)
                                }}
                                minDate={new Date()}
                                allowFutureDates={true}
                                required={isRequired('travelDocumentExpiryDate')}
                                testId={getTestId('passengers_expirydate', travelDocumentIndex)}
                                error={getExpiryDatePickerError(currentFormData?.expiryDate, currentFormErrorData["expiryDate"])}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['travelDocumentIssuanceCountry']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["travelDocumentIssuanceCountry"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div>
                            <InputField
                                type="searchable-dropdown"
                                placeholder={getHomeLabel("Select Country" as keyof HomeLabels, "Select Country")}
                                label={getHomeLabel("issuanceCountry" as keyof HomeLabels, "Issuance Country")}
                                aria-label={getHomeLabel("issuanceCountry" as keyof HomeLabels, "Issuance Country")}
                                filterFunction={(input: string) => (fieldConfig.allowedValues || []).filter(option =>
                                    option.name.toLowerCase().includes(input.toLowerCase())
                                )}
                                optionKey="name"
                                value={getNameFromAllowedValues(currentFormData?.issuanceCountry, fieldConfig.allowedValues)}
                                onChange={(value) => handleFieldChange('issuanceCountry', getValueFromAllowedValues(value, fieldConfig.allowedValues), errorScenarios(getValueFromAllowedValues(value, fieldConfig.allowedValues)))}
                                required={fieldMiddleWare.isRequired(currentFeatureUIID, keyTrans.components["travelDocumentDetailsForm"], keyTrans.fields["travelDocumentIssuanceCountry"], true)}
                                error={errorScenarios(currentFormData?.issuanceCountry || '', currentFormErrorData?.issuanceCountry)}
                                testId={getTestId('passengers_issuancecountry', travelDocumentIndex)}
                            />
                        </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['travelDocumentNationality']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["travelDocumentNationality"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <div className={styles.documentNumberWithDeleteContainer}>
                            <div className={styles.documentNumberFieldContainer}>
                                <InputField
                                    type="searchable-dropdown"
                                    placeholder={getHomeLabel("Select Country" as keyof HomeLabels, "Select Country")}
                                    label={getHomeLabel("nationality" as keyof HomeLabels, "Nationality")}
                                    aria-label={getHomeLabel("nationality" as keyof HomeLabels, "Nationality")}
                                    filterFunction={(input: string) => (fieldConfig.allowedValues || []).filter(option =>
                                        option.name.toLowerCase().includes(input.toLowerCase())
                                    )}
                                    optionKey="name"
                                    value={getNameFromAllowedValues(currentFormData?.nationality, fieldConfig.allowedValues)}
                                    onChange={(value) => handleFieldChange('nationality', getValueFromAllowedValues(value, fieldConfig.allowedValues), errorScenarios(getValueFromAllowedValues(value, fieldConfig.allowedValues)))}
                                    required={fieldMiddleWare.isRequired(currentFeatureUIID, keyTrans.components["travelDocumentDetailsForm"], keyTrans.fields["travelDocumentNationality"], true)}
                                    error={errorScenarios(currentFormData?.nationality || '', currentFormErrorData?.nationality)}
                                    testId={getTestId('passengers_nationality', travelDocumentIndex)}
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
            componentUI_ID={keyTrans.components["travelDocumentDetailsForm"]}
            defaultVisible={true}
            defaultEnable={true}
        >
        <div className={styles.travelDocumentsContainer}>
            {/* Only show title for the first form */}
            {isFirstForm && (
                <h4 className={styles.sectionTitle}>{getHomeLabel("travelDocuments" as keyof HomeLabels, "Travel Documents")}</h4>
            )}

            {/* Travel Documents Fields Grid */}
            <div className={styles.gridContainer}>
                {fieldConfigs.map(renderTravelDocumentField)}

                {/* Delete button positioned next to nationality code */}
                {!isFirstForm && (
                    <div >
                        <ComponentVisibilityWrapper
                            type="component"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["travelDocumentRemoveBtn"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <button
                            type="button"
                            onClick={onRemoveTravelDocument}
                            className={styles.removeButton}
                            title="Remove travel document"
                            aria-label={`Remove travel document ${travelDocumentIndex + 1}`}
                            data-testId={getTestId('passengers_removetraveldocument', travelDocumentIndex)}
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