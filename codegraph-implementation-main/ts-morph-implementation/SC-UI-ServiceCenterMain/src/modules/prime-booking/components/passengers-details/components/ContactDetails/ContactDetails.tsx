import { InputField, Button } from '@nevioservicecenter/design-system'
import { themeVars } from '@nevioservicecenter/design-system/theme'
import { useI18n } from '@/common/contexts/i18n-context'
import { fieldMiddleWare } from '@/shared/services/middleware'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import keyTrans from '@/ui-key-translation.json'
import { ContactInfo, Email, MobileNumber, PassengerErrorType } from '../../models/PassengerDetails.models'
import { getTestId } from '../../utils/PassengerDetails.utils'
import * as styles from './ContactDetails.css'
import type { ContactDetailsProps } from '../../models/ContactDetails.models'
import { FieldConfig } from '../../models/Config.models'
import { getErrorScenario, getMultiValueErrorScenario, getNameFromAllowedValues, getNamesFromAllowedValues, getSelectedValue, getValueFromAllowedValues, getValuesFromAllowedValues } from '../../utils/PassengerCommon.utils';
import { isPassengerFieldRequired } from '../../utils/requiredField.utils'
// import { getMultiSelectValue, isValueEmpty, removeRequiredErrorsForOptionalPassenger } from '../../utils/ContactDetails.utils'
// import { type HomeLabels } from '@/common/types/home-labels'
import countryData from '../../store/countries.config.json'
import { getMultiSelectValue, isValueEmpty, removeRequiredErrorsForOptionalPassenger, getPriorityCountryOptions } from '../../utils/ContactDetails.utils'
import { type HomeLabels } from '@/common/types/home-labels'
import { useGlobalStore } from '@/common/store/globalStore'
import { usePassengerPermissionContext } from '../../utils/passengerPermission.utils'

