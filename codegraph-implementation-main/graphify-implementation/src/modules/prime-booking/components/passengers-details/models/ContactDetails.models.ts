import { FieldConfig } from './Config.models'
import { ContactInfo, ContactErrorInfo, PassengerErrorType } from './PassengerDetails.models'

interface ContactDetailsProps {
    passengerId: string
    contactIndex: number;
    currentFormData: ContactInfo
    currentFormErrorData: ContactErrorInfo | undefined
    onFieldChange: <K extends keyof ContactInfo>(fieldName: K, value: ContactInfo[K]) => void
    onErrorChange: (field: keyof ContactErrorInfo, errorType: PassengerErrorType) => void
    onRemoveContact: () => void
    isFirstForm: boolean
    hideHeader?: boolean
    fieldConfigs: Array<FieldConfig>
    resetFlag: boolean
    isContactMandatory: boolean
    isReadOnly?: boolean
    isFormLocked?: boolean
}

type UIKeyToFieldMapContactDetails = {
    UIKey: string
    field: keyof ContactInfo
    isMultiValued: boolean
}

export type {
    ContactDetailsProps,
    UIKeyToFieldMapContactDetails
}