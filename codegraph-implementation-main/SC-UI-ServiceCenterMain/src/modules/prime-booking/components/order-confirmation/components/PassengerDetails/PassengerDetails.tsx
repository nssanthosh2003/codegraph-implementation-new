import React from 'react';
import * as styles from './PassengerDetails.css';
import { PassengerDetailsProps } from '../../types';
import { orderConfirmationUtils } from '../../utils/orderConfirmationUtils';
import { Icon } from '@nevioservicecenter/design-system';
import { useSalesforceCustomer } from '@/common/components/CustomerInfo/useSalesforceCustomer';
import { ContactDetails, PersonalDetails } from '@/modules/prime-booking/components/passengers-details/components';
import { FormType, type FieldConfig } from '@/modules/prime-booking/components/passengers-details/models/Config.models';
import {
    buildFieldConfigs,
    getCountryNameFromExtension,
} from './utilities';
import { usePassengerDetails } from './usePassengerDetails';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';
import { useIsManageOrderFlow } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow';

const PassengerDetails: React.FC<PassengerDetailsProps> = ({ orderConfirmation, flightId }) => {
    const { displayFFN } = useSalesforceCustomer();
    const {
        expandedPassengerIndex,
        isLoading,
        isUnavailable,
        passengerData,
        passengers,
        togglePassenger,
    } = usePassengerDetails(orderConfirmation);
    const isManageOrderFlow = useIsManageOrderFlow();
    const permissionFeatureUIID = isManageOrderFlow
        ? UI_KEY_Translation.features.manageOrder
        : UI_KEY_Translation.features.createOrder;

    if (passengers.length === 0) {
        return (
            <div className={styles.emptyState}>
                <div className={styles.emptyStateMessage}>
                    {flightId ? `No passenger details available for this flight` : `No passenger details available`}
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {passengers.map((passenger, index) => {
                const initials = orderConfirmationUtils.generatePassengerInitials(passenger.firstName, passenger.lastName);
                const isExpanded = expandedPassengerIndex === index;
                const currentData = passengerData[index];
                const primaryContact = currentData?.contact?.[0];
                const fieldConfigs: FieldConfig[] = buildFieldConfigs(passenger.type);

                return (
                    <div key={index} className={styles.passengerItem}>
                        <div className={styles.passengerContent}>
                            <div className={styles.passengerLeft}>
                                <span className={styles.passengerAvatar} style={{ borderRadius: '50%' }}>
                                    {initials}
                                </span>
                                <div className={styles.passengerInfo}>
                                    <div className={styles.passengerNameRow}>
                                        <span 
                                            className={styles.passengerName}
                                            data-testid={`passenger_${index}_name`}
                                        >
                                            {[passenger.name, displayFFN, passenger.type].filter(Boolean).join(' | ')}
                                        </span>
                                    </div>
                                    {primaryContact && (
                                        <div className={styles.passengerContact}>
                                            {primaryContact.mobileNumber?.mobileNumber && (
                                                <>
                                                    <Icon variant='phone' color='#666666'/>
                                                    <span>
                                                        {primaryContact.countryCode && (() => {
                                                            const countryName = getCountryNameFromExtension(primaryContact.countryCode, null);
                                                            return countryName 
                                                                ? `${countryName} (${primaryContact.countryCode}) ` 
                                                                : `${primaryContact.countryCode} `;
                                                        })()}
                                                        {primaryContact.mobileNumber.mobileNumber}
                                                    </span>
                                                </>
                                            )}
                                            {primaryContact.email?.email && (
                                                <>
                                                    <Icon variant='mail' color='#666666'/>
                                                    <span>{primaryContact.email.email.toLowerCase()}</span>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <ComponentVisibilityWrapper
                                type="component"
                                featureUI_ID={permissionFeatureUIID}
                                componentUI_ID={isManageOrderFlow
                                    ? UI_KEY_Translation.components.manageOrderPassengersViewButton
                                    : UI_KEY_Translation.components.orderConfirmationPassengersViewButton}
                                defaultVisible={true}
                                defaultEnable={true}
                            >
                                <button
                                    type="button"
                                    className={styles.editButton}
                                    data-testid={`passenger_${index}_edit`}
                                    aria-expanded={isExpanded}
                                    aria-label={isExpanded ? 'Collapse passenger details' : 'Expand passenger details'}
                                    onClick={() => togglePassenger(index, passenger.id)}
                                >
                                    <Icon
                                        variant={isExpanded ? 'keyboardarrowup' : 'keyboardarrowdown'}
                                        width={20}
                                        height={20}
                                        color='#000000'
                                    />
                                </button>
                            </ComponentVisibilityWrapper>
                        </div>


                        {isExpanded && (
                            <div className={styles.expandedForm}>
                                {isLoading[index] && (
                                    <div className={styles.emptyStateMessage}>Loading passenger details...</div>
                                )}
                                {!isLoading[index] && isUnavailable[index] && (
                                    <div className={styles.emptyStateMessage}>Passenger details are unavailable from manage-order-retrieve.</div>
                                )}
                                {!isLoading[index] && currentData && (
                                    <>
                                        <ComponentVisibilityWrapper
                                            type="component"
                                            featureUI_ID={permissionFeatureUIID}
                                            componentUI_ID={isManageOrderFlow
                                                ? UI_KEY_Translation.components.manageOrderPersonalDetailsForm
                                                : UI_KEY_Translation.components.orderConfirmationPersonalDetailsForm}
                                            defaultVisible={true}
                                            defaultEnable={true}
                                        >
                                          <PersonalDetails
                                            passengerId={passenger.id}
                                            passengerIndex={index}
                                            passengerType={passenger.type}
                                            currentFormData={currentData.personalDetails}
                                            currentFormErrorData={{} as any}
                                            onFieldChange={() => {}}
                                            onErrorChange={() => {}}
                                            fieldConfigs={fieldConfigs.filter((c) => c.formType === FormType.PERSONAL)}
                                            setPassengerAssociationStatus={() => {}}
                                            passengerAssociations={[]}
                                            resetFlag={false}
                                            isAdult={passenger.type === 'ADT'}
                                                                                    />
                                                                                </ComponentVisibilityWrapper>
                                        <div className={styles.contactInfoNavContainer}>
                                            {primaryContact && (
                                                                                            <ComponentVisibilityWrapper
                                                                                                type="component"
                                                                                                featureUI_ID={permissionFeatureUIID}
                                                                                                componentUI_ID={isManageOrderFlow
                                                                                                        ? UI_KEY_Translation.components.manageOrderContactDetailsForm
                                                                                                        : UI_KEY_Translation.components.orderConfirmationContactDetailsForm}
                                                                                                defaultVisible={true}
                                                                                                defaultEnable={true}
                                                                                            >
                                                                                                <ContactDetails
                                                    passengerId={passenger.id}
                                                    contactIndex={0}
                                                    currentFormData={primaryContact}
                                                    currentFormErrorData={{} as any}
                                                    onFieldChange={() => {}}
                                                    onErrorChange={() => {}}
                                                    onRemoveContact={() => {}}
                                                    isFirstForm={true}
                                                    hideHeader={true}
                                                    fieldConfigs={fieldConfigs.filter((c) => c.formType === FormType.CONTACT)}
                                                    resetFlag={false}
                                                    isContactMandatory={true}
                                                                                                />
                                                                                            </ComponentVisibilityWrapper>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default PassengerDetails;