import { fieldMiddleWare } from '@/shared/services/middleware'
import { fieldConfig, PassengerDetailsFieldKey } from '../config/passengerField.config'

export const isPassengerFieldRequired = (
    currentFeatureUIID: string,
    fieldKey: PassengerDetailsFieldKey
): boolean => {
    return fieldMiddleWare.isRequired(
        currentFeatureUIID,
        fieldConfig[fieldKey].componentUIId,
        fieldConfig[fieldKey].fieldUIId,
        fieldConfig[fieldKey].required
    )
}
