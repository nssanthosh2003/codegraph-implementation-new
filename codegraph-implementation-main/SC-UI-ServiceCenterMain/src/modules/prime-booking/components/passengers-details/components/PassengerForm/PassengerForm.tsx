import { useCallback } from 'react'
import { parsePhoneNumber } from 'libphonenumber-js'
import { useI18n } from '@/common/contexts/i18n-context'
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import keyTrans from '@/ui-key-translation.json'
import { PersonalDetails } from '../PersonalDetails'
import { ContactDetails } from '../ContactDetails'
import { AddressDetails } from '../AddressDetails'
import { TravelDocuments } from '../TravelDocuments'
import * as styles from './PassengerForm.css'
import { getTestId } from '../../utils/PassengerDetails.utils'
import type { PassengerFormProps } from '../../models/PassengerForm.models'
import { type PersonalDetail as PersonalDetailType, type ContactInfo, type AddressInfo, type PassengerErrorData, PassengerErrorType, type TravelDocument } from '../../models/PassengerDetails.models'
import { FormType } from '../../models'
import { Button, Toggle } from '@nevioservicecenter/design-system'
import { type HomeLabels } from '@/common/types/home-labels'
import { useIsSecureFlight } from '@/common/store/store/globalStore'

// Updated PassengerForm as presentation component
export function PassengerForm({
    passengerId,
    fieldConfigWrapper,
    isSecureFlight,
    typeIndex,
    reducerProps,  // Grouped reducer state and functions
    isLast = false,
    formRef,
    salesforceData,
    isSalesforceAutoFillChecked = false,
    isSalesforceAutoFillDisabled = false,
    onSalesforceAutoFillToggle,
    isFormLocked = false,
}: PassengerFormProps) {

    const { getHomeLabel } = useI18n()
    const currentFeatureUIID = useCurrentFeatureUIID()

    // Destructure grouped reducer props - raw reducer functions
    const {
        passengerState,
        passengerAssociations,

        updatePersonalDetails,

        updateContactInfo,
        addContactInfo,
        removeContactInfo,

        updateAddressInfo,
        addAddressInfo,
        removeAddressInfo,

        updateTravelDocument,
        addTravelDocument,
        removeTravelDocument,

        resetPassenger,

        updatePersonalError,
        updateContactError,
        updateAddressError,
        updateTravelDocumentError,

        updateAssociationSelection,

        // Primary Contact functions
        setPrimaryContact,
        setContactInfoToggle,

        getPassengerTitle,
        // Additional props moved into reducerProps
        getErrorInformation
    } = reducerProps;

    // // Map passenger type codes to display names
    // const typeNameMap: Record<string, string> = {
    //     INF: 'Adult with Infant',
    //     C15: 'Child 12-15',
    // }
    // const resolvedTypeName = typeNameMap[fieldConfigWrapper.typeCode] ?? fieldConfigWrapper.typeName

    // Generate passenger title using computed property from reducer
    // const passengerTitle = getPassengerTitle(passengerId, resolvedTypeName);
    const passengerTitle = getPassengerTitle(passengerId, fieldConfigWrapper.typeName);
    
    const isInternationalFlight = useIsSecureFlight();

    // Handle clear details action - use raw reducer function
    const handleClearDetails = useCallback(() => {
        if (isFormLocked) {
            return
        }

        resetPassenger(passengerId);
        if (isSalesforceAutoFillChecked) {
            onSalesforceAutoFillToggle?.(false)
        }
    }, [isFormLocked, isSalesforceAutoFillChecked, onSalesforceAutoFillToggle, passengerId, resetPassenger])

    // Handle field change for PersonalDetails - use raw reducer function
    const handlePersonalDetailsChange = useCallback(<K extends keyof PersonalDetailType>(fieldName: K, value: PersonalDetailType[K]) => {
        updatePersonalDetails(passengerId, { [fieldName]: value })
    }, [updatePersonalDetails, passengerId])

    // Handle field change for ContactDetails - use raw reducer functions
    const handleContactFieldChange = useCallback((index: number) => <K extends keyof ContactInfo>(fieldName: K, value: ContactInfo[K]) => {
        updateContactInfo(passengerId, index, { [fieldName]: value })
    }, [updateContactInfo, passengerId])

    // Handle field change for AddressDetails - use raw reducer functions
    const handleAddressFieldChange = useCallback((index: number) => <K extends keyof AddressInfo>(fieldName: K, value: AddressInfo[K]) => {
        updateAddressInfo(passengerId, index, { [fieldName]: value })
    }, [updateAddressInfo, passengerId])

    // Handle field change for TravelDocuments - use raw reducer functions
    const handleTravelDocumentFieldChange = useCallback((index: number) => <K extends keyof TravelDocument>(fieldName: K, value: TravelDocument[K]) => {
        if (updateTravelDocument) {
            updateTravelDocument(passengerId, index, { [fieldName]: value })
        }
    }, [updateTravelDocument, passengerId])

    // Primary Contact logic
    const isAdult = passengerState.passengerType === 'ADT'
    const isPrimaryContact = passengerState.isPrimaryContact || false
    const isFirstAdult = isAdult && passengerState.typeIndex === 1
    const isOptionalAdultContactToggleActive = passengerState.isContactInfoToggleActive ?? true
    const shouldShowOptionalAdultContactToggle = isAdult && !isFirstAdult
    const shouldShowContactDetailsSection = !shouldShowOptionalAdultContactToggle || !isOptionalAdultContactToggleActive

    // Handle primary contact change
    const handlePrimaryContactChange = useCallback((isPrimary: boolean) => {
        setPrimaryContact(passengerId, isPrimary)
    }, [setPrimaryContact, passengerId])

    // Handle Salesforce auto-fill toggle — populates fields via onFieldChange conditionally
    const handleSalesforceAutoFill = useCallback((checked: boolean) => {
        onSalesforceAutoFillToggle?.(checked)

        if (checked && salesforceData) {
            const firstName = salesforceData.displayFirstName ?? ''
            const lastName = salesforceData.displayLastName ?? ''

            // Populate firstName and lastName in a single dispatch to avoid stale closure
            // when computing the association title (fixes infant tab showing only last name)
            const personalUpdate: Partial<PersonalDetailType> = {}
            if (firstName) personalUpdate.firstName = firstName
            if (lastName) personalUpdate.lastName = lastName
            if (Object.keys(personalUpdate).length > 0) {
                updatePersonalDetails(passengerId, personalUpdate)
                if (firstName) updatePersonalError(passengerId, 'firstName', PassengerErrorType.FALSE)
                if (lastName) updatePersonalError(passengerId, 'lastName', PassengerErrorType.FALSE)
            }
            if (salesforceData.displayFFN) {
                handlePersonalDetailsChange('memberId', salesforceData.displayFFN)
                updatePersonalError(passengerId, 'memberId', PassengerErrorType.FALSE)
            }

            // Populate contact info and mark errors as FALSE (valid) per field
            if (salesforceData.displayEmail) {
                const existingEmail = passengerState.contact?.[0]?.email
                handleContactFieldChange(0)('email', {
                    id: existingEmail?.id,
                    tid: existingEmail?.tid || `${passengerId}_e_0`,
                    email: salesforceData.displayEmail
                })
                updateContactError(passengerId, 0, 'email', PassengerErrorType.FALSE)
            }
            if (salesforceData.displayPhone) {
                const parsedPhoneNumber = parsePhoneNumber(salesforceData.displayPhone)
                const countryCode = parsedPhoneNumber ? `+${parsedPhoneNumber.countryCallingCode}` : ''
                const phoneNumber = parsedPhoneNumber?.nationalNumber ?? salesforceData.displayPhone.replace(/[()\s-]/g, '')
                
                const existingMobile = passengerState.contact?.[0]?.mobileNumber
                if (countryCode) {
                    handleContactFieldChange(0)('countryCode', countryCode)
                    updateContactError(passengerId, 0, 'countryCode', PassengerErrorType.FALSE)
                }
                if (phoneNumber) {
                    handleContactFieldChange(0)('mobileNumber', {
                        id: existingMobile?.id,
                        tid: existingMobile?.tid || `${passengerId}_m_0`,
                        mobileNumber: phoneNumber
                    })
                    updateContactError(passengerId, 0, 'mobileNumber', PassengerErrorType.FALSE)
                }
            }
            // if (salesforceData.displayPhone) {
            //     handleContactFieldChange(0)('mobileNumber', salesforceData.displayPhone)
            //     updateContactError(passengerId, 0, 'mobileNumber', PassengerErrorType.FALSE)
            // }
        }
        else {
            // Uncheck: clear auto-filled fields and reset errors back to INITIAL
            updatePersonalDetails(passengerId, {
                firstName: '',
                lastName: ''
            })
            updatePersonalError(passengerId, 'firstName', PassengerErrorType.INITIAL)
            updatePersonalError(passengerId, 'lastName', PassengerErrorType.INITIAL)

           const existingEmail = passengerState.contact?.[0]?.email
            handleContactFieldChange(0)('email', {
                id: existingEmail?.id,
                tid: existingEmail?.tid || `${passengerId}_e_0`,
                email: ''
            })
            const existingMobile = passengerState.contact?.[0]?.mobileNumber
            handleContactFieldChange(0)('countryCode', '')
            handleContactFieldChange(0)('mobileNumber', {
                id: existingMobile?.id,
                tid: existingMobile?.tid || `${passengerId}_m_0`,
                mobileNumber: ''
            })
            updateContactError(passengerId, 0, 'email', PassengerErrorType.INITIAL)
            updateContactError(passengerId, 0, 'countryCode', PassengerErrorType.INITIAL)
            updateContactError(passengerId, 0, 'mobileNumber', PassengerErrorType.INITIAL)
        }
    }, [onSalesforceAutoFillToggle, salesforceData, handlePersonalDetailsChange, handleContactFieldChange, updatePersonalDetails, updatePersonalError, updateContactError, passengerId, passengerState])

    return (
        // <ComponentVisibilityWrapper
        //   type="component"
        //   featureUI_ID={currentFeatureUIID}
        //   componentUI_ID={UI_KEY_Translation.components["passengerForm"]}
        //   defaultVisible={true}
        //   defaultEnable={true}
        // >
        <div className={styles.passengerFormContainer} ref={formRef}>
            {/* Passenger Type Header */}
            <div className={styles.passengerTypeContainer}>
                <div className={styles.passengerTitleRow}>
                    <h2 className={styles.passengerTypeTitle}>
                        {passengerTitle}
                    </h2>

                </div>
                <Button
                    variant="teritary"
                    onClick={handleClearDetails}
                    disabled={isFormLocked}
                    testId="clear-details-button"
                    aria-label={`Clear details for ${passengerTitle}`}
                >
                    Clear Details
                </Button>
            </div>
            <div>
                {isAdult && salesforceData && (salesforceData.displayFirstName || salesforceData.displayLastName || salesforceData.displayEmail || salesforceData.displayPhone || salesforceData.displayFFN) && (
                    <div className={styles.autoFillContainer}>
                        <input
                            type="checkbox"
                            id={`salesforce-autofill-${passengerId}`}
                            checked={isSalesforceAutoFillChecked}
                            disabled={isFormLocked || isSalesforceAutoFillDisabled}
                            onChange={(e) => handleSalesforceAutoFill(e.target.checked)}
                            className={`${styles.autoFillCheckbox} ${isSalesforceAutoFillDisabled ? styles.autoFillCheckboxDisabled : ''}`}
                            data-testid={getTestId('salesforce_autofill_checkbox', typeIndex)}
                            aria-label={`Auto-fill ${passengerTitle} details from customer profile`}
                        />
                        <label
                            htmlFor={`salesforce-autofill-${passengerId}`}
                            className={`${styles.autoFillLabel} ${isSalesforceAutoFillDisabled ? styles.autoFillLabelDisabled : ''}`}
                        >
                            Auto-fill from customer profile
                        </label>
                    </div>
                )}
            </div>


            {/* Personal Details Section */}
            <div >
                <div className={styles.componentWrapper}>
                    <PersonalDetails
                        passengerId={passengerId}
                        passengerIndex={typeIndex} // <-- Pass index for testId
                        currentFormData={passengerState.personalDetails}
                        currentFormErrorData={passengerState.errorInformation.personalDetails}
                        resetFlag={passengerState.errorInformation.resetFlag}
                        onFieldChange={handlePersonalDetailsChange}
                        onErrorChange={(field, errorType) => updatePersonalError(passengerId, field, errorType)}
                        fieldConfigs={fieldConfigWrapper.fieldConfigs.filter(e => e.formType == FormType.PERSONAL)}
                        setPassengerAssociationStatus={updateAssociationSelection}
                        passengerAssociations={passengerAssociations}
                        isAdult={isAdult}
                        passengerType={passengerState.passengerType}
                        isInternationalFlight={isInternationalFlight}
                        isFormLocked={isFormLocked}
                    />
                </div>
            </div>

            {/* Contact Details Section - Only show if contact fields are configured */}
            {fieldConfigWrapper.fieldConfigs.filter(e => e.formType == FormType.CONTACT).length > 0 && (
                <div>
                    {shouldShowOptionalAdultContactToggle && (
                        <div className={styles.primaryContactContainer}>
                            <Toggle
                                checked={isOptionalAdultContactToggleActive}
                                onChange={(checked) => {
                                    if (isFormLocked) {
                                        return
                                    }

                                    setContactInfoToggle(passengerId, checked)
                                }}
                                testId={getTestId('contact_info_toggle', typeIndex)}
                            />
                            <span className={styles.primaryContactLabel}>
                                {getHomeLabel('contact_info_toggle_label' as keyof HomeLabels, 'Use the same contact info as Adult 1')}
                            </span>
                        </div>
                    )}

                    {shouldShowContactDetailsSection && (
                    <div className={styles.componentWrapper}>
                        {passengerState.contact && passengerState.contact.map((contactData, index) => (
                            <div className={styles.AddDetailsBlock} key={`contact-block-${index}`}>
                                <ContactDetails
                                    key={`contact-${index}`}
                                    passengerId={passengerId}
                                    contactIndex={index}
                                    currentFormData={contactData}
                                    currentFormErrorData={passengerState.errorInformation.contact?.[index]}
                                    resetFlag={passengerState.errorInformation.resetFlag}
                                    onFieldChange={handleContactFieldChange(index)}
                                    onErrorChange={(field, errorType) => updateContactError(passengerId, index, field, errorType)}
                                    onRemoveContact={() => removeContactInfo(passengerId, index)}
                                    isFirstForm={index === 0}
                                    fieldConfigs={fieldConfigWrapper.fieldConfigs.filter(e => e.formType == FormType.CONTACT)}
                                    isContactMandatory={isFirstAdult}
                                    isFormLocked={isFormLocked}
                                />
                            </div>
                        ))}
                    </div>
                    )}
                    {isFirstAdult && (
                    <div className={styles.addButton}>
                        <ComponentVisibilityWrapper
                            type="component"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["contactAdditionalBtn"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <Button
                            variant="teritary"
                            size="medium"
                            onClick={() => {
                                if (isFormLocked) {
                                    return
                                }

                                addContactInfo(passengerId)
                            }}
                            disabled={isFormLocked}
                            testId={getTestId('add_contact_button', typeIndex)}
                            aria-label={`Add contact details for ${passengerTitle}`}
                        >
                            {getHomeLabel("add_contact" as keyof HomeLabels, "Add Contact Details")}
                        </Button>
                        </ComponentVisibilityWrapper>
                    </div>
                    )}
                </div>
            )}

            {/* Address Details Section - Only show if address fields are configured */}
            {fieldConfigWrapper.fieldConfigs.filter(e => e.formType == FormType.ADDRESS).length > 0 && (
                <div>
                    <div className={styles.componentWrapper}>
                        {passengerState.address && passengerState.address.map((addressData, index) => (
                            <AddressDetails
                                key={`address-${index}`}
                                passengerId={passengerId}
                                addressIndex={index}
                                currentFormData={addressData}
                                currentFormErrorData={passengerState.errorInformation.address?.[index]}
                                resetFlag={passengerState.errorInformation.resetFlag}
                                onFieldChange={handleAddressFieldChange(index)}
                                onErrorChange={(field, errorType) => updateAddressError(passengerId, index, field, errorType)}
                                onRemoveAddress={() => removeAddressInfo(passengerId, index)}
                                isFirstForm={index === 0}
                                fieldConfigs={fieldConfigWrapper.fieldConfigs.filter(e => e.formType == FormType.ADDRESS)}
                                isFormLocked={isFormLocked}
                            />
                        ))}
                    </div>
                    <div className={styles.addButton}>
                        <ComponentVisibilityWrapper
                            type="component"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={keyTrans.components["addressAdditionalBtn"]}
                            defaultVisible={true}
                            defaultEnable={true}
                        >
                        <Button
                            variant="teritary"
                            size="medium"
                            onClick={() => {
                                if (isFormLocked) {
                                    return
                                }

                                addAddressInfo(passengerId)
                            }}
                            disabled={isFormLocked}
                            testId={getTestId('add_address_button', typeIndex)}
                            aria-label={`Add address details for ${passengerTitle}`}
                        >
                            {getHomeLabel("add_address" as keyof HomeLabels, "Add Address Details")}
                        </Button>
                        </ComponentVisibilityWrapper>
                    </div>
                </div>
            )}

            {/* Travel Documents Section - Only show if isSecureFlight is true and travel document fields are configured */}
            {/* {isSecureFlight && fieldConfigWrapper.fieldConfigs.filter(e => e.formType == FormType.TRAVEL_DOCUMENT).length > 0 && (
                <div>
                    <div className={styles.componentWrapper}>
                        {passengerState.travelDocument?.map((travelDocumentData, index) => (
                            <div className={styles.AddDetailsBlock} key={`travelDocument-block-${index}`}>
                                <TravelDocuments
                                    key={`travel-document-${index}`}
                                    passengerId={passengerId}
                                    travelDocumentIndex={index}
                                    currentFormData={travelDocumentData}
                                    currentFormErrorData={passengerState.errorInformation.travelDocument?.[index]!}
                                    resetFlag={passengerState.errorInformation.resetFlag}
                                    onFieldChange={handleTravelDocumentFieldChange(index)}
                                    onErrorChange={(field, errorType) => updateTravelDocumentError && updateTravelDocumentError(passengerId, index, field, errorType)}
                                    onRemoveTravelDocument={() => removeTravelDocument && removeTravelDocument(passengerId, index)}
                                    isFirstForm={index === 0}
                                    fieldConfigs={fieldConfigWrapper.fieldConfigs.filter(e => e.formType == FormType.TRAVEL_DOCUMENT)}
                                />
                            </div>
                        ))}
                    </div>
                    <div className={styles.addButton}>
                        <Button
                            variant="teritary"
                            size="medium"
                            onClick={() => addTravelDocument && addTravelDocument(passengerId)}
                            testId={getTestId('add_travel_document_button', typeIndex)}
                            aria-label={`Add travel document for ${passengerTitle}`}
                        >
                            {getHomeLabel("add_travel_document" as keyof HomeLabels, "Add Travel Document")}
                        </Button>
                    </div>
                </div>
            )} */}

            {/* Primary Contact Section - Only for Adults */}
            {/* {isAdult && (
                <div className={styles.primaryContactContainer}>
                    <input
                        type="checkbox"
                        id={`primary-contact-${passengerId}`}
                        checked={isPrimaryContact}
                        onChange={(e) => handlePrimaryContactChange(e.target.checked)}
                        className={`${styles.primaryContactCheckbox} ${isPrimaryContact
                                ? styles.primaryContactCheckboxActive
                                : ''
                            }`}
                        data-testid={getTestId('add_primary_contact_checkbox', typeIndex)}
                        aria-label={`Set ${passengerTitle} as primary contact`}
                    />
                    <label
                        htmlFor={`primary-contact-${passengerId}`}
                        className={styles.primaryContactLabel}
                    >
                        {getHomeLabel("primary_contact" as keyof HomeLabels, "Add as Primary Contact")}
                    </label>
                </div>
            )} */}

            {/* Separator - Only show if not the last form */}
            {!isLast && (
                <div className={styles.separatorContainer}>
                    <hr className={styles.separator} />
                </div>
            )}

        </div>
        // </ComponentVisibilityWrapper>
    )
}