export function ContactDetails({
    passengerId,
    contactIndex,
    currentFormData,
    currentFormErrorData,
    onFieldChange,
    onErrorChange,
    onRemoveContact,
    isFirstForm,
    fieldConfigs,
    resetFlag,
    isContactMandatory,
    isReadOnly,
    isFormLocked = false,
}: ContactDetailsProps) {

    const { getHomeLabel } = useI18n()
    const {
        permissionFeatureUIID,
        contactDetailsComponentUIID,
        getContactFieldUIID,
    } = usePassengerPermissionContext()
    const currentFeatureUIID = permissionFeatureUIID
    const isRequired = (fieldKey: Parameters<typeof isPassengerFieldRequired>[1]) => {
        const fieldMap = {
            countryCode: 'contactCountryExtensionCode',
            mobileNumber: 'contactNumber',
            email: 'contactEmailId',
        } as const
        const mappedField = fieldMap[fieldKey as keyof typeof fieldMap]
        return mappedField
            ? fieldMiddleWare.isRequired(
                permissionFeatureUIID,
                contactDetailsComponentUIID,
                getContactFieldUIID(mappedField),
                false,
            )
            : isPassengerFieldRequired(permissionFeatureUIID, fieldKey)
    }
    const isContactFieldRequired = (fieldKey: Parameters<typeof isPassengerFieldRequired>[1]) =>
        isContactMandatory && isRequired(fieldKey);
    const ContactNumber = currentFormData?.countryCode+currentFormData?.mobileNumber?.mobileNumber;
    // Handle field changes with validation and error management
    // const handleFieldChange = <K extends keyof ContactInfo>(fieldName: K, value: ContactInfo[K], errorScenariosResult: Array<{ condition: boolean; message: string }>) => {
    //     onFieldChange(fieldName as keyof ContactInfo, value as ContactInfo[keyof ContactInfo]);

    // Handle field changes with validation and error management
    const handleFieldChange = (fieldName: keyof ContactInfo, value: string | Email | MobileNumber, errorScenariosResult: Array<{ condition: boolean; message: string }>) => {
        if (isFormLocked || isReadOnly) {
            return;
        }

        onFieldChange(fieldName, value);

        const isEmpty = isValueEmpty(value);
        //   const isEmpty = Array.isArray(value)
        //     ? value.length === 0
        //     : typeof value === 'object'
        //         ? false
        //         : typeof value === 'string'
        //             ? value.trim() === ''
        //             : false;

        // For optional pax, skip errors only when the field is empty (not required)
        if (!isContactMandatory && isEmpty) {
            onErrorChange(fieldName, PassengerErrorType.FALSE);
            return;
        }

        const filteredScenarios = removeRequiredErrorsForOptionalPassenger(errorScenariosResult, isContactMandatory);
        const hasError = filteredScenarios.some(scenario => scenario.condition === true);
        onErrorChange(fieldName, hasError ? PassengerErrorType.TRUE : PassengerErrorType.FALSE);
    }

    // to initialize the dropdown values
    // No longer need useEffect that watches resetFlag for dropdown initialization
    // Dropdown initialization is now handled in the reducer during reset/initialization

    const renderContactField = (fieldConfig: FieldConfig) => {
        const fieldId = fieldConfig.ui_id;
        const errorScenarios = getErrorScenario(fieldConfig.validation);
        const multiValueErrorScenarios = getMultiValueErrorScenario(fieldConfig.validation);

        switch (fieldId) {
            case keyTrans.fields['contactCategory']: {

                // const onChangeValuesFromAllowedValues = (value: string | string[]) => {
                //     return getValuesFromAllowedValues(Array.isArray(value) ? value : [value], fieldConfig.allowedValues);
                // }

                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={contactDetailsComponentUIID}
                            fieldUI_ID={getContactFieldUIID("contactCategory")}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                            <div>
                                <InputField
                                    type="dropdown"
                                    label={getHomeLabel("category", "Category")}
                                    aria-label={getHomeLabel("category", "Category")}
                                    options={fieldConfig.allowedValues}
                                    optionKey="name"
                                    value={getNameFromAllowedValues(getSelectedValue(currentFormData?.contactCategory as string, fieldConfig.allowedValues), fieldConfig.allowedValues)}
                                    onChange={(value) => handleFieldChange('contactCategory', getValueFromAllowedValues(value, fieldConfig.allowedValues), errorScenarios(getValueFromAllowedValues(value, fieldConfig.allowedValues)))}
                                    required={isContactFieldRequired('contactCategory')}
                                    requiredFieldColor={themeVars.color.primary3}
                                    error={errorScenarios(currentFormData?.contactCategory as string || '')}
                                    testId={getTestId('passengers_contactcategory', contactIndex)}
                                    disabled={isFormLocked}
                                />
                            </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )
            }

            case keyTrans.fields['contactPurpose']: {

                const onChangeValuesFromAllowedValues = (value: string | string[]) => {
                    return getValuesFromAllowedValues(Array.isArray(value) ? value : [value], fieldConfig.allowedValues);
                }

                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={contactDetailsComponentUIID}
                            fieldUI_ID={getContactFieldUIID("contactPurpose")}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                            <div>
                                <InputField
                                    type="dropdown"
                                    label={getHomeLabel("purpose", "Purpose")}
                                    aria-label={getHomeLabel("purpose", "Purpose")}
                                    options={fieldConfig.allowedValues}
                                    optionKey="name"
                                    value={getNameFromAllowedValues(getSelectedValue(currentFormData?.purpose as string, fieldConfig.allowedValues), fieldConfig.allowedValues)}
                                    onChange={(value) => handleFieldChange('purpose', getValueFromAllowedValues(value, fieldConfig.allowedValues), errorScenarios(getValueFromAllowedValues(value, fieldConfig.allowedValues)))}
                                    required={isContactFieldRequired('contactPurpose')}
                                    requiredFieldColor={themeVars.color.primary3}
                                    error={errorScenarios(currentFormData?.purpose as string || '')}
                                    testId={getTestId('passengers_contactpurpose', contactIndex)}
                                    disabled={isFormLocked}
                                />
                            </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )
            }

            case keyTrans.fields['contactDeviceType']: {

                const onChangeValuesFromAllowedValues = (value: string | string[]) => {
                    return getValuesFromAllowedValues(Array.isArray(value) ? value : [value], fieldConfig.allowedValues);
                }

                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={contactDetailsComponentUIID}
                            fieldUI_ID={getContactFieldUIID("contactDeviceType")}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                            <div>
                                <InputField
                                    type="dropdown"
                                    label={getHomeLabel("contactType", "Contact Type")}
                                    aria-label={getHomeLabel("contactType", "Contact Type")}
                                    options={fieldConfig.allowedValues}
                                    optionKey="name"
                                    value={getNameFromAllowedValues(getSelectedValue(currentFormData?.contactType, fieldConfig.allowedValues), fieldConfig.allowedValues)}
                                    onChange={(value) => handleFieldChange('contactType', getValueFromAllowedValues(value, fieldConfig.allowedValues), errorScenarios(getValueFromAllowedValues(value, fieldConfig.allowedValues)))}
                                    required={isContactFieldRequired('contactType')}
                                    requiredFieldColor={themeVars.color.primary3}
                                    error={errorScenarios(currentFormData?.contactType || '')}
                                    testId={getTestId('passengers_contacttype', contactIndex)}
                                    disabled={isFormLocked}
                                />
                            </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )
            }

            case keyTrans.fields['contactEmailId']:
                return (
                    <div className={styles.gridCol2} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["contactDetailsForm"]}
                            fieldUI_ID={keyTrans.fields["contactEmailId"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                            <div>
                                <InputField
                                    placeholder={getHomeLabel("Enter_email_address" as keyof HomeLabels, "Enter email address")}
                                    value={currentFormData?.email.email || ''}
                                    onChange={(value: string) => handleFieldChange('email', { id: currentFormData.email.id, tid: `${passengerId}_e_${contactIndex}`, email: value }, errorScenarios(value))}
                                    label={getHomeLabel("email", "Email")}
                                    aria-label={getHomeLabel("email", "Email")}
                                    required={isContactMandatory && fieldMiddleWare.isRequired(currentFeatureUIID, keyTrans.components["contactDetailsForm"], keyTrans.fields["contactEmailId"], true)}
                                    requiredFieldColor={themeVars.color.primary3}
                                    error={(() => {
                                        const value = currentFormData?.email?.email || '';
                                        if (!isContactMandatory && value.trim() === '') return [];
                                        return removeRequiredErrorsForOptionalPassenger(
                                            errorScenarios(value, currentFormErrorData?.email),
                                            isContactMandatory
                                        );
                                    })()}
                                    testId={getTestId('passengers_email', contactIndex)}
                                    disabled={isFormLocked}
                                    disablePostorder={isReadOnly}
                                />
                            </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['contactEmailId']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={contactDetailsComponentUIID}
                            fieldUI_ID={getContactFieldUIID("contactEmailId")}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                            <div>
                                <InputField
                                    placeholder={getHomeLabel("Enter_email_address" as keyof HomeLabels, "Enter email address")}
                                    value={currentFormData?.email.email || ''}
                                    onChange={(value: string) => handleFieldChange('email', { id: currentFormData.email.id, tid: `${passengerId}_e_${contactIndex}`, email: value }, errorScenarios(value))}
                                    label={getHomeLabel("email", "Email")}
                                    aria-label={getHomeLabel("email", "Email")}
                                    required={isContactFieldRequired('email')}
                                    requiredFieldColor={themeVars.color.primary3}
                                    error={errorScenarios(currentFormData?.email.email || '', currentFormErrorData?.email)}
                                    testId={getTestId('passengers_email', contactIndex)}
                                    disablePostorder={isReadOnly}

                                />
                            </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )
                
            case keyTrans.fields['contactNumber']:
                return (
                    <div className={styles.gridCol1} key={fieldId}>
                        <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={contactDetailsComponentUIID}
                            fieldUI_ID={getContactFieldUIID("contactNumber")}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                            <div>
                                <InputField
                                    placeholder={getHomeLabel("enter_the_number", "Enter the number")}
                                    value={ContactNumber}
                                    onChange={(value: string) => handleFieldChange('mobileNumber', { id: currentFormData.mobileNumber.id, tid: `${passengerId}_m_${contactIndex}`, mobileNumber: value }, errorScenarios(value))}
                                    label={getHomeLabel("contactno", "Contact No")}
                                    aria-label={getHomeLabel("contactno", "Contact No")}
                                    required={isContactFieldRequired('mobileNumber')}
                                    requiredFieldColor={themeVars.color.primary3}
                                    error={errorScenarios(currentFormData?.mobileNumber.mobileNumber || '', currentFormErrorData?.mobileNumber)}
                                    testId={getTestId('passengers_mobilenumber', contactIndex)}
                                    disabled={isFormLocked}
                                    disablePostorder={isReadOnly}
                                />
                            </div>
                        </ComponentVisibilityWrapper>
                    </div>
                )

            case keyTrans.fields['contactEmailId']:
                return (
                    <div className={styles.gridCol2} key={fieldId}>
                        <div>
                            <InputField
                                placeholder={getHomeLabel("Enter_email_address" as keyof HomeLabels, "Enter email address")}
                                value={currentFormData?.email.email || ''}
                                onChange={(value: string) => handleFieldChange('email', { id: currentFormData.email.id, tid: `${passengerId}_e_${contactIndex}`, email: value }, errorScenarios(value))}
                                label={getHomeLabel("email", "Email")}
                                aria-label={getHomeLabel("email", "Email")}
                                required={isContactMandatory && fieldMiddleWare.isRequired(currentFeatureUIID, keyTrans.components["contactDetailsForm"], keyTrans.fields["contactEmailId"], true)}
                                error={(() => {
                                    const value = currentFormData?.email?.email || '';
                                    if (!isContactMandatory && value.trim() === '') return [];
                                    return removeRequiredErrorsForOptionalPassenger(
                                        errorScenarios(value, currentFormErrorData?.email),
                                        isContactMandatory
                                    );
                                })()}
                                testId={getTestId('passengers_email', contactIndex)}
                                disabled={isFormLocked}
                                disablePostorder={isReadOnly}
                            />
                        </div>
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
            componentUI_ID={contactDetailsComponentUIID}
            defaultVisible={true}
            defaultEnable={true}
        >
            <div className={styles.contactInfoContainer}>
                {/* Only show title for the first form */}
                {isFirstForm && (
                    <h4 className={styles.contactInfoTitle}>{getHomeLabel("contactinfo", "Contact Info")}</h4>
                )}

                {/* Contact Details Fields Grid - 5 columns */}
                <div className={styles.contactGrid}>
                    {fieldConfigs.map(renderContactField)}
                    {/* Delete button positioned next to last field */}
                    {!isFirstForm && (
                        <div>
                            <ComponentVisibilityWrapper
                                type="component"
                                featureUI_ID={currentFeatureUIID}
                                componentUI_ID={keyTrans.components["contactRemoveBtn"]}
                                defaultVisible={true}
                                defaultEnable={true}
                            >
                                <button
                                    type="button"
                                   onClick={() => {
                                        if (isFormLocked || isReadOnly) {
                                            return
                                        }

                                        onRemoveContact()
                                    }}
                                    disabled={isFormLocked || isReadOnly}
                                    className={styles.removeButton}
                                    title="Remove contact"
                                    aria-label={`Remove contact ${contactIndex + 1}`}
                                    data-testId={getTestId('passengers_removecontact', contactIndex)}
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