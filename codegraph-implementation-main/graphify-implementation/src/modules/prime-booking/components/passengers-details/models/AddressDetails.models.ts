import { FieldConfig } from './Config.models'
import { AddressInfo, AddressErrorInfo, PassengerErrorType } from './PassengerDetails.models'

interface AddressDetailsProps {
    passengerId: string
    addressIndex: number;
    currentFormData: AddressInfo
    currentFormErrorData: AddressErrorInfo | undefined
    onFieldChange: <K extends keyof AddressInfo>(fieldName: K, value: AddressInfo[K]) => void
    onErrorChange: (field: keyof AddressErrorInfo, errorType: PassengerErrorType) => void
    onRemoveAddress: () => void
    isFirstForm: boolean
    fieldConfigs: Array<FieldConfig>
    resetFlag: boolean
    isFormLocked?: boolean
}

type UIKeyToFieldMapAddressDetails = {
    UIKey: string
    field: keyof AddressInfo
}

export type {
    AddressDetailsProps,
    UIKeyToFieldMapAddressDetails
}