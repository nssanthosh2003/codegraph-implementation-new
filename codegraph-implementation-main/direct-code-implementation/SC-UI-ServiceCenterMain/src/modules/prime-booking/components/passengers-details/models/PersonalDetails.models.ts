// PersonalDetails Component Models - Only essential component props
// Following coding standards: Use existing models from config files

import { FieldConfig } from './Config.models'
import { PersonalDetail as PersonalDetailModel, PersonalErrorDetail, PassengerErrorType } from './PassengerDetails.models'
import { PassengerAssociation } from './PassengerFormComposer.models'

interface PersonalDetailsProps {
    passengerId: string
    passengerIndex: number; // <-- Added index for stable testId
    currentFormData: PersonalDetailModel
    currentFormErrorData: PersonalErrorDetail
    onFieldChange: <K extends keyof PersonalDetailModel>(fieldName: K, value: PersonalDetailModel[K]) => void
    onErrorChange: (field: keyof PersonalErrorDetail, errorType: PassengerErrorType) => void
    fieldConfigs: Array<FieldConfig>
    setPassengerAssociationStatus: (passengerName: string, isSelected: boolean, selectedBy?: string) => void;
    passengerAssociations: PassengerAssociation[];
    resetFlag: boolean;
    isAdult:boolean;
    passengerType: string;
    isInternationalFlight?: boolean;
    isFormLocked?: boolean;
    isReadOnly?: boolean;
}

type UIKeyToFieldMapPersonalDetails = {
	UIKey: string
	field: keyof PersonalDetailModel
}

export type {
    PersonalDetailsProps,
    UIKeyToFieldMapPersonalDetails
}