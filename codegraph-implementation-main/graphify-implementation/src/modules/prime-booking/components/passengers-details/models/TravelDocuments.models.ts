import { FieldConfig } from './Config.models'
import { TravelDocument, TravelDocumentErrorDetail, PassengerErrorType } from './PassengerDetails.models'

interface TravelDocumentsProps {
    passengerId: string
    travelDocumentIndex: number;
    currentFormData: TravelDocument,
    currentFormErrorData: TravelDocumentErrorDetail
    onFieldChange: <K extends keyof TravelDocument>(fieldName: K, value: TravelDocument[K]) => void
    onErrorChange: (field: keyof TravelDocumentErrorDetail, errorType: PassengerErrorType) => void
    onRemoveTravelDocument: () => void
    isFirstForm: boolean
    fieldConfigs: Array<FieldConfig>
    resetFlag: boolean
    isFormLocked?: boolean
}

type UIKeyToFieldMapTravelDocuments = {
    UIKey: string
    field: keyof TravelDocument
}

export type {
    TravelDocumentsProps,
    UIKeyToFieldMapTravelDocuments
}