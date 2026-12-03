import { useCurrentFeatureUIID } from '@/common/utils/featureUtils'
import { BookingStep, useGlobalStore } from '@/common/store/store/globalStore'
import keyTrans from '@/ui-key-translation.json'

const MANAGE_ORDER_PERSONAL_FIELDS = {
    passengerDateOfBirth: 'manageOrderPassengerDateOfBirth',
    passengerFirstname: 'manageOrderPassengerFirstname',
    passengerGender: 'manageOrderPassengerGender',
    passengerLastname: 'manageOrderPassengerLastname',
    passengerLoyaltyProgramCodePassengerForm: 'manageOrderPassengerLoyaltyProgramCode',
    passengerMemberIdPassengerForm: 'manageOrderPassengerMemberId',
    passengerTitle: 'manageOrderPassengerTitle',
} as const

const MANAGE_ORDER_CONTACT_FIELDS = {
    contactCountryExtensionCode: 'manageOrderContactCountryExtensionCode',
    contactNumber: 'manageOrderContactNumber',
    contactEmailId: 'manageOrderContactEmailId',
} as const

type CreateOrderPersonalField = keyof typeof MANAGE_ORDER_PERSONAL_FIELDS | 'infantAssociationSelection'
type CreateOrderContactField = keyof typeof MANAGE_ORDER_CONTACT_FIELDS | 'contactCategory' | 'contactPurpose' | 'contactDeviceType'

export function usePassengerPermissionContext() {
    const currentFeatureUIID = useCurrentFeatureUIID()
    const activeStep = useGlobalStore((state) => state.activeStep)
    const isManageOrderFlow = activeStep === BookingStep.ManageOrder
    const isOrderConfirmationFlow = activeStep === BookingStep.OrderConfirmation

    const personalDetailsComponentUIID = isManageOrderFlow
        ? keyTrans.components.manageOrderPersonalDetailsForm
        : isOrderConfirmationFlow
            ? keyTrans.components.orderConfirmationPersonalDetailsForm
            : keyTrans.components.personalDetailsForm
    const contactDetailsComponentUIID = isManageOrderFlow
        ? keyTrans.components.manageOrderContactDetailsForm
        : isOrderConfirmationFlow
            ? keyTrans.components.orderConfirmationContactDetailsForm
            : keyTrans.components.contactDetailsForm

    const getPersonalFieldUIID = (field: CreateOrderPersonalField) => {
        const manageFieldKey = isManageOrderFlow
            ? MANAGE_ORDER_PERSONAL_FIELDS[field as keyof typeof MANAGE_ORDER_PERSONAL_FIELDS]
            : undefined
        if (isOrderConfirmationFlow && !manageFieldKey) {
            const fieldName = keyTrans.fields[field].split('.').pop()
            return `${keyTrans.components.orderConfirmationPersonalDetailsForm}.${fieldName}`
        }
        return manageFieldKey
            ? keyTrans.fields[manageFieldKey]
            : keyTrans.fields[field]
    }

    const getContactFieldUIID = (field: CreateOrderContactField) => {
        const manageFieldKey = isManageOrderFlow
            ? MANAGE_ORDER_CONTACT_FIELDS[field as keyof typeof MANAGE_ORDER_CONTACT_FIELDS]
            : undefined
        if (isOrderConfirmationFlow && !manageFieldKey) {
            const fieldName = keyTrans.fields[field].split('.').pop()
            return `${keyTrans.components.orderConfirmationContactDetailsForm}.${fieldName}`
        }
        return manageFieldKey
            ? keyTrans.fields[manageFieldKey]
            : keyTrans.fields[field]
    }

    return {
        permissionFeatureUIID: isManageOrderFlow
            ? keyTrans.features.manageOrder
            : currentFeatureUIID,
        isManageOrderFlow,
        personalDetailsComponentUIID,
        contactDetailsComponentUIID,
        getPersonalFieldUIID,
        getContactFieldUIID,
    }
}
